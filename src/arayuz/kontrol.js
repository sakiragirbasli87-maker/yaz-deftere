// Joystick, bomba butonu ve klavye. Oyun yalnızca kontrol.yon ve bombaya basıldı bilgisini okur.
const TUSLAR = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};
const OLU_BOLGE = 8; // piksel

export function kontrolOlustur({ joystickAlani, joystick, topuz, bombaButonu, bombaBas }) {
  const basili = [];
  let dokunma = null;
  let dokunmaYonu = null;

  addEventListener('keydown', (e) => {
    if (e.target.closest?.('dialog')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) bombaBas();
    } else if (TUSLAR[e.code]) {
      e.preventDefault();
      if (!basili.includes(e.code)) basili.push(e.code);
    }
  });
  addEventListener('keyup', (e) => {
    const i = basili.indexOf(e.code);
    if (i >= 0) basili.splice(i, 1);
  });

  function joystickBirak() {
    dokunma = null;
    dokunmaYonu = null;
    joystick.style.translate = '';
    topuz.style.translate = '';
    joystick.classList.remove('basili');
  }

  function joystickOynat(e) {
    const r = joystick.offsetWidth / 2;
    const dx = e.clientX - dokunma.x;
    const dy = e.clientY - dokunma.y;
    const uzunluk = Math.hypot(dx, dy);
    const oran = Math.min(1, (r * 0.7) / (uzunluk || 1));
    topuz.style.translate = `${dx * oran}px ${dy * oran}px`;
    if (uzunluk < OLU_BOLGE) { dokunmaYonu = null; return; }
    // İttiğin yöne, ittiğin kadar: yarı yolda tam hıza ulaşır
    const guc = Math.min(1, uzunluk / (r * 0.5));
    dokunmaYonu = [(dx / uzunluk) * guc, (dy / uzunluk) * guc];
  }

  // Joystick, sol alanda parmağın değdiği yere gelir.
  joystickAlani.addEventListener('pointerdown', (e) => {
    if (dokunma) return;
    e.preventDefault();
    joystickAlani.setPointerCapture(e.pointerId);
    const k = joystick.getBoundingClientRect();
    joystick.style.translate = `${e.clientX - (k.left + k.width / 2)}px ${e.clientY - (k.top + k.height / 2)}px`;
    joystick.classList.add('basili');
    dokunma = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  joystickAlani.addEventListener('pointermove', (e) => {
    if (e.pointerId === dokunma?.id) joystickOynat(e);
  });
  for (const tur of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    joystickAlani.addEventListener(tur, (e) => { if (e.pointerId === dokunma?.id) joystickBirak(); });
  }
  bombaButonu.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    bombaBas();
  });
  addEventListener('contextmenu', (e) => e.preventDefault());

  function sifirla() {
    basili.length = 0;
    joystickBirak();
  }
  addEventListener('blur', sifirla);

  return {
    get yon() {
      if (dokunmaYonu) return dokunmaYonu;
      const x = basili.reduce((t, k) => t + TUSLAR[k][0], 0), z = basili.reduce((t, k) => t + TUSLAR[k][1], 0);
      const u = Math.hypot(x, z); // İki tuş birlikte çapraz yürütür
      return u ? [x / u, z / u] : null;
    },
    sifirla,
  };
}
