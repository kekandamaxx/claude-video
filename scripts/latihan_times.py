"""Prints the output-time (s) of each tactics-board event for LatihanEdit, mirroring
createEdl() (src/lib/edl.ts), as the JSON variables the HyperFrames board reads.
Usage: python3 scripts/latihan_times.py > hyperframes/board/times.json"""
import json, re
FPS = 30
src = open('src/edits/latihan/edl.ts').read()
segs = [(m[0], float(m[1]), float(m[2])) for m in re.findall(r"id: '(\w+)', srcStart: ([\d.]+), srcEnd: ([\d.]+)", src)]
out, table = 0, {}
for i, s, e in segs:
    a = round(s * FPS); n = round(e * FPS) - a
    table[i] = (s, out, n); out += n
at = lambda i, t: table[i][1] + round((t - table[i][0]) * FPS)
end = lambda i: table[i][1] + table[i][2]
t0 = at('intro', 25.3)
ev = {
    'pivot': at('intro', 25.96), 'flow': at('flow', 34.04), 'sebelah': at('sebelah', 40.26),
    'empat5': at('empat5', 42.64), 'dalam': at('luar', 44.56), 'luar': at('luar', 47.0), 'end': end('luar'),
}
print(json.dumps({'startFrame': t0, **{k: round((v - t0) / FPS, 3) for k, v in ev.items()}}))
