from pathlib import Path
import base64
import json

root = Path(__file__).resolve().parent
page = (root / 'index.template').read_text()
for marker, source in [('CSS', 'style.css'), ('DATA', 'data.js'), ('ART', 'art.js'), ('GAME', 'game.js')]:
    page = page.replace('/*' + marker + '*/', (root / source).read_text())
characters = {
    image.stem: 'data:image/png;base64,' + base64.b64encode(image.read_bytes()).decode()
    for image in sorted((root / 'characters').glob('*.png'))
}
page = page.replace('/*CHARACTERS*/{}', json.dumps(characters))
(root / 'index.html').write_text(page)
