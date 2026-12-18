"""Render one or more authored cameras, in a private background process."""
from pathlib import Path
import argparse
import sys

import bpy

parser = argparse.ArgumentParser()
parser.add_argument('directory', type=Path)
parser.add_argument('views', nargs='*')
parser.add_argument('--samples', type=int, default=96)
parser.add_argument('--percent', type=int, default=100)
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
scene = bpy.context.scene
assert bpy.app.background and scene.name.endswith('r404')
args.directory.mkdir(parents=True, exist_ok=True)
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
scene.cycles.device = 'CPU'
for backend in ('METAL', 'OPTIX', 'HIP', 'CUDA', 'ONEAPI'):
    try:
        prefs.compute_device_type = backend
        devices = prefs.get_devices_for_type(backend)
        if any(d.type == backend for d in devices):
            for d in devices:
                d.use = d.type == backend
                if d.use:
                    print('Rendering on', d.name, flush=True)
            scene.cycles.device = 'GPU'
            break
    except (TypeError, RuntimeError, ValueError):
        pass

views = {o['view']: o for o in scene.objects if o.type == 'CAMERA' and 'view' in o}
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.render.resolution_percentage = args.percent
scene.render.use_persistent_data = True
scene.render.image_settings.file_format = 'PNG'
for key in args.views or list(views):
    scene.camera = views[key]
    out = args.directory / f'Pureland-r404-{key}.png'
    if out.exists() or out.is_symlink():
        raise FileExistsError(out)
    scene.render.filepath = str(out.resolve())
    bpy.ops.render.render(write_still=True)
