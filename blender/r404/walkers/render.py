"""Render a named studio or linked plate camera. The source file is read-only."""
from pathlib import Path
import argparse
import sys
import bpy

assert bpy.app.background
parser = argparse.ArgumentParser()
parser.add_argument('folder', type=Path)
parser.add_argument('views', nargs='*')
parser.add_argument('--samples', type=int, default=64)
parser.add_argument('--percent', type=int, default=100)
parser.add_argument('--cpu', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
args.folder.mkdir(parents=True, exist_ok=True)
prefs = bpy.context.preferences.addons['cycles'].preferences
device = 'CPU'
for backend in (() if args.cpu else ('METAL', 'OPTIX', 'HIP', 'CUDA', 'ONEAPI')):
    try:
        prefs.compute_device_type = backend
        devices = prefs.get_devices_for_type(backend)
        if any(d.type == backend for d in devices):
            for d in devices:
                d.use = d.type == backend
                if d.use:
                    print('Rendering on', d.name, flush=True)
            device = 'GPU'
            break
    except (TypeError, RuntimeError, ValueError):
        pass
name = Path(bpy.data.filepath).stem
views = {c['view']: (s, c) for s in bpy.data.scenes for c in s.objects if c.type == 'CAMERA' and 'view' in c}
for key in args.views or ['elevations', 'face', 'mudra']:
    scene, cam = views[key]
    scene.camera = cam
    path = args.folder / (name + '-' + key + '.png')
    if path.exists() or path.is_symlink():
        raise FileExistsError(path)
    scene.render.use_stamp_filename = False
    scene.render.filepath = str(path.resolve())
    scene.render.resolution_percentage = args.percent
    scene.cycles.device = device
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.use_persistent_data = True
    bpy.ops.render.render(write_still=True, scene=scene.name)
