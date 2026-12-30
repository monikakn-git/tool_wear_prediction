"""Train MATWI image models using tool-set-grouped train/validation/test splits."""

import argparse
import csv
import json
import os
import re
from pathlib import Path, PurePosixPath

import joblib
import numpy as np
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)
from sklearn.model_selection import GroupShuffleSplit

from backend.image_identification.wear_image_model import (
    FEATURE_SCHEMA,
    HOG_FEATURE_COUNT,
    extract_hog_features,
)


EXPECTED_TYPES = {"adhesion", "flank_wear", "flank_wear+adhesion"}
DATASET_CITATION = (
    "De Pauw, L., Jacobs, T., & Goedemé, T. (2023). MATWI: A Multimodal "
    "Automatic Tool Wear Inspection Dataset and Baseline Algorithms. "
    "International Conference on Computer Vision Systems, 255-269. "
    "https://doi.org/10.1007/978-3-031-44137-0_22"
)


def _relative_image_path(value):
    parts = PurePosixPath(value.replace("\\", "/")).parts
    if parts and parts[0].lower() == "matwi":
        parts = parts[1:]
    if not parts or any(part in ("", ".", "..") for part in parts):
        raise ValueError("Unsafe or empty image path: {}".format(value))
    return Path(*parts)


def _load_rows(labels_path, images_dir):
    rows_by_path = {}
    with open(labels_path, newline="", encoding="utf-8-sig") as source:
        for row in csv.DictReader(source):
            image_file = (row.get("ImageFile") or "").strip()
            wear_value = (row.get("wear") or "").strip()
            wear_type = (row.get("type") or "").strip()
            if not image_file or not wear_value or not wear_type:
                continue
            wear = float(wear_value)
            if not np.isfinite(wear):
                continue
            relative_path = _relative_image_path(image_file)
            set_match = re.match(r"Set(\d+)", relative_path.parts[0])
            if not set_match:
                raise ValueError("Could not identify MATWI tool set in {}".format(image_file))
            label = (wear, wear_type, int(set_match.group(1)))
            if relative_path in rows_by_path and rows_by_path[relative_path] != label:
                raise ValueError("Conflicting labels for {}".format(image_file))
            rows_by_path[relative_path] = label

    if not rows_by_path:
        raise ValueError("No valid MATWI image labels were found.")

    missing = [
        str(images_dir / relative_path)
        for relative_path in rows_by_path
        if not (images_dir / relative_path).is_file()
    ]
    if missing:
        raise FileNotFoundError(
            "{} labeled images are missing; run the MATWI image downloader first. Example: {}".format(
                len(missing), missing[0]
            )
        )

    observed_types = {label[1] for label in rows_by_path.values()}
    if observed_types != EXPECTED_TYPES:
        raise ValueError(
            "Expected all MATWI wear classes {}; found {}.".format(
                sorted(EXPECTED_TYPES), sorted(observed_types)
            )
        )

    return sorted(rows_by_path.items(), key=lambda item: (item[1][2], item[0].as_posix()))


def _grouped_split(labels, groups):
    classes = set(np.unique(labels))
    for seed in range(5000):
        outer = GroupShuffleSplit(n_splits=1, test_size=0.15, random_state=seed)
        train_validation, test = next(outer.split(np.zeros(len(labels)), labels, groups))
        if set(labels[test]) != classes:
            continue

        validation_split = GroupShuffleSplit(
            n_splits=1, test_size=0.15, random_state=seed + 10_000
        )
        train_relative, validation_relative = next(
            validation_split.split(
                np.zeros(len(train_validation)),
                labels[train_validation],
                groups[train_validation],
            )
        )
        train = train_validation[train_relative]
        validation = train_validation[validation_relative]
        if (
            set(labels[train]) == classes
            and set(labels[validation]) == classes
            and set(labels[test]) == classes
        ):
            return train, validation, test, seed
    raise ValueError(
        "Could not create train, validation, and test splits that each contain all "
        "wear types while keeping every tool set in one split."
    )


def _classification_metrics(model, features, labels, class_names, majority_class):
    predicted = model.predict(features)
    majority_predictions = np.full(len(labels), majority_class, dtype=object)
    macro_f1 = float(f1_score(labels, predicted, average="macro", zero_division=0))
    majority_macro_f1 = float(
        f1_score(labels, majority_predictions, average="macro", zero_division=0)
    )
    report = classification_report(
        labels,
        predicted,
        labels=class_names,
        output_dict=True,
        zero_division=0,
    )
    return {
        "accuracy": float(accuracy_score(labels, predicted)),
        "balanced_accuracy": float(balanced_accuracy_score(labels, predicted)),
        "macro_f1": macro_f1,
        "majority_baseline": {
            "class": str(majority_class),
            "accuracy": float(accuracy_score(labels, majority_predictions)),
            "macro_f1": majority_macro_f1,
        },
        "beats_majority_baseline_on_macro_f1": macro_f1 > majority_macro_f1,
        "class_report": report,
        "confusion_matrix": confusion_matrix(labels, predicted, labels=class_names).tolist(),
        "classes": list(class_names),
        "sample_count": int(len(labels)),
    }


