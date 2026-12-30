import io
import csv
import tempfile
import unittest
from pathlib import Path

import joblib
import numpy as np
from PIL import Image

from backend.image_identification.train_wear_image_model import _grouped_split, train
from backend.image_identification.wear_image_model import (
    FEATURE_SCHEMA,
    HOG_FEATURE_COUNT,
    WearImageModel,
    extract_hog_features,
)


def _pattern_image_bytes():
    yy, xx = np.indices((128, 128))
    pixels = (((xx // 8 + yy // 8) % 2) * 255).astype(np.uint8)
    output = io.BytesIO()
    Image.fromarray(pixels).save(output, format="PNG")
    return output.getvalue()


class WearImageModelTests(unittest.TestCase):
    def test_hog_descriptor_has_fixed_size_and_uses_image_detail(self):
        features = extract_hog_features(_pattern_image_bytes())
        self.assertEqual(features.shape, (HOG_FEATURE_COUNT,))
        self.assertTrue(np.isfinite(features).all())
        self.assertGreater(float(np.linalg.norm(features)), 0.0)

    def test_invalid_image_is_reported(self):
        with self.assertRaisesRegex(ValueError, "not a readable image"):
            extract_hog_features(b"not an image")

    def test_blank_image_is_not_classified_from_class_priors(self):
        output = io.BytesIO()
        Image.new("L", (128, 128), 0).save(output, format="PNG")
        with self.assertRaisesRegex(ValueError, "no usable edge detail"):
            extract_hog_features(output.getvalue())

    def test_missing_model_is_explicitly_unavailable(self):
        with tempfile.TemporaryDirectory() as directory:
            model_path = Path(directory) / "missing.joblib"
            model = WearImageModel(model_path)
            result = model.predict(_pattern_image_bytes())
        self.assertEqual(result["status"], "unavailable")

    def test_model_artifact_is_loaded_after_it_appears(self):
        with tempfile.TemporaryDirectory() as directory:
            model_path = Path(directory) / "model.joblib"
            model = WearImageModel(model_path)
            joblib.dump(
                {
                    "feature_schema": FEATURE_SCHEMA,
                    "metadata": {
                        "dataset": {"name": "MATWI"},
                        "test_metrics": {},
                        "split": {"test_groups": []},
                    },
                },
                model_path,
            )
            status = model.status()
        self.assertTrue(status["available"])

    def test_group_split_keeps_tool_sets_disjoint_and_all_classes_present(self):
        classes = np.asarray(["adhesion", "flank_wear", "flank_wear+adhesion"])
        labels = np.tile(classes, 17)
        groups = np.repeat(np.arange(1, 18), len(classes))
        train, validation, test, _ = _grouped_split(labels, groups)
        group_sets = [set(groups[indices]) for indices in (train, validation, test)]
        self.assertFalse(group_sets[0] & group_sets[1])
        self.assertFalse(group_sets[0] & group_sets[2])
        self.assertFalse(group_sets[1] & group_sets[2])
        for indices in (train, validation, test):
            self.assertEqual(set(labels[indices]), set(classes))

    def test_training_saves_a_loadable_model_and_test_metrics(self):
        labels = ["adhesion", "flank_wear", "flank_wear+adhesion"]
        with tempfile.TemporaryDirectory() as directory:
            data_dir = Path(directory) / "data"
            images_dir = data_dir / "images"
            images_dir.mkdir(parents=True)
            label_path = data_dir / "labels.csv"
            with open(label_path, "w", newline="", encoding="utf-8") as output:
                writer = csv.DictWriter(
                    output,
                    fieldnames=["ImageFile", "wear", "type", "Set"],
                )
                writer.writeheader()
                yy, xx = np.indices((128, 128))
                patterns = [
                    ((xx // 8) % 2) * 255,
                    ((yy // 8) % 2) * 255,
                    (((xx + yy) // 8) % 2) * 255,
                ]
                for set_number in range(1, 18):
                    for class_index, wear_type in enumerate(labels):
                        relative = Path("Set{}".format(set_number)) / "images" / "{}.png".format(class_index)
                        image_path = images_dir / relative
                        image_path.parent.mkdir(parents=True, exist_ok=True)
                        Image.fromarray(patterns[class_index].astype(np.uint8)).save(image_path)
                        writer.writerow(
                            {
                                "ImageFile": "MATWI/{}".format(relative.as_posix()),
                                "wear": 15 + set_number * 10 + class_index,
                                "type": wear_type,
                                "Set": set_number,
                            }
                        )

            model_path = Path(directory) / "model.joblib"
            metrics_path = Path(directory) / "metrics.json"
            train(data_dir, model_path, metrics_path)
            model = WearImageModel(model_path)
            result = model.predict(_pattern_image_bytes())

            self.assertEqual(result["status"], "available")
            self.assertIn(result["predicted_type"], labels)
            self.assertTrue(result["wear_type_prediction_usable"])
            self.assertFalse(result["wear_estimate_usable"])
            self.assertIsNone(result["predicted_wear_um"])
            self.assertTrue(metrics_path.is_file())
            self.assertGreater(result["evaluation"]["wear_type"]["sample_count"], 0)


if __name__ == "__main__":
    unittest.main()
