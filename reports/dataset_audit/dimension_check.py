"""
Quick sample dimension analysis for HairAI Face_ShapeV1 dataset.
"""
import os
from PIL import Image

DATASET_ROOT = os.path.abspath("dataset/Face_ShapeV1")

sample_sizes = []
for split in ['train', 'valid', 'test']:
    spath = os.path.join(DATASET_ROOT, split)
    for cls in os.listdir(spath):
        cpath = os.path.join(spath, cls)
        for i, f in enumerate(os.listdir(cpath)[:20]):  # 20 samples per class per split
            p = os.path.join(cpath, f)
            with Image.open(p) as img:
                sample_sizes.append(img.size)

widths = [s[0] for s in sample_sizes]
heights = [s[1] for s in sample_sizes]

print(f"Sampled {len(sample_sizes)} images.")
print(f"Widths min/max/avg: {min(widths)} / {max(widths)} / {sum(widths)/len(widths):.1f}")
print(f"Heights min/max/avg: {min(heights)} / {max(heights)} / {sum(heights)/len(heights):.1f}")
common_sizes = set(sample_sizes[:10])
print(f"First 10 sample sizes: {list(common_sizes)}")
