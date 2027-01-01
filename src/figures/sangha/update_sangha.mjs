// Simplify /tmp/disciple_fixed_515.npz with meshoptimizer and update ONLY the
// 'disciple' slot inside src/figures/sangha/sangha.bin (keeping the other 6 figures intact).
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const toolsDir = process.argv[2] || '/Users/jm/SyncDev/pureland-dev/tools';
const need = createRequire(path.resolve(toolsDir, 'x.js'));
const {MeshoptSimplifier: S, MeshoptEncoder: E} = await import(
  need.resolve('meshoptimizer').replace(/index\.\w+$/, 'index.js')
);
await S.ready;
await E.ready;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const oct = n => {
  const s = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1;
  let x = n[0] / s, y = n[2] / s;
  if (n[1] < 0) {
    const t = x;
    x = (1 - Math.abs(y)) * Math.sign(x || 1);
    y = (1 - Math.abs(t)) * Math.sign(y || 1);
  }
  return [x, y].map(v => Math.round(127.5 + 127.5 * Math.min(1, Math.max(-1, v))));
};
const plane = (b, s) => {
  const o = Buffer.alloc(b.length), n = b.length / s;
  for (let k = 0; k < s; k++) {
    let p = 0;
    for (let i = 0; i < n; i++) {
      const v = b[i * s + k];
      o[k * n + i] = (v - p) & 255;
      p = v;
    }
  }
  return o;
};
const d16 = b => {
  const a = new Uint16Array(b.buffer, b.byteOffset, b.length / 2);
  const o = new Uint16Array(a.length), s = 3;
  for (let i = 0; i < a.length; i++) o[i] = a[i] - (i >= s ? a[i - s] : 0);
  return plane(Buffer.from(o.buffer), 2);
};

// Read raw float/uint32 binary dumped from /tmp/disciple_fixed_515.bin
const rawMesh = fs.readFileSync('/tmp/disciple_fixed_515.bin');
const n = rawMesh.readUInt32LE(0), numTris = rawMesh.readUInt32LE(4);
let off = 8;
const sliceF32 = len => {
  const a = new Float32Array(rawMesh.buffer, rawMesh.byteOffset + off, len).slice();
  off += len * 4;
  return a;
};
const sliceU32 = len => {
  const a = new Uint32Array(rawMesh.buffer, rawMesh.byteOffset + off, len).slice();
  off += len * 4;
  return a;
};
const P = sliceF32(n * 3), N = sliceF32(n * 3), C = sliceF32(n * 3), A = sliceF32(n), I = sliceU32(numTris * 3);

// Compute disciple cloth mask & face-preserving attribute weights (identical to bake.mjs)
const M = new Float32Array(n), attr = new Float32Array(n * 7);
const [mx, my, mw] = [0, 0.7435, 0.03];
for (let i = 0; i < n; i++) {
  const r = C[i * 3], g = C[i * 3 + 1], b = C[i * 3 + 2];
  const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
  M[i] = y < 0.69 ? smooth(0.6, 0.72, 1 - b / Math.max(r, 0.01)) : 0;
  // Preserve fine smooth curvature on mouth, facial features, ears, and shaved cranium
  const face = Math.hypot((x - mx) / 1.5, y - my) < mw && z > -0.07 ? 7.5 : y > 0.68 ? 5.8 : 1;
  for (let j = 0; j < 3; j++) {
    attr[i * 7 + j] = C[i * 3 + j] * face;
    attr[i * 7 + 3 + j] = N[i * 3 + j] * face;
  }
  attr[i * 7 + 6] = M[i];
}

let [near, e1] = S.simplifyWithAttributes(I, P, 3, attr, 7, [0.35, 0.35, 0.35, 0.32, 0.32, 0.32, 0.7], null, 16500 * 3, 1, ['LockBorder']);
let [far, e2] = S.simplifyWithAttributes(near, P, 3, attr, 7, [0.2, 0.2, 0.2, 0.24, 0.24, 0.24, 0.4], null, 3200 * 3, 1, ['Permissive']);
const [remap, count] = E.reorderMesh(near, true, true), order = new Uint32Array(count);
remap.forEach((v, i) => { if (v !== 0xffffffff) order[v] = i; });
far = far.map(v => remap[v]);

const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
for (const v of order) for (let j = 0; j < 3; j++) {
  lo[j] = Math.min(lo[j], P[v * 3 + j]);
  hi[j] = Math.max(hi[j], P[v * 3 + j]);
}
const pos = new Uint16Array(count * 4), nor = new Uint8Array(count * 4), col = new Uint8Array(count * 4);
order.forEach((v, i) => {
  for (let j = 0; j < 3; j++) pos[i * 4 + j] = Math.round((P[v * 3 + j] - lo[j]) / (hi[j] - lo[j]) * 65535);
  const o = oct(N.subarray(v * 3, v * 3 + 3));
  nor.set([o[0], o[1], Math.round(A[v] * 255), Math.round(M[v] * 255)], i * 4);
  for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(Math.min(1, C[v * 3 + j]) * 255);
});
const newBlocks = [
  plane(Buffer.from(pos.buffer), 8),
  plane(Buffer.from(nor.buffer), 4),
  plane(Buffer.from(col.buffer), 4),
  d16(Buffer.from(new Uint16Array(near).buffer)),
  d16(Buffer.from(new Uint16Array(far).buffer))
];
const newMeta = {name: 'disciple', count, near: near.length, far: far.length, lo, hi};
console.log('Rebuilt disciple:', n, '->', count, 'verts | near:', near.length / 3, 'tris | far:', far.length / 3, 'tris | err:', e1.toFixed(5), e2.toFixed(5));

// Patch ONLY 'disciple' inside existing src/figures/sangha/sangha.bin!
const sanghaPath = path.join(here, 'sangha.bin');
const decomp = zlib.inflateSync(fs.readFileSync(sanghaPath));
const hlen = decomp.readUInt32LE(0);
const head = JSON.parse(decomp.subarray(4, 4 + hlen).toString('utf8'));
let at = 4 + hlen;
const outParts = [];
for (let idx = 0; idx < head.length; idx++) {
  const m = head[idx];
  const byteLen = m.count * (8 + 4 + 4) + m.near * 2 + m.far * 2;
  const slice = decomp.subarray(at, at + byteLen);
  at += byteLen;
  if (m.name === 'disciple') {
    head[idx] = newMeta;
    outParts.push(...newBlocks);
  } else {
    outParts.push(slice);
  }
}
if (at !== decomp.length) throw Error(`Byte offset mismatch: ${at} !== ${decomp.length}`);
const hBuf = Buffer.from(JSON.stringify(head));
const lenBuf = Buffer.alloc(4);
lenBuf.writeUInt32LE(hBuf.length);
const packed = zlib.deflateSync(Buffer.concat([lenBuf, hBuf, ...outParts]), {level: 9});
fs.writeFileSync(sanghaPath, packed);
console.log('Updated sangha.bin:', packed.length, 'bytes');
