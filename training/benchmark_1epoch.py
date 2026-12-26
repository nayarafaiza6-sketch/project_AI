"""
HairAI Face Shape Classification — 1-Epoch CPU Benchmark Script
================================================================
Runs exactly 1 epoch of training on Face_ShapeV1 using CPU-only
to measure:
  1. Duration of 1 epoch
  2. Memory (RAM) consumption during training
  3. Validation metrics on valid/
  4. Pretrained model head adaptation
  5. Extrapolated total training time
"""

import os
import sys
import time
import json
import psutil
from pathlib import Path

# 0. Environment Bootstrap
os.environ.setdefault(
    "YOLO_CONFIG_DIR",
    str(Path(__file__).resolve().parent.parent / ".yolo"),
)

import torch
from ultralytics import YOLO

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR  = PROJECT_ROOT / "dataset" / "Face_ShapeV1"
RUNS_DIR     = PROJECT_ROOT / "runs"
BENCHMARK_DIR = RUNS_DIR / "classify" / "benchmark_1epoch"

def run_benchmark(batch_size: int = 16):
    print("=" * 65)
    print("HairAI YOLO11n-cls — 1-Epoch CPU Benchmark")
    print("=" * 65)

    # 1. System & Memory Initial State
    vm_before = psutil.virtual_memory()
    print(f"System Total RAM    : {vm_before.total / (1024**3):.2f} GB")
    print(f"System Available RAM: {vm_before.available / (1024**3):.2f} GB")
    print(f"System RAM Used     : {vm_before.used / (1024**3):.2f} GB ({vm_before.percent}%)")

    # 2. Dataset Verification
    train_dir = DATASET_DIR / "train"
    valid_dir = DATASET_DIR / "valid"
    test_dir  = DATASET_DIR / "test"
    print(f"\nDataset Train Dir   : {train_dir} ({sum(1 for _ in train_dir.rglob('*.*'))} files)")
    print(f"Dataset Valid Dir   : {valid_dir} ({sum(1 for _ in valid_dir.rglob('*.*'))} files)")
    print(f"Dataset Test Dir    : {test_dir} (ISOLATED - NOT TOUCHED)")

    # 3. Model Loading & Classification Head Verification
    print("\nLoading pretrained 'yolo11n-cls.pt'...")
    model = YOLO("yolo11n-cls.pt")
    initial_classes = len(model.names)
    print(f"Pretrained Model Loaded. Initial Classes: {initial_classes}")

    # Track peak memory
    peak_ram_mb = 0
    process = psutil.Process()

    def get_proc_ram():
        return process.memory_info().rss / (1024 * 1024)

    ram_initial_proc = get_proc_ram()
    print(f"Initial Process RAM : {ram_initial_proc:.1f} MB")

    # 4. Training 1 Epoch
    print(f"\nStarting 1-Epoch Training on CPU (batch={batch_size}, imgsz=224, workers=0)...")
    start_time = time.perf_counter()

    train_args = dict(
        data=str(DATASET_DIR),
        epochs=1,
        batch=batch_size,
        imgsz=224,
        device="cpu",
        amp=False,
        workers=0,  # Single-process avoids RAM overhead on Windows
        cache=False,
        optimizer="AdamW",
        lr0=1e-3,
        project=str(RUNS_DIR / "classify"),
        name="benchmark_1epoch",
        exist_ok=True,
        save=False,   # Do not overwrite best.pt in benchmark
        plots=False,
        verbose=True,
        seed=42,
    )

    results = model.train(**train_args)
    elapsed_time = time.perf_counter() - start_time

    # 5. Post-Benchmark Analysis
    ram_final_proc = get_proc_ram()
    vm_after = psutil.virtual_memory()

    # Verify adapted classification head
    adapted_classes = model.names
    print("\n" + "=" * 65)
    print("BENCHMARK SUMMARY RESULTS")
    print("=" * 65)
    print(f"Batch Size Used        : {batch_size}")
    print(f"Duration (1 Epoch)     : {elapsed_time:.1f} s ({elapsed_time/60:.2f} minutes)")
    print(f"Process RAM (Start)    : {ram_initial_proc:.1f} MB")
    print(f"Process RAM (End)      : {ram_final_proc:.1f} MB")
    print(f"System RAM (Used)      : {vm_after.used / (1024**3):.2f} GB ({vm_after.percent}%)")
    print(f"Adapted Class Names    : {adapted_classes}")
    print(f"Adapted Num Classes    : {len(adapted_classes)}")

    # Ultralytics Fitness definition verification
    top1 = getattr(results, "top1", None)
    top5 = getattr(results, "top5", None)
    fitness = getattr(results, "fitness", None)
    print(f"Validation Top-1 Acc   : {top1}")
    print(f"Validation Top-5 Acc   : {top5}")
    print(f"Ultralytics Fitness    : {fitness} (mean of top-1 & top-5)")

    # Extrapolations
    est_50_epochs_min = (elapsed_time * 50) / 60
    est_patience_20_min = (elapsed_time * 25) / 60
    print(f"\nEstimated 50 Epochs    : {est_50_epochs_min:.1f} min ({est_50_epochs_min/60:.2f} hours)")
    print(f"Estimated ~25 Epochs   : {est_patience_20_min:.1f} min ({est_patience_20_min/60:.2f} hours) [typical early-stop]")

    summary = {
        "batch_size": batch_size,
        "epoch_duration_seconds": round(elapsed_time, 2),
        "epoch_duration_minutes": round(elapsed_time / 60, 2),
        "process_ram_start_mb": round(ram_initial_proc, 1),
        "process_ram_end_mb": round(ram_final_proc, 1),
        "system_ram_percent": vm_after.percent,
        "adapted_classes": adapted_classes,
        "num_classes": len(adapted_classes),
        "top1_acc": float(top1) if top1 is not None else None,
        "top5_acc": float(top5) if top5 is not None else None,
        "fitness": float(fitness) if fitness is not None else None,
        "est_50_epochs_hours": round(est_50_epochs_min / 60, 2),
        "est_25_epochs_hours": round(est_patience_20_min / 60, 2),
    }

    result_path = PROJECT_ROOT / "training" / "benchmark_results.json"
    with open(result_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"\nResults saved to {result_path}")
    return summary

if __name__ == "__main__":
    run_benchmark(batch_size=16)
