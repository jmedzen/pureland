"""R494. Pack a GLB for the page without losing a bit.

Every vertex stream and index list is tried as it is, split into byte planes,
and as differences between neighbours. The smallest form is kept, everything is
deflated together, and src/figures/unpack.js rebuilds the same file.
"""
import json, struct, zlib

SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def forms(raw, n, w, c):
    """The same bytes three ways: 0 as they are, 1 byte planes, 2 differences in planes."""
    code = {1: 'B', 2: 'H', 4: 'I'}[w]
    x = struct.unpack(f'<{n * c}{code}', raw)
    m = 1 << (8 * w)
    half = m >> 1
    last = (0,) * c + x
    d = ((a - b + half) % m - half for a, b in zip(x, last))
    zigzag = struct.pack(f'<{n * c}{code}', *((2 * v if v >= 0 else -2 * v - 1) for v in d))
    split = lambda b: b''.join(b[s * w + k::c * w] for k in range(w) for s in range(c))
    return [raw, split(raw), split(zigzag)]


def pack(data, picture=True):
    jl, = struct.unpack('<I', data[12:16])
    doc = json.loads(data[20:20 + jl])
    base = 28 + jl
    views, at, rows, body = {}, 0, [], []
    for a in doc['accessors']:
        views.setdefault(a.get('bufferView'), []).append(a)

    def copy(end):
        nonlocal at
        if end > at:
            rows.append([end - at])
            body.append(data[at:end])
            at = end

    # The parted page carries the colours apart. Their place in the file is kept, empty.
    if not picture:
        v = doc['bufferViews'][doc['images'][0]['bufferView']]
        start = base + v.get('byteOffset', 0)
        data = data[:start] + bytes(v['byteLength']) + data[start + v['byteLength']:]
    todo = []
    for v, accs in views.items():
        if v is None or len(accs) != 1 or accs[0].get('byteOffset', 0):
            continue
        a, b, w = accs[0], doc['bufferViews'][v], SIZE[accs[0]['componentType']]
        stride = b.get('byteStride') or w * WIDTH[a['type']]
        if stride % w or b['byteLength'] != stride * a['count']:
            continue
        todo.append((base + b.get('byteOffset', 0), a['count'], w, stride // w))
    for start, n, w, c in sorted(todo):
        copy(start)
        raw = data[start:start + n * w * c]
        best = min(enumerate(forms(raw, n, w, c)), key=lambda f: len(zlib.compress(f[1], 9)))
        if not best[0]:
            continue
        rows.append([n * w * c, best[0], n, w, c])
        body.append(best[1])
        at = start + n * w * c
    copy(len(data))
    out = zlib.compress(json.dumps(rows, separators=(',', ':')).encode() + b'\n' + b''.join(body), 9)
    assert unpack(out) == data
    return out


def unpack(blob):
    d = zlib.decompress(blob)
    cut = d.index(b'\n')
    rows, at, out = json.loads(d[:cut]), cut + 1, []
    for size, *how in rows:
        part = d[at:at + size]
        at += size
        if how:
            mode, n, w, c = how
            b = bytearray(size)
            for k in range(w):
                for q in range(c):
                    b[q * w + k::c * w] = part[(k * c + q) * n:(k * c + q + 1) * n]
            if mode == 2:
                code = {1: 'B', 2: 'H', 4: 'I'}[w]
                x = list(struct.unpack(f'<{n * c}{code}', b))
                for i, v in enumerate(x):
                    v = (v >> 1) ^ -(v & 1)
                    x[i] = (v + x[i - c] if i >= c else v) % (1 << (8 * w))
                b = struct.pack(f'<{n * c}{code}', *x)
            part = bytes(b)
        out.append(part)
    return b''.join(out)
