"""
HairAI Face Shape Classification — YOLO11n-cls Training Script
===============================================================
Reproducible training script for fine-tuning a YOLO11n-cls model
on the Face_ShapeV1 dataset (5 classes: Heart, Oblong, Oval, Round, Square).

Hardware target : CPU (PyTorch CPU-only build)
Framework       : Ultralytics 8.x + PyTorch 2.x (CPU)
Dataset         : dataset/Face_ShapeV1 (train/valid/test splits)

Usage:
    python training/train.py
"""

import os
import sys
import json
import shutil
from datetime import datetime
from pathlib import Path

# ---------------------------------------------------------------------------
# 0.  Environment Bootstrapping
# ---------------------------------------------------------------------------
# Point Ultralytics config away from system-locked AppData
os.environ.setdefault(
    "YOLO_CONFIG_DIR",
    str(Path(__file__).resolve().parent.parent / ".yolo"),
)

import torch

# ---------------------------------------------------------------------------
# 1.  Paths (all relative to project root)
# ---------------------------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR  = PROJECT_ROOT / "dataset" / "Face_ShapeV1"
RUNS_DIR     = PROJECT_ROOT / "runs"
TRAINING_DIR = PROJECT_ROOT / "training"

# ---------------------------------------------------------------------------
# 2.  Pre-flight checks
# ---------------------------------------------------------------------------
def preflight():
    """Validate environment before committing GPU time."""
    print("=" * 60)
    print("HairAI YOLO11n-cls Training — Pre-flight Check")
    print("=" * 60)

    # Python
    print(f"Python        : {sys.version}")

    # PyTorch + Device Info
    print(f"PyTorch       : {torch.__version__}")
    cuda_ok = torch.cuda.is_available()
    print(f"CUDA available: {cuda_ok}")
    print("Execution mode: CPU (PyTorch CPU-only build)")

    # Ultralytics
    from ultralytics import __version__ as ul_ver
    print(f"Ultralytics   : {ul_ver}")

    # Dataset
    for split in ("train", "valid", "test"):
        sp = DATASET_DIR / split
        if not sp.exists():
            print(f"[ERROR] Missing split directory: {sp}")
            sys.exit(1)
        classes = sorted([d.name for d in sp.iterdir() if d.is_dir()])
        count = sum(len(list(d.iterdir())) for d in sp.iterdir() if d.is_dir())
        print(f"Dataset {split:>5s}  : {count:>5d} images | classes {classes}")

    print("=" * 60)
    return cuda_ok


# ---------------------------------------------------------------------------
# 3.  Training configuration
# ---------------------------------------------------------------------------
def get_config(use_cuda: bool = False) -> dict:
    """
    Returns training hyper-parameters tuned for CPU execution.

    Key sizing decisions
    --------------------
    * imgsz=224   — standard classification input; minimizes CPU computation.
    * batch=16    — optimal for CPU cache and steady gradient updates without RAM pressure.
    * epochs=50   — maximum epochs; early-stopping (patience=10) stops earlier when val loss plateaus.
    * lr0=0.001   — standard fine-tuning learning rate with AdamW optimizer.
    * device=cpu  — CPU training mode.
    * amp=False   — Automatic Mixed Precision disabled on CPU.
    * workers=2   — Moderate data loader workers suited for Windows CPU.
    """
    return dict(
        # --- model --------------------------------------------------------
        model       = "yolo11n-cls.pt",   # pretrained weights (auto-downloaded)
        task        = "classify",

        # --- dataset ------------------------------------------------------
        data        = str(DATASET_DIR),
        split       = "test",             # name of held-out test folder

        # --- training schedule -------------------------------------------
        epochs      = 50,
        patience    = 10,                 # early stopping on val loss
        batch       = 16,                 # recommended for CPU
        imgsz       = 224,

        # --- optimiser ----------------------------------------------------
        optimizer   = "AdamW",
        lr0         = 1e-3,
        lrf         = 0.01,              # final LR = lr0 * lrf
        weight_decay= 5e-4,
        warmup_epochs = 3,

        # --- augmentation (Ultralytics defaults, mild tweaks) -------------
        hsv_h       = 0.015,
        hsv_s       = 0.5,
        hsv_v       = 0.3,
        flipud      = 0.0,              # no vertical flip for faces
        fliplr      = 0.5,
        erasing     = 0.1,

        # --- device & precision -------------------------------------------
        device      = "cpu",
        amp         = False,             # CPU-only mode

        # --- output -------------------------------------------------------
        project     = str(RUNS_DIR / "classify"),
        name        = "hairai_faceshape_v1",
        exist_ok    = True,
        save        = True,
        save_period  = -1,               # save only best + last
        plots       = True,              # confusion matrix, loss curves
        verbose     = True,

        # --- reproducibility ---------------------------------------------
        seed        = 42,
        deterministic = True,
        workers     = 0,  # 0 workers avoids multiprocessing RAM duplication on Windows CPU
    )