def _regression_metrics(model, features, targets):
    predicted = model.predict(features)
    return {
        "mae_um": float(mean_absolute_error(targets, predicted)),
        "rmse_um": float(np.sqrt(mean_squared_error(targets, predicted))),
        "r2": float(r2_score(targets, predicted)),
        "sample_count": int(len(targets)),
    }


def train(data_dir, model_output, metrics_output):
    data_dir = Path(data_dir).expanduser().resolve()
    labels_path = data_dir / "labels.csv"
    images_dir = data_dir / "images"
    rows = _load_rows(labels_path, images_dir)

    image_paths = [images_dir / relative_path for relative_path, _ in rows]
    wear_types = np.asarray([label[1] for _, label in rows])
    wear_um = np.asarray([label[0] for _, label in rows], dtype=np.float64)
    tool_sets = np.asarray([label[2] for _, label in rows], dtype=np.int16)
    class_names = sorted(EXPECTED_TYPES)

    features = np.empty((len(rows), HOG_FEATURE_COUNT), dtype=np.float32)
    for index, image_path in enumerate(image_paths):
        try:
            features[index] = extract_hog_features(image_path)
        except Exception as exc:
            raise RuntimeError("Could not process labeled image {}: {}".format(image_path, exc)) from exc
        if (index + 1) % 100 == 0 or index + 1 == len(image_paths):
            print("Extracted HOG features for {}/{} images.".format(index + 1, len(image_paths)), flush=True)

    resnet_cache = data_dir / "resnet18_features.npy"
    resnet_features = None
    if resnet_cache.is_file():
        loaded_cache = np.load(resnet_cache)
        if loaded_cache.shape == (len(rows), 512):
            resnet_features = loaded_cache.astype(np.float32)
        else:
            print(
                "Ignoring incompatible ResNet feature cache: expected {}, found {}.".format(
                    (len(rows), 512), loaded_cache.shape
                ),
                flush=True,
            )

    train_indices, validation_indices, test_indices, split_seed = _grouped_split(
        wear_types, tool_sets
    )
    chosen_classifier = None
    chosen_classifier_score = -1.0
    chosen_classifier_c = None
    for regularization in (0.1, 1.0, 10.0):
        candidate = LogisticRegression(
            C=regularization,
            class_weight="balanced",
            max_iter=1500,
            solver="lbfgs",
            random_state=42,
        )
        candidate.fit(features[train_indices], wear_types[train_indices])
        score = f1_score(
            wear_types[validation_indices],
            candidate.predict(features[validation_indices]),
            average="macro",
            zero_division=0,
        )
        if score > chosen_classifier_score:
            chosen_classifier = candidate
            chosen_classifier_score = float(score)
            chosen_classifier_c = regularization

    chosen_regressor = None
    chosen_regressor_mae = float("inf")
    chosen_regressor_alpha = None
    numeric_feature_schema = "hog"
    numeric_features = features
    if resnet_features is not None:
        numeric_features = resnet_features
        numeric_feature_schema = "resnet18-512-v1"

    for regularization in (0.1, 1.0, 10.0, 100.0):
        candidate = Ridge(alpha=regularization, solver="lsqr")
        candidate.fit(numeric_features[train_indices], wear_um[train_indices])
        validation_mae = mean_absolute_error(
            wear_um[validation_indices],
            candidate.predict(numeric_features[validation_indices]),
        )
        if validation_mae < chosen_regressor_mae:
            chosen_regressor = candidate
            chosen_regressor_mae = float(validation_mae)
            chosen_regressor_alpha = regularization

    final_training_indices = np.concatenate((train_indices, validation_indices))
    classifier = LogisticRegression(
        C=chosen_classifier_c,
        class_weight="balanced",
        max_iter=1500,
        solver="lbfgs",
        random_state=42,
    )
    classifier.fit(features[final_training_indices], wear_types[final_training_indices])
    regressor = Ridge(alpha=chosen_regressor_alpha, solver="lsqr")
    regressor.fit(numeric_features[final_training_indices], wear_um[final_training_indices])

    group_names = sorted({int(group) for group in tool_sets})
    split = {
        "method": "GroupShuffleSplit; all rows from each MATWI Set stay together",
        "seed": int(split_seed),
        "train_groups": sorted({int(group) for group in tool_sets[train_indices]}),
        "validation_groups": sorted({int(group) for group in tool_sets[validation_indices]}),
        "test_groups": sorted({int(group) for group in tool_sets[test_indices]}),
        "fit_groups": sorted({int(group) for group in tool_sets[final_training_indices]}),
        "train_sample_count": int(len(train_indices)),
        "validation_sample_count": int(len(validation_indices)),
        "test_sample_count": int(len(test_indices)),
        "final_fit_sample_count": int(len(final_training_indices)),
    }
    wear_regression_metrics = _regression_metrics(
        regressor, numeric_features[test_indices], wear_um[test_indices]
    )
    baseline_prediction = np.full(
        len(test_indices), float(np.mean(wear_um[final_training_indices]))
    )
    wear_regression_metrics["mean_baseline"] = {
        "mae_um": float(
            mean_absolute_error(wear_um[test_indices], baseline_prediction)
        ),
        "rmse_um": float(
            np.sqrt(mean_squared_error(wear_um[test_indices], baseline_prediction))
        ),
        "r2": float(r2_score(wear_um[test_indices], baseline_prediction)),
    }
    wear_regression_metrics["beats_mean_baseline_on_mae"] = (
        wear_regression_metrics["mae_um"]
        < wear_regression_metrics["mean_baseline"]["mae_um"]
    )
    test_metrics = {
        "wear_type": _classification_metrics(
            classifier,
            features[test_indices],
            wear_types[test_indices],
            class_names,
            max(
                class_names,
                key=lambda label: int(np.count_nonzero(wear_types[final_training_indices] == label)),
            ),
        ),
        "wear_regression": wear_regression_metrics,
    }
    fit_wear = wear_um[final_training_indices]
    metadata = {
        "dataset": {
            "name": "MATWI: Multimodal Automatic Tool Wear Inspection",
            "doi": "10.48804/GK6LHH",
            "url": "https://doi.org/10.48804/GK6LHH",
            "license": "CC BY-SA 4.0",
            "citation": DATASET_CITATION,
            "image_count": int(len(rows)),
            "tool_set_count": int(len(group_names)),
            "wear_type_labels": class_names,
            "wear_measurement": "Expert-assessed wear in micrometres (µm); not NASA VB.",
        },
        "split": split,
        "validation_selection": {
            "classifier": {"C": float(chosen_classifier_c), "macro_f1": chosen_classifier_score},
            "wear_regressor": {"alpha": float(chosen_regressor_alpha), "mae_um": chosen_regressor_mae},
        },
        "test_metrics": test_metrics,
        "wear_training_range_um": {
            "min": float(np.min(fit_wear)),
            "max": float(np.max(fit_wear)),
        },
        "feature_schema": FEATURE_SCHEMA,
        "numeric_feature_schema": numeric_feature_schema,
        "numeric_feature_count": int(numeric_features.shape[1]),
        "experimental_model": True,
    }
    bundle = {
        "feature_schema": metadata["feature_schema"],
        "numeric_feature_schema": numeric_feature_schema,
        "classifier": classifier,
        "regressor": regressor,
        "metadata": metadata,
    }

    model_output = Path(model_output).expanduser().resolve()
    metrics_output = Path(metrics_output).expanduser().resolve()
    model_output.parent.mkdir(parents=True, exist_ok=True)
    metrics_output.parent.mkdir(parents=True, exist_ok=True)
    partial_model = model_output.with_name(model_output.name + ".part")
    joblib.dump(bundle, partial_model)
    os.replace(str(partial_model), str(model_output))
    with open(metrics_output, "w", encoding="utf-8") as output:
        json.dump(metadata, output, indent=2, ensure_ascii=False)

    print("Training tool sets: {}".format(split["train_groups"]))
    print("Validation tool sets: {}".format(split["validation_groups"]))
    print("Held-out test tool sets: {}".format(split["test_groups"]))
    print("Held-out image count: {}".format(split["test_sample_count"]))
    print("Wear-type test metrics: {}".format(test_metrics["wear_type"]))
    print("Wear regression test metrics: {}".format(test_metrics["wear_regression"]))
    print("Saved image model to {}".format(model_output))
    print("Saved training metadata to {}".format(metrics_output))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", required=True, help="Local MATWI data directory.")
    default_model = (
        Path(__file__).resolve().parents[1]
        / "models"
        / "matwi_wear_image_model.joblib"
    )
    parser.add_argument("--model-output", default=str(default_model))
    parser.add_argument(
        "--metrics-output",
        default=str(default_model.with_name("matwi_wear_image_metrics.json")),
    )
    args = parser.parse_args()
    train(args.data_dir, args.model_output, args.metrics_output)


if __name__ == "__main__":
    main()
