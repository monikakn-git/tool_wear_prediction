import json
from datetime import datetime
from pathlib import Path
from typing import Dict, Any

from backend.config import REPORTS_DIR
from backend.data_processing.dataset_loader import dataset_loader
from backend.data_processing.feature_extraction import feature_extractor
from backend.data_processing.preprocessing import preprocessor
from backend.ml.train import model_trainer
from backend.ml.evaluate import model_evaluator

class ReportGenerator:
    def generate_report(self) -> Dict[str, Any]:
        """Generates a complete, technically sound engineering project report."""
        audit = dataset_loader.get_audit_report()
        split_status = preprocessor.get_preprocessing_status()
        
        # Ensure evaluation exists
        evaluation = model_evaluator.cached_evaluation
        if evaluation is None:
            evaluation = model_evaluator.evaluate()

        ann_metrics = evaluation["ann_metrics"]
        base_metrics = evaluation["baseline_metrics"]
        training_meta = model_trainer.get_status().get("result") or {}
        architecture = training_meta.get("architecture_summary") or {}
        hidden_layers = architecture.get("hidden_layers") or []
        hidden_layer_text = " → ".join(str(units) for units in hidden_layers) or "Not available"
        architecture_layers = architecture.get("layers") or []
        hidden_activations = sorted({
            str(layer.get("activation"))
            for layer in architecture_layers[:-1]
            if isinstance(layer, dict) and layer.get("activation")
        })
        activation_text = ", ".join(hidden_activations) or "Not available"
        input_features = architecture.get("input_features") or split_status.get("selected_features_count")
        ann_mae = float(ann_metrics["test"]["mae"])
        mean_baseline_mae = float(base_metrics["mean_baseline"]["mae"])
        linear_mae = float(base_metrics["linear_regression"]["mae"])
        mean_baseline_comparison = (
            "The ANN achieved lower MAE than the mean-value baseline on this held-out split."
            if ann_mae < mean_baseline_mae
            else "The mean-value baseline achieved lower MAE than the ANN on this held-out split."
        )
        linear_comparison = (
            "The ANN achieved lower MAE than linear regression on this held-out split."
            if ann_mae < linear_mae
            else "Linear regression achieved lower MAE than the ANN on this held-out split; the ANN is not the best-performing evaluated model for this test set."
        )
        epochs_trained = training_meta.get("epochs_trained")
        max_epochs = training_meta.get("max_epochs_configured")
        epoch_progress = (
            f"{epochs_trained} of {max_epochs} epochs"
            if epochs_trained is not None and max_epochs is not None
            else "Epoch details not recorded"
        )
        early_stopping = (
            "Early stopping was triggered."
            if training_meta.get("early_stopped") is True
            else "Early stopping was not triggered."
            if training_meta.get("early_stopped") is False
            else "Early-stopping status was not recorded."
        )

        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        report_md = f"""# GENERALIZED TOOL WEAR PREDICTION FOR MANUFACTURING USING ANN REGRESSION
**Academic & Technical Project Report**  
*Date of Execution:* {timestamp}  
*Dataset:* NASA Milling Wear Dataset (Ames Research Center)  
*Machine Learning Framework:* Artificial Neural Network (Supervised Regression)  
*Prediction Target:* Tool Flank Wear ($V_B$, mm)  

---

## 1. EXECUTIVE SUMMARY & OBJECTIVE
This project formulates and evaluates a data-driven condition monitoring pipeline to predict face-milling cutter flank wear ($V_B$) from multi-sensor operational dynamics. During high-speed industrial milling, friction and cyclical mechanical-thermal loading progressively erode the carbide cutting insert flank land. Unmonitored wear leads to dimensional inaccuracies, substandard workpiece surface finish ($R_a$), and catastrophic cutter breakage.

Unlike unverified Remaining Useful Life (RUL) extrapolations, this investigation strictly addresses **instantaneous flank wear regression ($V_B$)** governed by ISO 3685 testing standards.

---

## 2. DATASET AUDIT & INSTRUMENTATION
The dataset comprises full-scale face-milling experimental trials executed on a Matsuura Machining Center (MC-510V) utilizing a KC710 carbide insert tool.

### Instrumentation Specs:
- **Spindle Motor Currents:** AC current (`smcAC`) & DC current (`smcDC`) via current transducers.
- **Vibration Signals:** Table vibration (`vib_table`) and Spindle vibration (`vib_spindle`) via piezoelectric accelerometers.
- **Acoustic Emission:** High-frequency stress waves measured at Table (`AE_table`) and Spindle (`AE_spindle`).
- **Machining Parameters:** Depth of Cut (`DOC`: 0.75 mm or 1.50 mm), Feed Rate (`feed`: 0.25 mm/rev or 0.50 mm/rev), Workpiece Material (`material`: Cast Iron or J45 Steel).

### Audit Summary:
- **Total Experimental Runs:** {audit['total_runs']}
- **Physically Validated Flank Wear Labels ($V_B$):** {audit['valid_wear_labels']} runs
- **Unmeasured / Missing Wear Observations:** {audit['missing_wear_labels']} runs (safely isolated; omitted from supervised training)
- **Experimental Cases:** {audit['total_cases']} cases
- **Target Flank Wear Range:** Min = {audit['target_distribution']['min']} mm, Median = {audit['target_distribution']['median']} mm, Max = {audit['target_distribution']['max']} mm ($Mean = {audit['target_distribution']['mean']} \\pm {audit['target_distribution']['std']}$ mm)

---

## 3. FEATURE ENGINEERING & PREPROCESSING METHODOLOGY
1. **Signal Domain Transformation:** Raw 9,000-point time series per channel were converted to run-level statistical features: Mean, Standard Deviation, Root Mean Square (RMS), Peak-to-Peak, Skewness, Kurtosis, and Crest Factor.
2. **Leakage Prevention & Grouped Generalization Split:**
   - To strictly evaluate generalization against unseen tools, cutting experiments were partitioned by experimental case.
   - **Training Cases:** {split_status.get('train_cases', [])} ({split_status.get('train_samples', 0)} samples)
   - **Validation Cases:** {split_status.get('val_cases', [])} ({split_status.get('val_samples', 0)} samples)
   - **Test Cases:** {split_status.get('test_cases', [])} ({split_status.get('test_samples', 0)} samples)
3. **Normalization:** Feature scaling via `{split_status.get('scaler_type', 'standard').capitalize()}Scaler`, fitted exclusively on the training set to preclude data leakage.

---

## 4. ARTIFICIAL NEURAL NETWORK (ANN) ARCHITECTURE
- **Network Topology:** {architecture.get('engine', training_meta.get('engine_used', 'Not available in saved model metadata'))}
- **Input Dimensions:** {input_features if input_features is not None else 'Not available'} normalized features
- **Hidden Layers:** {hidden_layer_text} neurons
- **Hidden-Layer Activation:** {activation_text}
- **Output Layer:** One linear output representing predicted $V_B$ in mm
- **Optimization Algorithm:** {architecture.get('optimizer', 'Not recorded')}
- **Loss Criterion:** {architecture.get('loss_function', 'Not recorded')}
- **Training Progress:** {epoch_progress}. {early_stopping}

---

## 5. EXPERIMENTAL RESULTS & COMPARATIVE BENCHMARKING
The trained ANN was evaluated against the untouched Test Set (held-out tool cases).

| Model / Methodology | MAE (mm) | RMSE (mm) | $R^2$ Score | Description |
|---|---|---|---|---|
| **Mean-Value Baseline** | {base_metrics['mean_baseline']['mae']} | {base_metrics['mean_baseline']['rmse']} | {base_metrics['mean_baseline']['r2']} | Predicts mean training wear ($\bar{{y}}$) |
| **Linear Regression** | {base_metrics['linear_regression']['mae']} | {base_metrics['linear_regression']['rmse']} | {base_metrics['linear_regression']['r2']} | Standard Ordinary Least Squares |
| **Proposed ANN Regression** | **{ann_metrics['test']['mae']}** | **{ann_metrics['test']['rmse']}** | **{ann_metrics['test']['r2']}** | **Nonlinear Multi-Layer ANN** |

### Key Findings:
- The proposed ANN achieves a Mean Absolute Error of **{ann_metrics['test']['mae']} mm** on completely unseen cutting cases.
- {mean_baseline_comparison}
- {linear_comparison}
- Results describe this dataset and held-out split; they do not establish production accuracy across other machines, tools, or materials.

---

## 6. ENGINEERING LIMITATIONS & RECOMMENDATIONS
1. **Sample Scale:** Evaluation is limited to {audit['valid_wear_labels']} runs with valid wear labels across {audit['total_cases']} experimental cases. Validate on additional machines, tools, and materials before operational deployment.
2. **Run Identifiers:** Run sequence and Case IDs were rigorously withheld from feature vectors to prevent spurious memorization.
3. **Feature Attribution:** Aggregate regression metrics do not establish which sensor channels cause or explain wear changes; sensor-level claims require separate attribution and validation.

---
*Report generated by SMARTTOOL OPERATIONS from the current dataset audit, saved model metadata, and evaluation results.*
"""

        # Write markdown report
        REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        report_path = REPORTS_DIR / "tool_wear_project_report.md"
        with open(report_path, "w", encoding="utf-8") as f:
            f.write(report_md)

        # Write JSON report
        json_path = REPORTS_DIR / "tool_wear_project_report.json"
        json_payload = {
            "timestamp": timestamp,
            "audit": audit,
            "split_status": split_status,
            "training_meta": training_meta,
            "evaluation": evaluation,
            "markdown_text": report_md
        }
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(json_payload, f, indent=2)

        return {
            "status": "success",
            "report_path": str(report_path),
            "json_path": str(json_path),
            "markdown_content": report_md,
            "summary_metrics": ann_metrics["test"]
        }

# Global singleton
report_generator = ReportGenerator()

