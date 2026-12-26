"""
Comprehensive Dataset Audit Script for HairAI YOLO26n-cls Dataset.
Performs:
1. File counting per split and class.
2. Image validity and integrity checking via Pillow.
3. Dimension, aspect ratio, mode, and channel analysis.
4. Duplicate detection within and across splits using SHA-256.
5. Data leakage detection across train, valid, and test sets.
6. Class imbalance and split distribution metrics.
7. Generates summary JSON and SVG visual charts for report embedding.
"""

import os
import hashlib
import json
from collections import defaultdict
from PIL import Image

DATASET_ROOT = os.path.abspath("dataset/Face_ShapeV1")
REPORT_DIR = os.path.abspath("reports/dataset_audit")


def calculate_sha256(filepath):
    hasher = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(8192):
            hasher.update(chunk)
    return hasher.hexdigest()


def audit_dataset():
    print(f"Auditing dataset at: {DATASET_ROOT}")
    
    splits = ['train', 'valid', 'test']
    
    counts = {s: defaultdict(int) for s in splits}
    corrupt_images = []
    unreadable_files = []
    
    # Track hashes: hash -> list of (split, cls, filename, path)
    hash_map = defaultdict(list)
    
    # Dimension tracking
    dimensions = {s: [] for s in splits}
    color_modes = {s: defaultdict(int) for s in splits}
    file_formats = {s: defaultdict(int) for s in splits}
    file_sizes = {s: [] for s in splits}
    
    total_scanned = 0

    for split in splits:
        split_path = os.path.join(DATASET_ROOT, split)
        if not os.path.exists(split_path):
            print(f"Split path missing: {split_path}")
            continue
            
        classes = sorted([d for d in os.listdir(split_path) if os.path.isdir(os.path.join(split_path, d))])
        print(f"Found classes in {split}: {classes}")
        
        for cls in classes:
            cls_path = os.path.join(split_path, cls)
            for fname in os.listdir(cls_path):
                fpath = os.path.join(cls_path, fname)
                if not os.path.isfile(fpath):
                    continue
                    
                total_scanned += 1
                counts[split][cls] += 1
                fsize = os.path.getsize(fpath)
                file_sizes[split].append(fsize)
                
                # Hash calculation
                try:
                    fhash = calculate_sha256(fpath)
                    hash_map[fhash].append({
                        'split': split,
                        'class': cls,
                        'filename': fname,
                        'path': fpath,
                        'size': fsize
                    })
                except Exception as e:
                    unreadable_files.append({
                        'path': fpath,
                        'split': split,
                        'class': cls,
                        'error': str(e)
                    })
                    continue
                    
                # Pillow verification
                try:
                    with Image.open(fpath) as img:
                        img.verify()
                        
                    # Re-open for format/mode/size extraction after verify()
                    with Image.open(fpath) as img:
                        fmt = img.format
                        mode = img.mode
                        w, h = img.size
                        
                        file_formats[split][fmt] += 1
                        color_modes[split][mode] += 1
                        dimensions[split].append((w, h))
                except Exception as e:
                    corrupt_images.append({
                        'path': fpath,
                        'split': split,
                        'class': cls,
                        'error': str(e)
                    })

    print(f"\nTotal files scanned: {total_scanned}")
    print(f"Corrupt / Invalid images: {len(corrupt_images)}")
    
    # Duplicate & Leakage Analysis
    internal_duplicates = defaultdict(list)  # split -> list of duplicate groups
    cross_split_duplicates = []  # data leakage groups
    cross_class_duplicates = []  # same split, different class
    
    total_unique_hashes = len(hash_map)
    duplicate_groups = {h: items for h, items in hash_map.items() if len(items) > 1}
    
    print(f"Total unique file hashes: {total_unique_hashes}")
    print(f"Total duplicate groups (count > 1): {len(duplicate_groups)}")
    
    for h, items in duplicate_groups.items():
        splits_present = set(item['split'] for item in items)
        classes_present = set(item['class'] for item in items)
        
        # Cross-split leakage
        if len(splits_present) > 1:
            cross_split_duplicates.append({
                'hash': h,
                'splits': list(splits_present),
                'classes': list(classes_present),
                'items': items
            })
            
        # Cross-class within same split or across
        if len(classes_present) > 1:
            cross_class_duplicates.append({
                'hash': h,
                'splits': list(splits_present),
                'classes': list(classes_present),
                'items': items
            })
            
        # Within split duplicate
        for sp in splits_present:
            sp_items = [it for it in items if it['split'] == sp]
            if len(sp_items) > 1:
                internal_duplicates[sp].append({
                    'hash': h,
                    'class': sp_items[0]['class'],
                    'count': len(sp_items),
                    'files': [it['filename'] for it in sp_items]
                })

    # Prepare summary data
    all_classes = sorted(list(set(c for s in splits for c in counts[s].keys())))
    
    class_distribution = {}
    for cls in all_classes:
        tr = counts['train'].get(cls, 0)
        va = counts['valid'].get(cls, 0)
        te = counts['test'].get(cls, 0)
        tot = tr + va + te
        class_distribution[cls] = {
            'train': tr,
            'valid': va,
            'test': te,
            'total': tot
        }
        
    split_totals = {s: sum(counts[s].values()) for s in splits}
    grand_total = sum(split_totals.values())
    
    summary = {
        'dataset_location': DATASET_ROOT,
        'total_images': grand_total,
        'total_scanned': total_scanned,
        'classes': all_classes,
        'missing_expected_class': 'Diamond' if 'Diamond' not in all_classes and 'diamond' not in all_classes else None,
        'split_totals': split_totals,
        'split_ratios': {s: round(split_totals[s] / grand_total * 100, 2) if grand_total > 0 else 0 for s in splits},
        'class_distribution': class_distribution,
        'corrupt_images_count': len(corrupt_images),
        'corrupt_images': corrupt_images,
        'unreadable_files_count': len(unreadable_files),
        'total_duplicate_groups': len(duplicate_groups),
        'cross_split_leakage_groups': len(cross_split_duplicates),
        'cross_split_leakage_details': cross_split_duplicates,
        'cross_class_conflict_groups': len(cross_class_duplicates),
        'cross_class_conflict_details': cross_class_duplicates,
        'internal_duplicates_count': {s: len(internal_duplicates[s]) for s in splits},
        'formats': {s: dict(file_formats[s]) for s in splits},
        'color_modes': {s: dict(color_modes[s]) for s in splits},
    }
    
    # Save JSON summary
    os.makedirs(REPORT_DIR, exist_ok=True)
    summary_path = os.path.join(REPORT_DIR, "audit_summary.json")
    with open(summary_path, 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2)
    print(f"Summary written to: {summary_path}")

    # Generate SVG Chart for class distribution
    generate_svg_chart(class_distribution, split_totals, os.path.join(REPORT_DIR, "distribution_chart.svg"))

    return summary


