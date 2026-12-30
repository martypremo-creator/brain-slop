// One file that opens straight into js/still.js, to try it apart from the live page: node tools/make-still.js out.html
// It keeps its saves under its own names, so it can't read or write anyone's real ones. Maps come live, as on the page.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), swap = (t, a, b) => { if (!t.includes(a)) throw new Error('not found: ' + a); return t.split(a).join(b); };
const safe = t => t.replace(/<\/script/gi, '<\\/script'), own = t => t.split('slop.').join('nobody.');
let html = read('index.html').replace(/<link rel="stylesheet" href="(\w+\.css)[^>]*>/g, (_, f) => `<style>${read(f)}</style>`);
html = html.replace(/<script src="(js\/[\w.]+)\?[^>]*><\/script>/g, (_, f) => { let t = own(read(f));
  if (f === 'js/tiles.js') { const page = swap(swap(t, 'document.currentScript?.src', 'window.TILES'), '/^http/', '/^(http|blob)/'); return `<script type="text/plain" id="tiles">${safe(t)}</script>\n<script>window.TILES = URL.createObjectURL(new Blob([document.getElementById('tiles').textContent], { type: 'text/javascript' }));</script>\n<script>${safe(page)}</script>`; }
  if (f === 'js/shell.js') t = swap(t, "fetch('version.json?t=' + Date.now(), { cache: 'no-store' })", 'Promise.reject()');
  return `<script>${safe(t)}</script>`; });
html = html.replace('<title>Brain Slop</title>', '<title>Nobody Home</title><style>#back,.upd,#houses{display:none!important}</style><script>location.hash = "still";</script>');
if (/src="js\/|href="\w+\.css/.test(html)) throw new Error('something is still a separate file'); fs.writeFileSync(process.argv[2], html); console.log((html.length / 1e6).toFixed(1) + ' MB');
