"""Checks how reliable each rainfall-yield correlation is."""
import csv, random, statistics as st
from collections import defaultdict
from pathlib import Path

PAIRS = Path(__file__).resolve().parents[1] / 'results' / 'pairs'

def remove_trend(years, values):
    """Subtract the straight-line change over the years."""
    slope, start = st.linear_regression(years, values)
    return [v - (start + slope * y) for y, v in zip(years, values)]

def chance(x, y, times=10000):
    """Shuffle yields many times: how often does luck give an r this large?"""
    rng, mixed = random.Random(42), list(y)
    real, hits = abs(st.correlation(x, y)), 0
    for _ in range(times):
        rng.shuffle(mixed)
        hits += abs(st.correlation(x, mixed)) >= real
    return (hits + 1) / (times + 1)

def analyse():
    groups = defaultdict(list)
    for file in sorted(PAIRS.glob('[0-9]*')):
        for r in csv.reader(file.open(), delimiter='\t'):
            # year, yield, annual rain, monsoon rain
            groups[r[0], r[2]].append((int(r[1]), float(r[6]), float(r[7]), float(r[8])))
    out = []
    for (state, crop), data in sorted(groups.items()):
        if len(data) < 8:
            continue
        years, yields, annual, monsoon = zip(*sorted(data))
        for period, rain in (('Annual', annual), ('Jun-Sep', monsoon)):
            r = st.correlation(rain, yields)
            d = st.correlation(remove_trend(years, rain), remove_trend(years, yields))
            p = chance(rain, yields)
            holds = p < 0.05 and r * d > 0 and abs(d) >= 0.4
            out.append(dict(state=state, crop=crop, period=period, years=len(data),
                            r=r, trend_removed=d, chance=p,
                            verdict='Holds up' if holds else 'Weak evidence'))
    return sorted(out, key=lambda x: x['chance'])

def page():
    rows = analyse()
    holds = sum(x['verdict'] == 'Holds up' for x in rows)
    audit = (PAIRS.parent / 'audit.txt').read_text()
    head = ['State', 'Crop', 'Rain', 'Years', 'r', 'r without trend', 'Chance (p)', 'Verdict']
    body = ''.join(
        f"<tr><td>{x['state']}</td><td>{x['crop']}</td><td>{x['period']}</td><td>{x['years']}</td>"
        f"<td>{x['r']:.3f}</td><td>{x['trend_removed']:.3f}</td><td>{x['chance']:.3f}</td>"
        f"<td><span class='tag {'ok' if x['verdict'] == 'Holds up' else ''}'>{x['verdict']}</span></td></tr>"
        for x in rows)
    cards = ''.join(f'<div class=metric><b>{v}</b>{k}</div>' for v, k in (
        (len(rows), 'correlations tested'), (holds, 'hold up'), (len(rows) - holds, 'have weak evidence')))
    return HEAD + f"""<main><p><a href="./">Back to dashboard</a></p><h1>Data reliability</h1>
<div class=metrics>{cards}</div>
<article><h2>Pipeline verification record</h2><pre>{audit}</pre></article>
<article><h2>Data sources</h2><p>Crop and rainfall files are public mirrors (Kaggle and GitHub) of government data.
Exact match with the official releases has not been confirmed.</p></article>
<article><h2>How reliable is each correlation?</h2>
<p>A result holds up if shuffled data rarely matches it (p below 0.05) and it stays at least 0.4 after removing the yearly trend.
Many results were tested together, so treat each as a lead, not proof.</p>
<label>Search state or crop <input id=q type=search></label>
<table><tr>{''.join(f'<th>{h}</th>' for h in head)}</tr>{body}</table></article></main>
<script>document.getElementById('q').oninput=e=>document.querySelectorAll('tr').forEach((r,i)=>{{if(i)r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase())}})</script>"""

HEAD = ("<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
        "<script>try{document.documentElement.dataset.mode=localStorage.getItem('mode')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch(e){}</script>"
        "<title>Data reliability | AgriPulse</title><link rel=stylesheet href=./static/style.css><link rel=stylesheet href=./static/enhance.css>"
        "<style>.tag{border:1px solid var(--line);border-radius:99px;padding:2px 10px}.tag.ok{color:var(--acc);border-color:var(--acc)}article{margin:16px 0}input{padding:8px;margin:0 0 12px}</style>")
