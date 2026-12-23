"""Measure a returned trunk against the same local reference as the study.
Run in Blender background with -- <candidate.fbx> [--reference ...] [--out ...].
No external services or material/animation imports are required.
"""
from collections import Counter
from pathlib import Path
import argparse
import json
import sys

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

SAMPLES = 80_000


def load_fbx(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if path.suffix.lower() != '.fbx' or not path.is_file():
        raise ValueError(f'Expected a local FBX file at {path}')
    bpy.ops.import_scene.fbx(filepath=str(path), use_anim=False, use_image_search=False)
    vertices, faces, triangles = [], [], []
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH':
            continue
        offset = len(vertices)
        mesh = obj.data
        vertices.extend(tuple(obj.matrix_world @ v.co) for v in mesh.vertices)
        faces.extend(tuple(offset + j for j in p.vertices) for p in mesh.polygons)
        mesh.calc_loop_triangles()
        triangles.extend(tuple(offset + j for j in p.vertices) for p in mesh.loop_triangles)
    pos = np.asarray(vertices, dtype=np.float64)
    if not len(triangles) or not np.isfinite(pos).all():
        raise ValueError(f'No usable face data in {path.name}')
    sizes = Counter(map(len, faces))
    all_quads = set(sizes) == {4}
    if all_quads:
        # Match the GPU upload of this study, retaining the chosen diagonals.
        quad = np.asarray(faces, dtype=np.int32)
        tri = np.vstack((quad[:, [0, 1, 2]], quad[:, [0, 2, 3]]))
    else:
        tri = np.asarray(triangles, dtype=np.int32)
    # Report open, shared-by-more-than-two, and incorrectly oriented edges.
    directed = np.array([(a, b) for f in faces for a, b in zip(f, f[1:] + f[:1])], dtype=np.int64)
    u, v = directed.T
    ids = np.minimum(u, v) * len(pos) + np.maximum(u, v)
    _, groups, counts = np.unique(ids, return_inverse=True, return_counts=True)
    balance = np.bincount(groups, weights=np.sign(u - v))
    report = dict(file=path.name, vertices=len(pos), polygons=len(faces),
                  quads=sizes[4], triangles=sizes[3], other=len(faces)-sizes[4]-sizes[3],
                  all_quads=all_quads, budget_match=all_quads and sizes[4] == 5888,
                  boundary_edges=int((counts == 1).sum()),
                  oversubscribed_edges=int((counts > 2).sum()),
                  winding_conflicts=int(((counts == 2) & (balance != 0)).sum()),
                  bounds_m=[v.round(6).tolist() for v in (pos.min(0), pos.max(0))])
    return pos, faces, tri, report


def deviation(x, triangles, y, faces):
    """Uniform surface area sampling in metres and Blender closest surface in mm."""
    bvh = BVHTree.FromPolygons(y.tolist(), faces)
    pts = x[triangles]
    areas = np.linalg.norm(np.cross(pts[:, 1] - pts[:, 0], pts[:, 2] - pts[:, 0]), axis=1)
    if areas.sum() <= 0:
        raise ValueError('A surface has zero total area')
    rng = np.random.default_rng(48917)
    sample = pts[rng.choice(len(pts), size=SAMPLES, replace=True, p=areas/areas.sum())]
    weights = rng.dirichlet(np.ones(3), SAMPLES)
    points = (sample * weights[:, :, None]).sum(axis=1)
    dist = np.array([bvh.find_nearest(tuple(v))[3] for v in points]) * 1000
    return {k:round(float(x), 4) for k,x in zip(
        ['median_mm', 'p95_mm', 'p99_mm', 'sample_max_mm'], np.percentile(dist, [50, 95, 99, 100]))}


def compare(reference, candidate, fit_height=False):
    x, X, a, high = load_fbx(reference)
    y, Y, b, low = load_fbx(candidate)
    transform = {'scale': 1.0, 'translation_m': [0., 0., 0.]}
    if fit_height:
        # Only for imports that changed units or origin. Never warp or rotate a candidate.
        if np.ptp(y[:, 2]) < 1.e-8:
            raise ValueError('Candidate has no height')
        scale = np.ptp(x[:, 2]) / np.ptp(y[:, 2])
        shift = ((x.max(0)+x.min(0)) - scale*(y.max(0)+y.min(0))) * .5
        y = y*scale + shift
        transform = dict(scale=float(scale), translation_m=shift.tolist())
    return dict(reference=high, candidate=low, transform=transform, samples_per_side=SAMPLES,
                from_reference=deviation(x, a, y, Y), from_low=deviation(y, b, x, X))


def main():
    home = Path(__file__).resolve().parent
    if not (home / 'Stem-Original-203904Q.fbx').exists():
        home = home / 'gen' / 'stem'
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('candidate', type=Path)
    parser.add_argument('--reference', type=Path, default=home/'Stem-Original-203904Q.fbx')
    parser.add_argument('--fit-height', action='store_true')
    parser.add_argument('--out', type=Path)
    options = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    data = compare(options.reference.resolve(), options.candidate.resolve(), options.fit_height)
    report = json.dumps(data, ensure_ascii=False, indent=2)
    print(report)
    if options.out:
        if options.out.suffix.lower() != '.json':
            raise ValueError('Output must be a JSON report')
        options.out.write_text(report+'\n', encoding='utf8')


if __name__ == '__main__':
    main()