# ---------------------------------------------------------------------------
# 4.  Main entry point
# ---------------------------------------------------------------------------
def main():
    use_cuda = preflight()
    config   = get_config(use_cuda)

    # Pretty-print config for the log
    print("\nTraining configuration:")
    print(json.dumps(config, indent=2, default=str))

    # Save config JSON alongside the script for reproducibility
    config_path = TRAINING_DIR / "train_config.json"
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, default=str)
    print(f"\nConfig saved to {config_path}")

    # --- Launch training --------------------------------------------------
    from ultralytics import YOLO

    model = YOLO(config.pop("model"))
    task  = config.pop("task")  # not passed to train()

    print(f"\n{'=' * 60}")
    print(f"Starting training at {datetime.now().isoformat()}")
    print(f"{'=' * 60}\n")

    results = model.train(**config)

    # --- Post-training summary -------------------------------------------
    print(f"\n{'=' * 60}")
    print(f"Training finished at {datetime.now().isoformat()}")
    print(f"{'=' * 60}")

    run_dir = Path(config["project"]) / config["name"]
    best_pt = run_dir / "weights" / "best.pt"
    last_pt = run_dir / "weights" / "last.pt"

    print(f"Run directory : {run_dir}")
    print(f"best.pt exists: {best_pt.exists()}")
    print(f"last.pt exists: {last_pt.exists()}")

    # Copy best.pt into training/ with safe backup if an existing best.pt is present
    if best_pt.exists():
        dest = TRAINING_DIR / "best.pt"
        if dest.exists():
            backup_name = f"best_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pt"
            shutil.copy2(dest, TRAINING_DIR / backup_name)
            print(f"Created backup of previous best.pt → {backup_name}")
        shutil.copy2(best_pt, dest)
        print(f"Copied best.pt → {dest}")

    # --- Evaluate on TEST set --------------------------------------------
    print(f"\n{'=' * 60}")
    print("Final evaluation on held-out TEST set")
    print(f"{'=' * 60}\n")

    best_model = YOLO(str(best_pt))
    test_metrics = best_model.val(
        data=str(DATASET_DIR),
        split="test",
        batch=16,
        imgsz=224,
        device="cpu",
        plots=True,
        project=str(RUNS_DIR / "classify"),
        name="hairai_faceshape_v1_test",
        exist_ok=True,
    )

    print("\n--- Test Results ---")
    print(f"Top-1 Accuracy: {test_metrics.top1:.4f}")
    print(f"Top-5 Accuracy: {test_metrics.top5:.4f}")

    # Save test results JSON
    test_results = {
        "top1_accuracy": float(test_metrics.top1),
        "top5_accuracy": float(test_metrics.top5),
        "evaluated_on": "test",
        "timestamp": datetime.now().isoformat(),
    }
    test_path = TRAINING_DIR / "test_results.json"
    with open(test_path, "w", encoding="utf-8") as f:
        json.dump(test_results, f, indent=2)
    print(f"Test results saved to {test_path}")


if __name__ == "__main__":
    main()
