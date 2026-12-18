"""Render the six review plates using Blender in background mode."""
from pathlib import Path
import bpy
import sys

scene = bpy.context.scene
assert bpy.app.background and scene.name.endswith('r403')
dest = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
dest.mkdir(parents=True, exist_ok=True)
names = {12: 'lotus', 13: 'candana', 14: 'fruit', 15: 'net', 16: 'ceiling', 17: 'court'}
for number, key in names.items():
    scene.camera = next(o for o in scene.objects if o.type == 'CAMERA' and o.name.startswith(f'{number} '))
    full = number in (12, 15, 17)
    scene.render.resolution_percentage = 100 if full else 75
    scene.cycles.samples = 18 if full else 12
    out = dest / f'Pureland-r403-{key}.png'
    if out.exists() or out.is_symlink():
        raise FileExistsError(out)
    scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
