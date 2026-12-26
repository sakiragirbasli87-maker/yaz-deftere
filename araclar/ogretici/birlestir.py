# cek.cjs'nin karelerini public/ogretici/<ad>.webp hareketli resmine çevirir; <ad>_sabit.webp hareket istemeyenler içindir. Pillow ister.
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

EN_BOY = (400, 300)
SABIT = {'yuru': 0.4, 'bomba': 0.36, 'yol': 0.3, 'dusman': 0.36, 'anahtar': 0.15}
kaynak, hedef = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'public' / 'ogretici'


def cevir(ad):
    kareler = [Image.open(f).resize(EN_BOY, Image.LANCZOS) for f in sorted((kaynak / ad).glob('*.jpg'))]
    if not kareler:
        return
    sure = [83] * len(kareler)
    sure[-1] = 700
    kareler[0].save(hedef / f'{ad}.webp', save_all=True, append_images=kareler[1:], duration=sure, loop=0, quality=38, method=4)
    kareler[int(len(kareler) * SABIT[ad])].save(hedef / f'{ad}_sabit.webp', quality=75, method=6)
    print(ad, len(kareler), (hedef / f'{ad}.webp').stat().st_size // 1024, 'KB', flush=True)


if __name__ == '__main__':
    with ProcessPoolExecutor() as h:
        list(h.map(cevir, SABIT))
