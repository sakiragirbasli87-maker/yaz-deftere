import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig } from 'vite';

// Derleme bitince dist içindeki her dosyayı çevrimdışı listesine yazar.
function cevrimdisi() {
  let klasor;
  return {
    name: 'cevrimdisi',
    apply: 'build',
    configResolved(c) { klasor = join(c.root, c.build.outDir); },
    closeBundle() {
      const dosyalar = readdirSync(klasor, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile() && d.name !== 'sw.js' && !d.name.startsWith('.'))
        .map((d) => relative(klasor, join(d.parentPath, d.name)).split(sep).join('/')).sort();
      const ozet = createHash('sha256');
      for (const d of dosyalar) ozet.update(d).update(readFileSync(join(klasor, d)));
      const liste = ['./', ...dosyalar.filter((d) => d !== 'index.html').map((d) => `./${d}`)];
      writeFileSync(join(klasor, 'sw.js'), readFileSync(new URL('./araclar/sw-sablonu.js', import.meta.url), 'utf8')
        .replace('%SURUM%', ozet.digest('hex').slice(0, 12)).replace('%DOSYALAR%', JSON.stringify(liste, null, 2)));
    },
  };
}

export default defineConfig({
  base: './', // Oyun alt klasörden de açılabilsin
  assetsInclude: ['**/*.glb'],
  plugins: [cevrimdisi()],
  build: {
    assetsInlineLimit: 40000, // Yazı tipi CSS içine gömülür
    chunkSizeWarningLimit: 800,
  },
});
