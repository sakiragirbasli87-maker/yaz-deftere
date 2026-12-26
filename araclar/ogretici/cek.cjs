// Öğretici kartlarının hareketli görüntülerini oyunun kendisinden çeker. Playwright ister.
//   npm run dev -- --port 5199   açıkken:  node araclar/ogretici/cek.cjs <geçici klasör> [yuru,bomba,...]
//   sonra:                                 python3 araclar/ogretici/birlestir.py <geçici klasör>
const { chromium } = require('playwright');
const { mkdirSync, rmSync, writeFileSync } = require('node:fs');

// bak: kameranın yeri, yol: [x, z, orada yapılacak iş], kur: köyün hazırlığı, dusman: yerinde salınan turp
const SAHNE = {
  yuru: { bak: [11, 26.2], sure: 3.8, yol: [[8.8, 27.2], [10.7, 25.9], [12.5, 25.8], [11.2, 27.6], [8.8, 27.2]] },
  bomba: { bak: [11.7, 25.8], sure: 4.4, yol: [[11.4, 25.6], [13.4, 25.1, 'bomba'], [10.6, 25.6], [9.4, 27.1]] },
  yol: { bak: [10.4, 23.8], sure: 5.6, yol: [[10.4, 24.4], [10.1, 23.4, 'bomba'], [10.7, 25.3], [8.9, 26.3, 'bekle'], [10.5, 26.2], [10.5, 25.1], [10.1, 23], [10.3, 21.4]] },
  dusman: { bak: [11.2, 26.1], sure: 4.4, dusman: [13.1, 25.9], yol: [[10.8, 26.3], [12.3, 26, 'bomba'], [9.8, 26.2], [9.2, 27.2]] },
  anahtar: { bak: [4, 26.5], sure: 3.6, anahtar: [3.2, 26.1], yol: [[3.2, 24.3], [3.2, 26.1], [2.6, 27.9]] },
};
const KARE = 12, EN = 960, BOY = 720;

(async () => {
  const [, , klasor, istenen] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(Object.entries(SAHNE).filter(([ad]) => !istenen || istenen.split(',').includes(ad)).map(async ([ad, sahne]) => {
    const s = await b.newPage({ viewport: { width: EN, height: BOY } });
    s.on('pageerror', (e) => console.log(ad, e.message));
    await s.goto('http://127.0.0.1:5199/');
    await s.waitForSelector('#menu[open]', { timeout: 90000 });
    await s.evaluate(async ({ sahne, EN, BOY }) => {
      const o = window.oyun;
      o.cizici.setAnimationLoop(null);
      await o.bolumAc(o.KOYLER[0]);
      const d = o.dunya, S = o.sahne, p = d.oyuncu;
      S.yakinCekim = false;
      d.dusmanlar = sahne.dusman ? [d.dusmanlar.find((v) => v.tip === 'gezgin' && !v.migfer)] : [];
      [p.x, p.z] = sahne.yol[0];
      if (sahne.anahtar) { [d.anahtar.x, d.anahtar.z] = sahne.anahtar; d.anahtar.durum = 'aktif'; S.sahne.remove(S.anahtar.nesne); S.anahtar = S.ekle('anahtar', d.anahtar); }
      const yakin = 1.75; // Oyundakinden yakın
      S.boyutlandir(EN, BOY, { x: -190, y: (-BOY * (yakin - 1)) / 2, en: EN + 380, boy: BOY * yakin });
      let t = 0, i = 1, bekle = 0;
      window.kareCek = (dt) => {
        t += dt;
        S.gosteriyor = { x: sahne.bak[0], z: sahne.bak[1], sure: 99 };
        for (let k = 0; k < 3; k++) {
          let yon = null;
          const h = sahne.yol[i];
          if (h && t > 0.3 && bekle <= 0) {
            const dx = h[0] - p.x, dz = h[1] - p.z, u = Math.hypot(dx, dz);
            if (u < 0.13) { if (h[2] === 'bomba') d.bombaBirak(); if (h[2] === 'bekle') bekle = 1; i++; } else yon = [dx / u, dz / u];
          }
          bekle -= dt / 3;
          if (sahne.dusman) for (const v of d.dusmanlar) { v.x = sahne.dusman[0] + Math.sin(t * 2) * 0.25; v.z = sahne.dusman[1]; }
          d.adim(dt / 3, yon);
          if (sahne.anahtar) d.dusmanlar = [];
          for (const olay of d.olaylariAl()) S.olay(olay);
        }
        S.guncelle(dt);
        S.kamera.position.x += sahne.bak[0] - S.izleyen.hedef.x; // Köyün kenarında da ortalansın
        S.ciz(0.001);
        return o.cizici.domElement.toDataURL('image/jpeg', 0.95);
      };
      for (let k = 0; k < 40; k++) { S.gosteriyor = { x: sahne.bak[0], z: sahne.bak[1], sure: 99 }; S.guncelle(0.1); }
    }, { sahne, EN, BOY });
    rmSync(`${klasor}/${ad}`, { recursive: true, force: true });
    mkdirSync(`${klasor}/${ad}`, { recursive: true });
    for (let n = 0; n < sahne.sure * KARE; n++) {
      const u = await s.evaluate((dt) => window.kareCek(dt), 1 / KARE);
      writeFileSync(`${klasor}/${ad}/${String(n).padStart(3, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    }
  }));
  await b.close();
})().catch((e) => { console.log(e); process.exit(1); });
