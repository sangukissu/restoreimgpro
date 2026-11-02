import os

# 1. Update card-preview.svg
with open('public/previews/card-preview.svg', 'r', encoding='utf-8') as f:
    c = f.read()

c = c.replace('#305dde', '#cd6928')
c = c.replace('#eef3ff', '#faf4ef')
c = c.replace('#262626', '#262422')
c = c.replace('#f6f6f6', '#f7f6f3')
c = c.replace('#f8fafc', '#f7f6f3')
c = c.replace('#e2e8f0', '#262422')
c = c.replace('#475569', '#5c5752')

# Challenger 2 fix: inner rect height 176
c = c.replace('height="198" rx="28"', 'height="176" rx="22"')
c = c.replace('height="236" rx="32"', 'height="214" rx="28"')
c = c.replace('transform="translate(452, 162)"', 'transform="translate(452, 140)"')

with open('public/previews/card-preview.svg', 'w', encoding='utf-8') as f:
    f.write(c)
print('Updated card-preview.svg')

# 2. Update section-comparison.svg
with open('public/previews/section-comparison.svg', 'r', encoding='utf-8') as f:
    s = f.read()

s = s.replace('#305dde', '#cd6928')
s = s.replace('#2951ca', '#cd6928')
s = s.replace('#122a75', '#b86d3d')
s = s.replace('#0b1a4a', '#b86d3d')
s = s.replace('#eef3ff', '#faf4ef')
s = s.replace('#262626', '#262422')
s = s.replace('#f6f6f6', '#f7f6f3')

with open('public/previews/section-comparison.svg', 'w', encoding='utf-8') as f:
    f.write(s)
print('Updated section-comparison.svg')

# 3. Update dashboard-preview.svg
with open('public/previews/dashboard-preview.svg', 'r', encoding='utf-8') as f:
    d = f.read()

d = d.replace('#305dde', '#cd6928')
d = d.replace('#262626', '#262422')
d = d.replace('#f6f6f6', '#f7f6f3')

with open('public/previews/dashboard-preview.svg', 'w', encoding='utf-8') as f:
    f.write(d)
print('Updated dashboard-preview.svg')

# 4. Update workspace-preview.svg
with open('public/previews/workspace-preview.svg', 'r', encoding='utf-8') as f:
    w = f.read()

w = w.replace('#305dde', '#cd6928')
w = w.replace('#2951ca', '#cd6928')
w = w.replace('#122a75', '#b86d3d')
w = w.replace('#262626', '#262422')
w = w.replace('#f6f6f6', '#f7f6f3')

with open('public/previews/workspace-preview.svg', 'w', encoding='utf-8') as f:
    f.write(w)
print('Updated workspace-preview.svg')

# 5. Update pricing-preview.svg
with open('public/previews/pricing-preview.svg', 'r', encoding='utf-8') as f:
    p = f.read()

p = p.replace('#305dde', '#cd6928')
p = p.replace('#2951ca', '#cd6928')
p = p.replace('#122a75', '#b86d3d')
p = p.replace('#0b1a4a', '#b86d3d')
p = p.replace('#262626', '#262422')
p = p.replace('#f6f6f6', '#f7f6f3')
p = p.replace('SINGLE BLUE ACCENT HAIRLINE', 'SINGLE WARM COGNAC ACCENT HAIRLINE')
p = p.replace('Single Blue Accent Hairline', 'Single Warm Cognac Accent Hairline')
p = p.replace('Single Blue Hairline', 'Single Warm Cognac Hairline')
p = p.replace('single blue accent hairline', 'single warm cognac accent hairline')
p = p.replace('Blue', 'Warm Cognac')
p = p.replace('blue', 'warm cognac')

with open('public/previews/pricing-preview.svg', 'w', encoding='utf-8') as f:
    f.write(p)
print('Updated pricing-preview.svg')

import glob, re

for path in glob.glob('public/previews/*.svg'):
    with open(path, 'r', encoding='utf-8') as f:
        text = f.read()
    comments = re.findall(r'<!--(.*?)-->', text, re.DOTALL)
    for c in comments:
        if '--' in c:
            clean_c = c.replace('--', '- -')
            text = text.replace(f'<!--{c}-->', f'<!--{clean_c}-->')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
print('Sanitized all comments in SVGs')


