import os
import glob
import re
import subprocess

errors = []

# 1. Check colors in public/previews/preview-showcase.html
forbidden = ['305dde', '0066ff', '0b1a4a', '2951ca', '122a75', 'blue', 'purple', 'pink']
with open('public/previews/preview-showcase.html', 'r', encoding='utf-8') as f:
    text = f.read().lower()
for w in forbidden:
    if w in text:
        errors.append(f'preview-showcase.html contains {w}')

# 2. Check colors and font-weight in components/preview/*.tsx
for path in glob.glob('components/preview/*.tsx') + ['app/preview/page.tsx']:
    with open(path, 'r', encoding='utf-8') as f:
        c = f.read()
    for w in ['305dde', '0066ff', '0b1a4a', 'blue-', 'text-blue', 'bg-blue', 'border-blue', 'purple', 'pink']:
        if w in c.lower():
            errors.append(f'{path} contains {w}')
    weights = re.findall(r'font-(?:semibold|bold|extrabold|black)', c)
    if weights:
        errors.append(f'{path} has font weights > 500: {weights}')

# 3. Check colors in SVGs
for path in glob.glob('public/previews/*.svg'):
    with open(path, 'r', encoding='utf-8') as f:
        s = f.read().lower()
    for w in forbidden:
        if w in s:
            errors.append(f'{path} contains {w}')

# 4. Check card-preview.svg inner rect height=176
with open('public/previews/card-preview.svg', 'r', encoding='utf-8') as f:
    card_svg = f.read()
if 'height="176"' not in card_svg:
    errors.append('card-preview.svg missing height="176"')

# 5. Check PNG files exist and non-empty
pngs = ['card-preview.png', 'section-comparison.png', 'dashboard-preview.png', 'workspace-preview.png', 'pricing-preview.png']
for p in pngs:
    full = os.path.join('public/previews', p)
    if not os.path.exists(full) or os.path.getsize(full) == 0:
        errors.append(f'Missing or empty PNG: {p}')

# Report
print('=== COMPREHENSIVE AUDIT RESULTS ===')
if errors:
    print(f'FAILED with {len(errors)} errors:')
    for e in errors:
        print('  - ', e)
else:
    print('ALL CHECKS PASSED: 0 ERRORS DETECTED!')
