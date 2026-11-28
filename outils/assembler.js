// Assemble le jeu en UN SEUL fichier HTML, facile à envoyer (messagerie, courriel, clé USB).
//   node outils/assembler.js
// Produit « Le Bocage aux Sorts.html » à la racine du dossier : il suffit de l'ouvrir dans un navigateur.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let n = 0;
html = html.replace(/<script src="(js\/[\w.]+)"><\/script>\n?/g, (m, src) => {
    n++;
    const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
    return `<script>/* ${src} */\n${code}\n</script>\n`;
});
const out = path.join(root, 'Le Bocage aux Sorts.html');
fs.writeFileSync(out, html);
console.log(`${n} scripts assemblés → ${path.basename(out)} (${Math.round(fs.statSync(out).size / 1024)} Ko)`);
