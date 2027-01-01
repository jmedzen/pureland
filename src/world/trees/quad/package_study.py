"""Package only the offline R408 study, excluding working files and captures."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

SOURCE = Path(__file__).resolve().parent
GEN = SOURCE / 'gen'


def archive(output, files):
    for _, source in files:
        if not source.is_file():
            raise FileNotFoundError(source)
    temp = output.with_suffix('.partial')
    with ZipFile(temp, 'w', compression=ZIP_DEFLATED, compresslevel=5) as z:
        for name, source in files:
            method = ZIP_STORED if source.suffix == '.zip' else ZIP_DEFLATED
            z.write(source, name, compress_type=method)
    with ZipFile(temp) as z:
        if z.namelist() != [name for name, _ in files] or z.testzip() is not None:
            raise IOError(f'Invalid archive {output}')
    temp.replace(output)
    print(output.name, output.stat().st_size, 'bytes')


def export_kit():
    models = ['Stem-Original-203904Q.fbx', 'Stem-Local-5888Q.fbx',
              'Stem-Original.glb', 'deviation.json']
    files = [('README.md', SOURCE/'tripo.md'), ('compare_fbx.py', SOURCE/'compare_fbx.py')]
    files.extend((name, GEN/'stem'/name) for name in models)
    archive(GEN/'Tripo-stem.zip', files)


def export_study():
    names = ['index.html', 'lean.html', 'trial.html', 'compare.html', 'Tripo-stem.zip']
    if (GEN/'review.html').exists():
        names.append('review.html')
    names.extend('models/Pureland-R408-25k.' + ext for ext in ('blend', 'fbx', 'obj'))
    files = [('quad-tree/' + name, GEN/name) for name in names]
    files.extend([('quad-tree/README.txt', SOURCE/'offline.txt'),
                  ('quad-tree/measurements.json', SOURCE/'measurements.json')])
    archive(GEN/'R408-Quad-Tree.zip', files)


if __name__ == '__main__':
    export_study()
