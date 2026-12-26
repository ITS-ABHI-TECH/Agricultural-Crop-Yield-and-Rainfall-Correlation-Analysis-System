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
    head = ['State', 'Crop', 'Rain', 'Years', 'r', 'r without trend', 'Chance (p)', 'Verdict']
    body = ''.join(
        f"<tr><td>{x['state']}</td><td>{x['crop']}</td><td>{x['period']}</td><td>{x['years']}</td>"
        f"<td>{x['r']:.3f}</td><td>{x['trend_removed']:.3f}</td><td>{x['chance']:.3f}</td>"
        f"<td>{x['verdict']}</td></tr>" for x in analyse())
    return ('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Reliability check</title><style>body{font-family:sans-serif;margin:24px}'
            'td,th{border:1px solid #bbb;padding:6px 10px}table{border-collapse:collapse;display:block;overflow:auto}tr:nth-child(even){background:#eef4df}'
            'th{background:#124E3A;color:white}</style><p><a href="./">← Back to dashboard</a></p><h1>How reliable is each correlation?</h1>'
            '<p>Many results were tested together, so treat every one as a lead, not proof.</p>'
            '<table><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' + body + '</table>')
