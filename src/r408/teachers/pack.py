"""Build the two mounted figures for the six outdoor assemblies.

    NODE_PATH=/path/to/node_modules python3 src/r408/teachers/pack.py 文殊菩薩.glb 普賢菩薩.glb

Needs numpy, scipy, Pillow, Node with meshoptimizer and Blender (set BLENDER
to its executable if necessary). Always start from the two original GLBs.
Sculpt the features before simplifying and baking the lighting, so every
seat, resolution and distance uses the same expression. Run src/r404/embed.py
afterwards.
"""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

from sculpt import pigment, sculpt

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'triad'))
from pack import write


def levels(p, n, uv, limb, index, image):
    # The distant figure shares all vertex attributes with the original.
    # Respect UV islands, giving the faces above the mounts extra weight.
    face = np.where((p[:, 1] > .79) & (p[:, 2] > 0), 1.75, 1)[:, None]
    attrs = np.c_[n * face * .085, uv * .85]
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        p.astype('<f4').tofile(folder / 'p')
        attrs.astype('<f4').tofile(folder / 'a')
        index.astype('<u4').tofile(folder / 'i')
        subprocess.run(['node', here.parent / 'walk' / 'levels.mjs', folder, '2800'], check=True)
        return [np.fromfile(folder / 'out', '<u4')]


def build(name, source):
    def sizes(image, p, uv, index):
        assert image.size == (4096, 4096)
        rgb = pigment(name, p, uv, index, image.tobytes())
        image = Image.frombytes('RGB', image.size, rgb)
        for side in (1024, 2048):
            out = here.parents[1] / 'r496' / 'images' / f'{name}-{side}.webp'
            image.resize((side, side), Image.Resampling.LANCZOS).save(out, quality=88, method=6)
        return image

    def shape(p, n, uv, index):
        return sculpt(name, p, n, uv, index)

    write(name, source, 89, here / f'{name}.glb', fix=True,
          lods=levels, paint=sizes, shape=shape)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('wenshu')
    parser.add_argument('puxian')
    for name, source in vars(parser.parse_args()).items():
        build(name, source)
    # Reuse the same occlusion, thin-surface and cavity bake as the halls.
    subprocess.run([os.environ.get('BLENDER', 'blender'), '--background', '--factory-startup',
                    '--disable-autoexec', '--python-exit-code', '1', '--python-expr',
                    'import sys; sys.path.insert(0, ' + repr(str(here.parent)) + '); '
                    'import bake_statue_ao as ao; '
                    'ao.bake_packed_glb(ao.HERE/"teachers/wenshu.glb"); '
                    'ao.bake_packed_glb(ao.HERE/"teachers/puxian.glb")'], check=True)
