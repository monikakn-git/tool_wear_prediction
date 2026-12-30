# MATWI Image-Based Wear Model

The photo workflow now has an optional, separately trained image model in addition
to the existing NASA numerical ANN. The NASA ANN continues to predict flank wear
from structured numeric machining and sensor features (not free-form text). The
image model predicts MATWI wear type and the dataset's expert-assessed wear
measurement; it does not replace or feed the NASA ANN.

## Dataset and labels

MATWI contains 1,663 labeled measurements from 17 milling tools. The label file
contains 1,662 distinct image paths with both a wear measurement and wear-type
label. The image classes are `flank_wear`, `adhesion`, and
`flank_wear+adhesion`. The numeric label is expert-assessed wear in micrometres
(`um`), not the NASA dataset's `VB` target in millimetres. These targets must not
be equated or converted without a validated measurement definition.

Dataset source: [MATWI DOI](https://doi.org/10.48804/GK6LHH). The dataset is
licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Please cite:

> De Pauw, L., Jacobs, T., & Goedemé, T. (2023). MATWI: A Multimodal Automatic
> Tool Wear Inspection Dataset and Baseline Algorithms. *International
> Conference on Computer Vision Systems*, 255-269.
> https://doi.org/10.1007/978-3-031-44137-0_22

## Download and train

The downloader uses the official dataset API and HTTP byte ranges to retrieve
only labeled images, not the full 17.7 GB of archives or the sensor recordings.
The image data is about 9.2 GB and is stored outside the repository:

```powershell
python -m backend.image_identification.download_matwi_images `
  --data-dir "D:\ToolWearData\MATWI" --workers 2

python -m backend.image_identification.train_wear_image_model `
  --data-dir "D:\ToolWearData\MATWI"
```

The data directory must contain the official `labels.csv`. The downloader
creates `images\SetN\images\...` there. It can be rerun to resume incomplete
downloads. Training writes the local model to
`backend\models\matwi_wear_image_model.joblib` and the complete split/evaluation
metadata to `backend\models\matwi_wear_image_metrics.json`. Those generated
artifacts are ignored by Git and must be regenerated on another machine. The
backend loads the artifact on the next model-status request or image upload, so
it does not need to be restarted after training completes.

## Model and evaluation

The image descriptor is a fixed 128x128 grayscale HOG feature vector. The
classifier is a class-balanced logistic regression; the wear regressor is
ridge regression. This is a conventional machine-learning image baseline, not
a CNN and not the NASA ANN.

Training selects regularization on a validation split, then fits on training
and validation tool sets. A deterministic `GroupShuffleSplit` keeps every image
from a tool (`Set`) entirely within one split; it searches for a split where
all three wear types occur in train, validation, and test. Held-out test metrics
are recorded for type accuracy, balanced accuracy, macro F1, per-class results,
wear MAE/RMSE, and R-squared. Do not report training or validation results as
unseen-test performance.

At inference, the type result is withheld unless its held-out macro F1 beats a
majority-class baseline; the numeric wear estimate is withheld unless its
held-out MAE beats a training-mean baseline. The measured test scores and
baselines remain visible for transparency.

## What the image model does not infer

- It does not predict NASA `VB`, tool suitability, replacement status, or
  remaining operations. MATWI has no such labeled outcomes for this model.
- The displayed wear-type probability is not calibrated.
- Test metrics describe held-out MATWI tool sets, not confidence for an
  individual uploaded photo.
- The model is experimental, trained on a small number of physical tools, and
  may not generalize to phone photos, different microscopes, lighting, tool
  geometries, or machining conditions.
- MATWI reports occasional image/sensor synchronization errors. This image
  model uses image labels only and does not fuse MATWI sensor data.
- Existing OCR, tool-category identification, and qualitative visual screening
  remain separate workflows; they are not made into trained MATWI predictions
  by this model.

Physically inspect the tool and use an appropriate calibrated measurement before
making manufacturing decisions.
