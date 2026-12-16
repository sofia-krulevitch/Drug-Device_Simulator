"""Builds index.html (one self-contained file) from the sources in src/."""
import os
here = os.path.dirname(os.path.abspath(__file__))
def read(name): return open(os.path.join(here, 'src', name), encoding='utf-8').read()
css = read('base.css') + read('extra.css')
js = read('js1.js') + '\n' + read('icons.js') + '\n' + read('js2.js') + '\n' + read('js3.js') + '\n' + read('log.js')
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Drug-Device Combination Product Regulatory Simulator</title>
<style>
{css}
</style>
</head>
{read('body.html')}
<script>
{js}
</script>
</body>
</html>
'''
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(html)
print('wrote index.html', len(html), 'bytes')