def generate_svg_chart(distribution, split_totals, output_path):
    """Generates a clean, standalone SVG bar chart showing class distribution per split."""
    classes = list(distribution.keys())
    
    svg_width = 800
    svg_height = 450
    margin_left = 120
    margin_right = 40
    margin_top = 60
    margin_bottom = 60
    
    chart_width = svg_width - margin_left - margin_right
    chart_height = svg_height - margin_top - margin_bottom
    
    max_count = max(d['total'] for d in distribution.values())
    y_max = ((max_count // 200) + 1) * 200  # Round up to next 200
    
    bar_group_width = chart_width / len(classes)
    bar_width = bar_group_width * 0.22
    bar_gap = bar_group_width * 0.04
    
    # Colors
    c_train = "#174739"   # Dark Forest / Primary
    c_valid = "#3B82F6"   # Blue
    c_test = "#F59E0B"    # Amber
    c_grid = "#E5E7EB"
    c_text = "#111827"
    
    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{svg_width}" height="{svg_height}" viewBox="0 0 {svg_width} {svg_height}" style="background-color: #FAFAFA; font-family: system-ui, sans-serif;">',
        f'<text x="{svg_width/2}" y="35" text-anchor="middle" font-size="18" font-weight="bold" fill="{c_text}">Distribusi Dataset HairAI Face Shape per Split</text>',
        # Legend
        f'<rect x="250" y="45" width="14" height="14" fill="{c_train}" rx="3"/>',
        f'<text x="270" y="57" font-size="12" fill="{c_text}">Train ({split_totals.get("train", 0)})</text>',
        f'<rect x="400" y="45" width="14" height="14" fill="{c_valid}" rx="3"/>',
        f'<text x="420" y="57" font-size="12" fill="{c_text}">Valid ({split_totals.get("valid", 0)})</text>',
        f'<rect x="550" y="45" width="14" height="14" fill="{c_test}" rx="3"/>',
        f'<text x="570" y="57" font-size="12" fill="{c_text}">Test ({split_totals.get("test", 0)})</text>',
    ]
    
    # Y-axis grid and labels
    num_grid_lines = 5
    for i in range(num_grid_lines + 1):
        val = int(y_max * (i / num_grid_lines))
        y = margin_top + chart_height - (val / y_max * chart_height)
        lines.append(f'<line x1="{margin_left}" y1="{y}" x2="{svg_width - margin_right}" y2="{y}" stroke="{c_grid}" stroke-width="1"/>')
        lines.append(f'<text x="{margin_left - 12}" y="{y + 4}" text-anchor="end" font-size="11" fill="#6B7280">{val}</text>')
        
    # Bars per class
    for i, cls in enumerate(classes):
        group_x = margin_left + i * bar_group_width
        data = distribution[cls]
        
        # Train bar
        h_tr = (data['train'] / y_max) * chart_height
        y_tr = margin_top + chart_height - h_tr
        x_tr = group_x + (bar_group_width - (bar_width*3 + bar_gap*2)) / 2
        lines.append(f'<rect x="{x_tr:.1f}" y="{y_tr:.1f}" width="{bar_width:.1f}" height="{h_tr:.1f}" fill="{c_train}" rx="3"/>')
        lines.append(f'<text x="{x_tr + bar_width/2:.1f}" y="{y_tr - 5:.1f}" text-anchor="middle" font-size="10" font-weight="600" fill="{c_train}">{data["train"]}</text>')
        
        # Valid bar
        h_va = (data['valid'] / y_max) * chart_height
        y_va = margin_top + chart_height - h_va
        x_va = x_tr + bar_width + bar_gap
        lines.append(f'<rect x="{x_va:.1f}" y="{y_va:.1f}" width="{bar_width:.1f}" height="{h_va:.1f}" fill="{c_valid}" rx="3"/>')
        lines.append(f'<text x="{x_va + bar_width/2:.1f}" y="{y_va - 5:.1f}" text-anchor="middle" font-size="10" font-weight="600" fill="{c_valid}">{data["valid"]}</text>')
        
        # Test bar
        h_te = (data['test'] / y_max) * chart_height
        y_te = margin_top + chart_height - h_te
        x_te = x_va + bar_width + bar_gap
        lines.append(f'<rect x="{x_te:.1f}" y="{y_te:.1f}" width="{bar_width:.1f}" height="{h_te:.1f}" fill="{c_test}" rx="3"/>')
        lines.append(f'<text x="{x_te + bar_width/2:.1f}" y="{y_te - 5:.1f}" text-anchor="middle" font-size="10" font-weight="600" fill="{c_test}">{data["test"]}</text>')
        
        # Class Label below
        label_x = group_x + bar_group_width / 2
        lines.append(f'<text x="{label_x:.1f}" y="{margin_top + chart_height + 22}" text-anchor="middle" font-size="13" font-weight="bold" fill="{c_text}">{cls}</text>')
        lines.append(f'<text x="{label_x:.1f}" y="{margin_top + chart_height + 38}" text-anchor="middle" font-size="11" fill="#6B7280">(Total: {data["total"]})</text>')
        
    lines.append('</svg>')
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print(f"SVG Chart saved to: {output_path}")


if __name__ == '__main__':
    audit_dataset()
