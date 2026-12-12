from pathlib import Path

root = Path(__file__).resolve().parent
page = (root / 'index.template').read_text()
for marker, source in [('CSS', 'style.css'), ('DATA', 'data.js'), ('ART', 'art.js'), ('GAME', 'game.js')]:
    page = page.replace('/*' + marker + '*/', (root / source).read_text())
(root / 'index.html').write_text(page)
