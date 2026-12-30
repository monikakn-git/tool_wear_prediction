"""MATWI-trained image models for wear-type classification and wear regression."""

import io
from pathlib import Path

import joblib
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage


MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "models"
    / "matwi_wear_image_model.joblib"
)
IMAGE_SIZE = (128, 128)
CELL_SIZE = 8
ORIENTATION_BINS = 9
FEATURE_SCHEMA = "hog-128x128-cell8-bin9-v1"
HOG_FEATURE_COUNT = (
    (IMAGE_SIZE[0] // CELL_SIZE - 1)
    * (IMAGE_SIZE[1] // CELL_SIZE - 1)
    * 4
    * ORIENTATION_BINS
)

RESNET_FEATURE_SCHEMA = "resnet18-512-v1"
_resnet_backbone = None
_resnet_transform = None


def extract_resnet18_features(image_input):
    """Extract 512 pretrained ResNet-18 features for numeric wear prediction."""
    global _resnet_backbone, _resnet_transform

    try:
        import torch
        from torchvision.models import ResNet18_Weights, resnet18
    except ImportError as exc:
        raise ValueError("ResNet image dependencies are not installed.") from exc

    if isinstance(image_input, (bytes, bytearray)):
        source = io.BytesIO(image_input)
    else:
        source = image_input

    try:
        with Image.open(source) as opened:
            if opened.width * opened.height > 50_000_000:
                raise ValueError("Image dimensions exceed the 50-megapixel analysis limit.")
            image = ImageOps.exif_transpose(opened).convert("RGB")
    except OSError as exc:
        raise ValueError("Uploaded content is not a readable image.") from exc

    if _resnet_backbone is None:
        weights = ResNet18_Weights.DEFAULT
        backbone = resnet18(weights=weights)
        backbone.fc = torch.nn.Identity()
        backbone.eval()
        _resnet_backbone = backbone
        _resnet_transform = weights.transforms()

    tensor = _resnet_transform(image).unsqueeze(0)
    with torch.inference_mode():
        features = _resnet_backbone(tensor).cpu().numpy()[0].astype(np.float32)
    if not np.isfinite(features).all():
        raise ValueError("The image model produced a non-finite feature vector.")
    return features


def extract_hog_features(image_input):
    """Create the fixed HOG descriptor used by the training and inference paths."""
    if isinstance(image_input, (bytes, bytearray)):
        source = io.BytesIO(image_input)
    else:
        source = image_input

    try:
        with Image.open(source) as opened:
            if opened.width * opened.height > 50_000_000:
                raise ValueError("Image dimensions exceed the 50-megapixel analysis limit.")
            grayscale = ImageOps.exif_transpose(opened).convert("L")
            grayscale = ImageOps.contain(
                grayscale, IMAGE_SIZE, method=Image.Resampling.LANCZOS
            )
            canvas = Image.new("L", IMAGE_SIZE, 0)
            canvas.paste(
                grayscale,
                ((IMAGE_SIZE[0] - grayscale.width) // 2, (IMAGE_SIZE[1] - grayscale.height) // 2),
            )
            grayscale = canvas
            pixels = np.asarray(grayscale, dtype=np.float32) / 255.0
    except OSError as exc:
        raise ValueError("Uploaded content is not a readable image.") from exc

    gradient_x = ndimage.sobel(pixels, axis=1, mode="reflect")
    gradient_y = ndimage.sobel(pixels, axis=0, mode="reflect")
    magnitude = np.hypot(gradient_x, gradient_y)
    angle = np.mod(np.arctan2(gradient_y, gradient_x), np.pi)
    bin_position = angle * (ORIENTATION_BINS / np.pi)
    lower_bin = np.floor(bin_position).astype(np.int16) % ORIENTATION_BINS
    upper_bin = (lower_bin + 1) % ORIENTATION_BINS
    upper_weight = bin_position - np.floor(bin_position)
    lower_weight = 1.0 - upper_weight

    cells_y = IMAGE_SIZE[1] // CELL_SIZE
    cells_x = IMAGE_SIZE[0] // CELL_SIZE
    histograms = np.zeros((cells_y, cells_x, ORIENTATION_BINS), dtype=np.float32)
    for cell_y in range(cells_y):
        y_slice = slice(cell_y * CELL_SIZE, (cell_y + 1) * CELL_SIZE)
        for cell_x in range(cells_x):
            x_slice = slice(cell_x * CELL_SIZE, (cell_x + 1) * CELL_SIZE)
            bins = lower_bin[y_slice, x_slice].ravel()
            weights = (magnitude * lower_weight)[y_slice, x_slice].ravel()
            histograms[cell_y, cell_x] += np.bincount(
                bins, weights=weights, minlength=ORIENTATION_BINS
            )
            bins = upper_bin[y_slice, x_slice].ravel()
            weights = (magnitude * upper_weight)[y_slice, x_slice].ravel()
            histograms[cell_y, cell_x] += np.bincount(
                bins, weights=weights, minlength=ORIENTATION_BINS
            )

    descriptors = []
    for cell_y in range(cells_y - 1):
        for cell_x in range(cells_x - 1):
            block = histograms[cell_y : cell_y + 2, cell_x : cell_x + 2].reshape(-1)
            block = block / (np.linalg.norm(block) + 1e-6)
            block = np.minimum(block, 0.2)
            block = block / (np.linalg.norm(block) + 1e-6)
            descriptors.append(block)
    feature_vector = np.concatenate(descriptors).astype(np.float32, copy=False)
    if not np.isfinite(feature_vector).all() or np.linalg.norm(feature_vector) <= 1e-8:
        raise ValueError("Image contains no usable edge detail for wear analysis.")
    return feature_vector


class WearImageModel:
    """Loads the trained MATWI model without substituting heuristic predictions."""

    def __init__(self, model_path=MODEL_PATH):
        self.model_path = Path(model_path)
        self.bundle = None
        self._loaded_mtime_ns = None
        self._load_if_available()

    def _load_if_available(self):
        if not self.model_path.is_file():
            self.bundle = None
            self._loaded_mtime_ns = None
            return
        modified_at = self.model_path.stat().st_mtime_ns
        if self.bundle is None or modified_at != self._loaded_mtime_ns:
            bundle = joblib.load(self.model_path)
            if bundle.get("feature_schema") != FEATURE_SCHEMA:
                raise ValueError("Wear-image model artifact uses an unsupported feature schema.")
            self.bundle = bundle
            self._loaded_mtime_ns = modified_at

    @property
    def is_available(self):
        self._load_if_available()
        return self.bundle is not None

    def status(self):
        self._load_if_available()
        if self.bundle is None:
            return {
                "available": False,
                "reason": "The MATWI image model has not been trained or installed.",
            }
        metadata = self.bundle["metadata"]
        return {
            "available": True,
            "dataset": metadata["dataset"],
            "test_metrics": metadata["test_metrics"],
            "test_groups": metadata["split"]["test_groups"],
        }

    def predict(self, image_bytes):
        self._load_if_available()
        if self.bundle is None:
            return {
                "status": "unavailable",
                "reason": "The MATWI image model has not been trained or installed.",
            }

        features = extract_hog_features(image_bytes).reshape(1, -1)
        classifier = self.bundle["classifier"]
        probabilities = classifier.predict_proba(features)[0]
        predicted_index = int(np.argmax(probabilities))
        numeric_feature_schema = self.bundle.get("numeric_feature_schema", "hog")
        if numeric_feature_schema == RESNET_FEATURE_SCHEMA:
            numeric_features = extract_resnet18_features(image_bytes).reshape(1, -1)
        else:
            numeric_features = features
        wear_um = float(self.bundle["regressor"].predict(numeric_features)[0])
        if not np.isfinite(wear_um):
            raise ValueError("The trained image model returned a non-finite wear estimate.")

        metadata = self.bundle["metadata"]
        type_prediction_usable = metadata["test_metrics"]["wear_type"][
            "beats_majority_baseline_on_macro_f1"
        ]
        wear_prediction_usable = metadata["test_metrics"]["wear_regression"][
            "beats_mean_baseline_on_mae"
        ]
        wear_in_range = (
            metadata["wear_training_range_um"]["min"]
            <= wear_um
            <= metadata["wear_training_range_um"]["max"]
        )
        return {
            "status": "available",
            "wear_type_prediction_usable": bool(type_prediction_usable),
            "predicted_type": (
                str(classifier.classes_[predicted_index]) if type_prediction_usable else None
            ),
            "type_probability": (
                float(probabilities[predicted_index]) if type_prediction_usable else None
            ),
            "type_probabilities": [
                {"type": str(label), "probability": float(probability)}
                for label, probability in zip(classifier.classes_, probabilities)
            ],
            "wear_estimate_usable": bool(wear_prediction_usable),
            "predicted_wear_um": wear_um if wear_prediction_usable else None,
            "wear_target": "MATWI expert-assessed wear in micrometres",
            "wear_training_range_um": metadata["wear_training_range_um"],
            "wear_within_training_range": wear_in_range if wear_prediction_usable else None,
            "probabilities_calibrated": False,
            "evaluation": metadata["test_metrics"],
            "test_groups": metadata["split"]["test_groups"],
            "dataset": metadata["dataset"],
            "limitations": [
                "This experimental image model was evaluated on held-out tool sets, not on this uploaded image.",
                "Its wear target is the MATWI expert measurement in micrometres; it is not the NASA ANN's VB target.",
                "It does not predict tool suitability, replacement decisions, or remaining operations.",
                "Class probabilities are model scores and have not been calibrated.",
                *(
                    []
                    if type_prediction_usable
                    else ["Wear-type output was withheld because held-out macro F1 did not beat the majority baseline."]
                ),
                *(
                    []
                    if wear_prediction_usable
                    else ["Numeric wear output was withheld because held-out MAE did not beat the training-mean baseline."]
                ),
            ],
        }
