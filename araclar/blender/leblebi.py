"""LEBLEBİ: Veresiye Defteri'nin kahramanı. Sarışın, afacan bakkal çırağı.
Bu dosya yüksek ayrıntılı modeli yontar. Hafif sürüm, iskelet ve hareketler: oyuna_hazirla.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from yontma import *

KAFA = V(0, .93, -.01)
TEN, TEN_KOYU, PEMBE = renk('#ffc79c'), renk('#e9966e'), renk('#ff8b74')

# Dört yüz alternatifi. Ağız: orta x, yarım en, üst kenar, köşe yükselişi, açıklık, yana yatıklık, köşe yuvarlağı
COK = {
    'a': dict(agiz=(.0, .084, .764, .024, .066, .05, .014), dis='serit', kas=.0),
    'b': dict(agiz=(.004, .074, .745, .030, .013, .05, .0062), dis='tavsan', kas=.010),
    'c': dict(agiz=(.012, .064, .760, .018, .050, .12, .013), dis='dil', kas=.004),
    'u': dict(agiz=(.0, .044, .738, -.020, .012, .02, .0055), dis='yok', kas=.012),  # Hikâyedeki üzgün yüz
    'd': dict(agiz=(.0, .092, .764, .030, .070, .02, .015), dis='serit', kas=.006),
}
CESIT = os.environ.get('CESIT', 'a')
AYAR = COK[CESIT]
AGIZ_X, AGIZ_W, AGIZ_Y, YUKSEL, ACIK, EGIM, YUVAR = AYAR['agiz']


# ---------------- Malzemeler (Cycles için; renk köşelerden gelir)
def malzeme(ad, puruz=.5, sss=0., kumas=0., cila=0., kadife=0.):
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    a = n.new('ShaderNodeVertexColor')
    a.layer_name = 'renk'
    l.new(a.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = puruz
    b.inputs['Coat Weight'].default_value = cila
    b.inputs['Sheen Weight'].default_value = kadife
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
        b.inputs['Subsurface Scale'].default_value = .025
    if kumas:  # İnce dokuma izi
        w = [n.new('ShaderNodeTexWave') for _ in range(2)]
        w[1].bands_direction = 'Z'
        for k in w:
            k.inputs['Scale'].default_value = 75
            k.inputs['Distortion'].default_value = 1.2
        x = n.new('ShaderNodeMath'); x.operation = 'ADD'
        l.new(w[0].outputs[1], x.inputs[0]); l.new(w[1].outputs[1], x.inputs[1])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = kumas; bu.inputs['Distance'].default_value = .004
        l.new(x.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m


# ---------------- Gövde hacimleri (birkaç parça birlikte kullanır)
def ayna(uret):
    return [uret(-1), uret(1)]


OMUZ, DIRSEK, BILEK = V(.128, .525, -.005), V(.232, .43, 0), V(.318, .345, .03)
govde = sbir(.07, cub((0, .32, .008), (0, .50, -.004), .158, .118, V(1, 1, .9)), *ayna(lambda s: ell((s * .098, .515, -.005), (.07, .062, .068))))
kalca = sbir(.05, ell((0, .285, 0), (.165, .085, .143)), *ayna(lambda s: cub((s * .08, .27, 0), (s * .095, .19, .004), .086, .092)))
govde_kalca = sbir(.04, govde, kalca)


def kol_noktasi(s, t):
    k = V(s, 1, 1)
    return OMUZ * k + (DIRSEK - OMUZ) * k * (t / .5) if t < .5 else DIRSEK * k + (BILEK - DIRSEK) * k * ((t - .5) / .5)


# ---------------- KAFA
def ust_dudak(x):
    u = np.clip((x - AGIZ_X) / AGIZ_W, -1.15, 1.15)
    return AGIZ_Y + YUKSEL * u * u + EGIM * (x - AGIZ_X)


def _agiz_cokgeni():
    u = np.sin(np.linspace(-1, 1, 25) * np.pi / 2)
    W, r = AGIZ_W - YUVAR, YUVAR
    x = AGIZ_X + u * W
    ust = np.c_[x, ust_dudak(x) - r]
    alt = np.c_[x, ust_dudak(x) - r - max(ACIK - 2 * r, .0004) * np.maximum(1 - u * u, 0) ** .55]
    return np.concatenate([ust, alt[::-1][1:-1]])


COKGEN = _agiz_cokgeni()


def agiz_uzakligi(p):
    """Yuvarlak köşeli gülüşe 2B uzaklık."""
    d = np.full(len(p), .2)
    yakin = (np.abs(p[:, 0] - AGIZ_X) < AGIZ_W + .05) & (p[:, 1] > AGIZ_Y - ACIK - .06) & (p[:, 1] < AGIZ_Y + YUKSEL + .06) & (p[:, 2] > .1)
    q = p[yakin][:, :2]
    if len(q):
        a, b = COKGEN, np.roll(COKGEN, -1, axis=0)
        en, ic = np.full(len(q), 9.), np.zeros(len(q), bool)
        for A, B in zip(a, b):
            e, w = B - A, q - A
            t = np.clip(w @ e / max(e @ e, 1e-12), 0, 1)
            en = np.minimum(en, ((w - t[:, None] * e) ** 2).sum(1))
            c = (A[1] > q[:, 1]) != (B[1] > q[:, 1])
            with np.errstate(divide='ignore', invalid='ignore'):
                ic ^= c & (q[:, 0] < (B[0] - A[0]) * (q[:, 1] - A[1]) / (B[1] - A[1]) + A[0])
        d[yakin] = np.where(ic, -1, 1) * np.sqrt(en) - YUVAR
    return d


def kafa_yap(ten):
    kulak = lambda s: ell((s * .335, .84, -.01), (.032, .082, .072), dondur(0, s * .5, -s * .16))
    cukur = lambda s: ell((s * .366, .845, .016), (.024, .053, .045), dondur(0, s * .5, -s * .16))
    kivrim = lambda s: ell((s * .345, .828, .004), (.015, .026, .022), dondur(0, s * .5, 0))
    bas = sbir(.09, ell((0, .935, -.012), (.298, .268, .275)), ell((0, .80, .03), (.27, .165, .23)),
               *ayna(lambda s: ell((s * .15, .785, .115), (.118, .1, .11))), ell((0, .672, .13), (.085, .055, .07)))
    bas = sbir(.05, bas, cub((0, .52, -.015), (0, .68, -.01), .078, .085))
    bas = sbir(.022, bas, *ayna(kulak))
    bas = cikar(.02, bas, *ayna(cukur))
    bas = sbir(.012, bas, *ayna(kivrim))
    # Göz çukuru yumuşak, burun hokka gibi kalkık
    bas = cikar(.06, bas, *ayna(lambda s: ell((s * .118, .87, .338), (.066, .082, .045))))
    bas = sbir(.03, bas, ell((0, .832, .288), (.036, .03, .05)), ell((0, .842, .316), (.031, .028, .028)))
    bas = sbir(.014, bas, *ayna(lambda s: ell((s * .026, .826, .300), (.015, .014, .017))))
    bas = cikar(.008, bas, *ayna(lambda s: ell((s * .012, .813, .322), (.006, .005, .009))))
    ic = lambda p: np.maximum(agiz_uzakligi(p), .185 - p[:, 2])
    dolu = bas
    # Gülünce hafifçe kalkan yanaklar
    bas = sbir(.05, bas, *ayna(lambda s: ell((AGIZ_X + s * (AGIZ_W + .040), AGIZ_Y + .038, .205), (.045, .04, .045))))
    bas = cikar(.009, bas, ic)

    rs = np.random.RandomState(4)
    cil = [(s * x, y) for s in (-1, 1) for x, y in ((.085, .815), (.108, .80), (.132, .817), (.155, .802), (.118, .832), (.075, .797), (.172, .822))]
    cil = [(x + rs.uniform(-.006, .006), y + rs.uniform(-.005, .005), rs.uniform(.0052, .0074)) for x, y in cil]

    def boya(p, n):
        c = np.tile(TEN, (len(p), 1))
        c = karis(c, TEN_KOYU, gecis(.74, .58, p[:, 1]) * .55)
        for s in (-1, 1):
            d = np.linalg.norm((p - V(s * .182, .768, .19)) / V(1, .8, 1), axis=1)
            c = karis(c, PEMBE, gecis(.075, .0, d) * .8)
            kd = np.linalg.norm(p - V(s * .35, .83, 0), axis=1)
            c = karis(c, PEMBE, gecis(.075, .02, kd) * .55)
        c = karis(c, PEMBE, gecis(.05, .008, np.linalg.norm(p - V(0, .838, .335), axis=1)) * .6)
        for x, y, r in cil:
            d = np.hypot(p[:, 0] - x, p[:, 1] - y)
            c = karis(c, renk('#c87443'), gecis(r * 1.3, r * .5, d) * (p[:, 2] > .12) * .8)
        aic = gecis(.004, -.004, ic(p) - .002) * (p[:, 2] > .16)
        c = karis(c, renk('#6e1426'), aic)
        c = karis(c, renk('#4a0c1c'), aic * gecis(.24, .19, p[:, 2]))
        return c
    yont('kafa', bas, (-.42, .50, -.31), (.42, 1.24, .37), .0042, boya, ten)

    dis_m, dil_m = malzeme('dis', .22, .15, cila=.5), malzeme('dil', .3, .3, cila=.4)
    kutucuk = (AGIZ_X - .13, AGIZ_Y - .13, .13), (AGIZ_X + .13, AGIZ_Y + .06, .33)
    # Dişler ve dil yüzün eğrisini izler: hepsi "dolu" kafanın hemen altındaki kabuktan kesilir
    kabuk = lambda a, b: (lambda p: np.maximum(dolu(p) + a, -dolu(p) - b))
    serit = lambda h: (lambda p: ust_dudak(p[:, 0]) - h * (1 - .30 * np.clip((p[:, 0] - AGIZ_X) / AGIZ_W, -1, 1) ** 2) - p[:, 1])
    icinde = lambda pay: (lambda p: agiz_uzakligi(p) + pay)
    tur = AYAR['dis']
    fildisi = '#fffbef'
    if tur == 'serit':
        # Dişler bitişik: tek parça yumuşak bant
        bant = skes(.010, kabuk(.010, .034), serit(.0235), icinde(-.004))
        yont('disler', bant, *kutucuk, .0021, fildisi, dis_m)
        dil = skes(.010, kabuk(.016, .05), icinde(.001), ell((AGIZ_X + .006, AGIZ_Y - ACIK - .004, .22), (.047, .034, .07)))
    elif tur == 'tavsan':  # Kapalı gülüşten taşan, birbirine bitişik iki küçük ön diş
        tek = lambda x: skes(.008, kabuk(-.0075, .012), lambda p: kutu((x, float(ust_dudak(x)) - .0135, .25), (.0245, .029, .2), .0070)(p))
        yont('disler', sbir(.007, tek(AGIZ_X - .0112), tek(AGIZ_X + .0112)), *kutucuk, .0016,
             lambda p, n: karis(np.tile(renk(fildisi), (len(p), 1)), renk('#b9a894'), gecis(.0017, .0007, np.abs(p[:, 0] - AGIZ_X)) * .9), dis_m)
        dil = None
    elif tur == 'yok':
        dil = None
    else:  # Yandan sarkan dil
        bant = skes(.010, kabuk(.010, .034), serit(.017), icinde(-.004))
        yont('disler', bant, *kutucuk, .0021, fildisi, dis_m)
        X, Y = AGIZ_X + .018, AGIZ_Y - ACIK
        zy = lambda x, y: float(np.interp(0, *zip(*sorted((float(dolu(V([x, y, z]).reshape(1, 3))[0]), z) for z in np.linspace(.18, .33, 60)))))
        govdeD = yol([(X - .004, Y + .022, zy(X, Y + .02) - .035), (X, Y + .008, zy(X, Y + .008) - .004), (X + .004, Y - .012, zy(X, Y - .012) + .007), (X + .008, Y - .036, zy(X, Y - .036) + .007)], [.019, .0215, .023, .0215], n=16, yas=V(1.12, 1, .55))
        dil = cikar(.008, govdeD, yol([(X + .001, Y + .005, zy(X, Y) + .013), (X + .007, Y - .034, zy(X, Y - .034) + .0215)], .0032, n=8))
    if dil:
        yont('dil', dil, *kutucuk, .0023, lambda p, n: karis(np.tile(renk('#f4717c'), (len(p), 1)), renk('#ff9a9a'), gecis(AGIZ_Y - ACIK + .01, AGIZ_Y - ACIK + .03, p[:, 1]) * .5), dil_m)


# ---------------- GÖZ VE KAŞ
def yuz_z(x, y):
    """Yüz yüzeyinin gözlerin oturduğu yerdeki derinliği."""
    return .276 - 1.55 * x * x - .25 * (y - .87) ** 2


def kure(ad, c, r, rot, boya, m, n=40):
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(.04, np.pi - .04, n // 2), indexing='ij')
    q = np.stack([np.cos(u) * np.sin(v), np.cos(v), np.sin(u) * np.sin(v)], -1).reshape(-1, 3)
    m2 = n // 2
    y = [[i * m2 + j, i * m2 + j + 1, ((i + 1) % n) * m2 + j + 1, ((i + 1) % n) * m2 + j] for i in range(n) for j in range(m2 - 1)]
    y += [[i * m2 for i in range(n)], [i * m2 + m2 - 1 for i in range(n)][::-1]]
    y = [k[::-1] for k in y]
    p = (q * np.array(r)) @ rot.T + np.array(c)
    a, b, d = p[y[0][0]], p[y[0][1]], p[y[0][3]]
    if np.cross(b - a, d - a) @ (a - np.array(c)) < 0:
        y = [k[::-1] for k in y]
    return nesne(ad, p, y, np.tile(renk(boya), (len(p), 1)) if isinstance(boya, str) else boya(q), m)


def goz_yap():
    parlak = malzeme('goz', .05, cila=1)
    isik = malzeme('goz_isik', .2)
    isik.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .9
    isik.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1)
    for s, ad in ((-1, 'R'), (1, 'L')):
        x, y = s * .115, .872
        # Gülünce ya da göz kırpınca görünen yay (öbür zaman gizli durur)
        n0 = [(x + dx, y + dy, yuz_z(x + dx, y + dy) + .004 - ek) for dx, dy, ek in ((-.048, -.018, .006), (-.028, .008, 0), (0, .018, 0), (.028, .008, 0), (.046, -.016, 0))]
        yont(f'kirpik_{ad}', yol(n0, [.0055, .0085, .0095, .0085, .0055], n=18), (x - .075, .80, .15), (x + .085, .93, .32), .0024, '#3a1c1c', parlak)
        rot = dondur(-.08, s * .36, 0)
        c = V(x, y, yuz_z(x, y) - .010)
        kure(f'goz_{ad}', c, (.047, .069, .028), rot, lambda q: karis(np.tile(renk('#22131c'), (len(q), 1)), renk('#7a4322'), gecis(-.1, -.95, q[:, 1]) * .8), parlak)
        kure(f'gozIsik_{ad}', c + rot @ V(-.0135, .027, .0225), (.0165, .0195, .007), rot, '#ffffff', isik, 20)
        kure(f'gozIsik2_{ad}', c + rot @ V(.016, -.028, .0215), (.0078, .009, .005), rot, '#ffffff', isik, 14)
    kil = malzeme('kas', .55, kadife=.2)
    koyu = lambda p, n: karis(np.tile(renk('#c07a1e'), (len(p), 1)), renk('#8f5314'), gecis(.98, .945, p[:, 1]))
    # Biri kalkık, biri çatık: bir şeyler çeviriyor
    zk = lambda x, y: yuz_z(x, .87) + .012 - max(y - .93, 0) * .35
    # Kaşlar yumuşak yay: içi dışından alçak değil, şaşkın ve neşeli. Biri hep biraz daha havada
    ka = AYAR['kas']
    n1 = [(x, y + ka * .3, zk(x, y) - g) for x, y, g in ((-.170, .948, .012), (-.138, .970, 0), (-.100, .976, 0), (-.066, .966, 0))]
    n2 = [(x, y + ka, zk(x, y) - g) for x, y, g in ((.066, .974, 0), (.100, .988, 0), (.140, .984, 0), (.174, .962, .012))]
    yont('kas_R', yol(n1, [.008, .013, .0145, .011], n=14), (-.21, .90, .17), (-.02, 1.05, .32), .003, koyu, kil)
    yont('kas_L', yol(n2, [.011, .0145, .013, .008], n=14), (.02, .92, .15), (.22, 1.06, .32), .003, koyu, kil)


# ---------------- SAÇ
SAC_R = V(.302, .285, .292)


GOZLUK_RENK = os.environ.get('GOZLUK', '#d63a35')


def gozluk_yap():
    """Kalın yuvarlak çerçeve; yüzün eğrisine oturur, sapları kulağa gider. Köprüsü bantla tutturulmuş."""
    from mathutils import Vector
    m = malzeme('gozluk', .28, cila=.6)
    kafa = bpy.data.objects['kafa']
    R, K, Y = .094, .0098, .872
    a = np.linspace(0, 2 * np.pi, 40, endpoint=False)
    halka, orta, donus = [], [], []
    for s in (-1, 1):
        r = dondur(-.04, s * .24, 0)
        c = V(s * .121, Y, 0)
        q = np.c_[R * np.cos(a), R * 1.0 * np.sin(a), 0 * a] @ r.T + c
        # Çerçeve yüze değmeden en yakın yere otursun
        z = max(yuz_z(x, y) - zz for x, y, zz in q if abs(x) > .034)
        c = c + V(0, 0, z + K * .75)
        halka.append(simit(c, R, K, r @ dondur(np.pi / 2, 0, 0))); orta.append(c); donus.append(r)
    def yanda(s, y, z):  # Kafanın yan yüzü
        ok, yer, *_ = kafa.ray_cast(Vector((s * .6, -z, y)), Vector((-s, 0, 0)))
        return V(s * (abs(yer.x) + .006), y, z) if ok else V(s * .3, y, z)
    koyu = renk(GOZLUK_RENK) * .72
    boya = lambda p, n: karis(np.tile(renk(GOZLUK_RENK), (len(p), 1)), koyu, gecis(.2, -.6, n[:, 1]) * .5)
    mentese = []
    for s, c, r, ad in zip((-1, 1), orta, donus, 'RL'):
        ucu = c + r @ V(s * R, .022, -.002)
        q = np.array([ucu, V(s * (abs(ucu[0]) + .030), Y + .024, ucu[2] - .045), yanda(s, Y + .026, .13), yanda(s, Y + .026, .055), yanda(s, Y + .022, -.03)])
        sap = yol(q, [.0085, .0085, .0078, .0070, .0062], n=16, yas=V(1, 1.25, 1))
        yont(f'gozluk_sap{ad}', sap, q.min(0) - .02, q.max(0) + .02, .0030, boya, m)
        mentese.append(ell(ucu + V(s * .003, 0, -.002), (.013, .015, .012)))
    ic = [c + r @ V(-s * R * .94, .030, .002) for s, c, r in zip((-1, 1), orta, donus)]
    tepe = V(0, Y + .042, max(ic[0][2], yuz_z(0, Y + .042) + .016))
    f = sbir(.006, *halka, *mentese, yol([ic[0], tepe, ic[1]], .0092, n=10))
    zz = [c[2] for c in orta]
    yont('gozluk', f, (-.245, Y - .115, min(zz) - .05), (.245, Y + .115, max(tepe[2], max(zz) + .025) + .02), .0028, boya, m)
    if CESIT != 'b':  # b'nin burnunda zaten bant var
        bant = lambda p: skes(.003, sbir(.004, cub(tepe - V(.017, .001, 0), tepe + V(.017, -.001, 0), .0142), kutu(tepe + V(.006, .014, .0), (.017, .018, .010), .003, dondur(0, 0, .25))), lambda q: np.abs(q[:, 0]) - .0165)(p)
        yont('gozluk_bant', bant, tepe - .04, tepe + .04, .0015, lambda p, n: karis(np.tile(renk('#fff6e2'), (len(p), 1)), renk('#d9c6a0'), (np.abs(np.abs(p[:, 0]) - .006) < .0011) * .8), bpy.data.materials.get('kagit'))


def sb(az, el, l):
    a, e = np.radians(az), np.radians(el)
    y = V(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e))
    return KAFA + V(0, .012, 0) + (SAC_R + l) * y


UC = .88 if CESIT == 'c' else 1.0  # Küçüldükçe uçlar sivrilir
# (yol, en, kalınlık, oluk). Yol: (açı, yükseklik, kabarıklık) ya da doğrudan nokta (np dizisi)
D = lambda *a: V(*a)
TUTAMLAR = [
    # Alnı süpüren iri kâküller
    ([(-62, 62, .0), (-38, 56, .055), (-12, 42, .072), (14, 28, .064), (34, 17, .05)], .092, .038, 3),
    ([(-50, 74, .01), (-12, 68, .075), (22, 52, .095), (48, 34, .088), (62, 18, .066)], .098, .042, 3),
    ([(-20, 84, .02), (32, 72, .075), (64, 56, .098), (80, 38, .086), (86, 20, .066)], .09, .04, 3),
    ([(-66, 50, .0), (-48, 40, .05), (-30, 25, .056), (-12, 13, .042)], .07, .032, 2),
    ([(-72, 56, .0), (-72, 38, .046), (-62, 20, .05), (-46, 7, .036)], .062, .03, 2),
    # Kâkülün altında saç çizgisini örten kısa tutamlar
    ([(-34, 46, .0), (-28, 30, .02), (-20, 17, .022), (-6, 9, .018)], .056, .02, 2),
    ([(-14, 46, .0), (-6, 30, .024), (6, 18, .026), (22, 11, .02)], .06, .02, 2),
    ([(8, 46, .0), (18, 30, .024), (32, 21, .026), (46, 14, .02)], .06, .02, 2),
    ([(32, 44, .0), (44, 28, .022), (58, 18, .024), (69, 7, .018)], .058, .02, 2),
    ([(-52, 40, .0), (-56, 22, .02), (-58, 9, .022), (-60, -2, .014)], .05, .02, 2),
    # Şakaklar
    ([(-82, 52, .0), (-84, 32, .038), (-76, 13, .035), (-70, 0, .022)], .056, .026, 2),
    ([(78, 44, .02), (82, 26, .042), (76, 10, .034), (70, -2, .02)], .054, .026, 2),
    ([(-104, 48, .0), (-106, 28, .045), (-104, 12, .045), (-98, 3, .05)], .062, .028, 2),
    ([(104, 48, .0), (106, 28, .045), (104, 12, .045), (98, 3, .05)], .062, .028, 2),
    # Tepede söz dinlemeyen tutamlar
    ([D(-.04, 1.18, -.02), D(-.075, 1.265, -.03), D(-.15, 1.325, -.035), D(-.235, 1.335, -.03)], .058, .034, 3),
    ([D(.0, 1.19, -.05), D(.0, 1.285, -.07), D(.045, 1.355, -.085), D(.12, 1.385, -.075)], .06, .034, 3),
    ([D(.07, 1.17, -.06), D(.115, 1.25, -.09), D(.185, 1.295, -.105), D(.265, 1.285, -.10)], .055, .032, 3),
    ([D(-.09, 1.16, -.08), D(-.15, 1.22, -.12), D(-.225, 1.25, -.145), D(-.30, 1.225, -.145)], .054, .03, 2),
    ([D(-.02, 1.17, -.12), D(-.02, 1.245, -.18), D(-.05, 1.285, -.25), D(-.09, 1.28, -.32)], .056, .032, 3),
    ([D(.05, 1.16, -.14), D(.085, 1.215, -.21), D(.14, 1.235, -.275), D(.205, 1.215, -.315)], .054, .03, 2),
    # Yan tepe
    ([(-60, 70, .0), (-86, 58, .055), (-102, 42, .068), (-110, 28, .078)], .07, .034, 3),
    ([(70, 74, .0), (96, 60, .055), (110, 44, .068), (116, 30, .08)], .07, .034, 3),
]
for i, az in enumerate((128, 156, 184, 212, 238)):  # Ense: üst sıra
    TUTAMLAR.append(([(az, 74, .0), (az + 3, 52, .05), (az - 2, 28, .06), (az + (6 if i % 2 else -6), 6, .062)], .078, .034, 3))
for i, az in enumerate((116, 140, 166, 192, 218, 243)):  # Ense: alt sıra, uçları dışa kıvrık
    TUTAMLAR.append(([(az, 34, .0), (az, 12, .035), (az + 2, -12, .028), (az + (7 if i % 2 else -5), -34, .03), (az + (12 if i % 2 else -9), -44, .055)], .066, .028, 2))


TEPE_TUTAM = [t for t in TUTAMLAR if isinstance(t[0][0], np.ndarray)]
ENSE = [t for t in TUTAMLAR if not isinstance(t[0][0], np.ndarray) and abs(t[0][1][0]) > 100]
if CESIT == 'b':  # İkiye ayrık kısa kâkül ve tepede yay gibi tek tutam
    TUTAMLAR = ENSE + [
        ([D(-.015, 1.19, -.03), D(-.045, 1.30, -.03), D(-.01, 1.395, -.025), D(.07, 1.425, -.015), D(.125, 1.375, -.01), D(.10, 1.325, .0)], .052, .036, 3),
        ([D(.02, 1.18, -.06), D(.06, 1.255, -.08), D(.125, 1.29, -.09), D(.19, 1.265, -.09)], .05, .03, 2),
        ([D(-.05, 1.17, -.07), D(-.10, 1.23, -.10), D(-.165, 1.245, -.11), D(-.22, 1.21, -.11)], .05, .03, 2),
    ] + [([(a0, 78, .0), (a1, 58, .06), (a2, 38, .064), (a3, e3, .046)], w, .036, 3) for a0, a1, a2, a3, e3, w in (
        (0, -10, -20, -36, 22, .085), (6, 14, 26, 42, 22, .085), (-30, -36, -48, -62, 16, .085), (30, 40, 54, 68, 15, .085), (-60, -66, -76, -84, 14, .08), (62, 70, 80, 90, 13, .08))] + [
        ([(a, 44, .0), (a + b * .4, 30, .02), (a + b, 17, .022), (a + b * 1.7, 9, .016)], .055, .02, 2) for a, b in ((-10, -6), (12, 6), (-32, -7), (34, 7), (-52, -5), (54, 5))] + [
        ([(-78, 40, .0), (-80, 22, .032), (-75, 8, .032), (-70, -3, .02)], .055, .026, 2), ([(78, 40, .0), (80, 22, .032), (75, 8, .032), (70, -3, .02)], .055, .026, 2)]
elif CESIT == 'c':  # Yataktan yeni kalkmış gibi: her tutam başka yöne
    YUZEY = lambda x, y: .012 + SAC_R[2] * np.sqrt(max(1 - (x / SAC_R[0]) ** 2 - ((y - .942) / SAC_R[1]) ** 2, .02)) - .02
    def on(x, y, en, dx, by, geri=.0):  # Dipten kabarıp dışa savrulan, ucu ince uzun tutam
        z = YUZEY(x, y)
        return [D(x, y, z), D(x + dx * .06, y + by * .34, z + .042), D(x + dx * .34, y + by * .70, z + .030 - geri * .3), D(x + dx * .78, y + by * .95, z - .005 - geri * .7), D(x + dx * 1.35, y + by * 1.02, z - .045 - geri)], en, .034, 3
    TUTAMLAR = ENSE + [
        on(-.205, 1.03, .062, -.17, .19), on(-.115, 1.06, .072, -.13, .27), on(-.015, 1.07, .078, .10, .30), on(.095, 1.06, .074, .17, .25), on(.195, 1.03, .062, .19, .16),
        on(-.065, 1.13, .074, -.10, .29, .05), on(.05, 1.13, .074, .16, .28, .05), on(-.16, 1.11, .068, -.19, .20, .05), on(.155, 1.11, .068, .21, .18, .05),
        ([D(-.03, 1.19, -.06), D(-.045, 1.29, -.08), D(-.10, 1.365, -.11), D(-.185, 1.39, -.14), D(-.25, 1.37, -.16)], .066, .034, 3), ([D(.04, 1.19, -.07), D(.06, 1.28, -.10), D(.11, 1.34, -.15), D(.19, 1.355, -.19), D(.26, 1.33, -.21)], .066, .034, 3),
        ([D(-.02, 1.16, -.14), D(-.02, 1.23, -.22), D(-.03, 1.25, -.30), D(-.06, 1.23, -.375), D(-.09, 1.19, -.42)], .066, .034, 3),
        ([(-70, 60, .0), (-88, 50, .06), (-100, 44, .105), (-106, 40, .165), (-110, 36, .215)], .062, .032, 3), ([(70, 60, .0), (88, 50, .06), (100, 42, .10), (106, 37, .155), (110, 32, .205)], .062, .032, 3),
        ([(-80, 40, .0), (-82, 22, .032), (-76, 8, .032), (-70, -4, .018)], .055, .026, 2), ([(80, 40, .0), (82, 22, .032), (76, 8, .032), (70, -4, .018)], .055, .026, 2),
        ([(6, 40, .0), (12, 27, .024), (22, 16, .032), (36, 10, .028)], .042, .02, 2)]
elif CESIT == 'd':  # Gazete şapkanın altından taşan perçem
    TUTAMLAR = [([(a, min(e, 30 - 5 * k), min(l_, .022)) for k, (a, e, l_) in enumerate(yl)] if yl[0][1] > 60 else [(a, min(e, 26), min(l_, .03)) for a, e, l_ in yl], w, .026, ol) for yl, w, _, ol in ENSE if len(yl) == 5] + [
        ([(a, 30, .0), (a + b * .3, 23, .018), (a + b, 14, .030), (a + b * 1.8, 6, .022)], w, .023, 2) for a, b, w in ((-52, 8, .062), (-32, 10, .07), (-10, 11, .075), (14, 11, .07), (38, 10, .062), (58, 7, .055))] + [
        ([(-82, 34, .0), (-84, 20, .026), (-77, 7, .03), (-70, -5, .018)], .055, .025, 2), ([(80, 34, .0), (82, 20, .026), (76, 7, .03), (70, -5, .018)], .055, .025, 2),
        ([(-104, 34, .0), (-106, 22, .028), (-104, 10, .036), (-98, 1, .045)], .06, .026, 2), ([(104, 34, .0), (106, 22, .028), (104, 10, .036), (98, 1, .045)], .06, .026, 2)]


def sac_rengi(v, rt):
    t, ust = rt[:, 0], rt[:, 1]
    c = karis(np.tile(renk('#f0981a'), (len(v), 1)), renk('#ffc832'), gecis(.0, .45, t))
    c = karis(c, renk('#ffe27a'), gecis(.55, 1, t) * .7)
    return karis(c, renk('#dd8a1a'), gecis(.72, .3, ust) * .75)


def sac_yap():
    m = malzeme('sac', .36, kadife=.15, cila=.25)
    # Alt tabaka: saç çizgisine kadar kafayı sarar
    dis = ell(KAFA + V(0, .012, -.004), SAC_R + .004)
    def cizgi(p):  # Yüz ve kulak açıkta kalsın
        q = p - KAFA
        on = gecis(-.02, .12, q[:, 2])
        sinir = -.115 + on * .195 + gecis(.12, .27, np.abs(q[:, 0])) * -.06 * on
        kulak = np.linalg.norm((p - V(0, .84, .0)) * V(0, 1, 1) / V(1, 1.05, .85), axis=1)
        return np.maximum(sinir - q[:, 1], np.where(np.abs(q[:, 0]) > .2, .1 - kulak, -1))
    taban = skes(.025, dis, cizgi)
    yont('sac_taban', taban, (-.34, .72, -.33), (.34, 1.25, .33), .007, lambda p, n: karis(np.tile(renk('#f0a828'), (len(p), 1)), renk('#d98a1c'), gecis(1.0, .8, p[:, 1])), m)
    for i, (yl, en, ka, ol) in enumerate(TUTAMLAR):
        n = [p if isinstance(p, np.ndarray) else sb(*p) for p in yl]
        v, y, rt = tutam(n, KAFA, en, ka, 34, 28, ol, uc=UC)
        nesne(f'tutam_{i:02d}', v, y, sac_rengi(v, rt), m)


# ---------------- GAZETE ŞAPKA
SAPKA_R, SAPKA_O = dondur(-.12, 0, .13), V(-.012, 1.055, -.005)


def sapka_yap():
    m = malzeme('gazete', .85, kadife=.1)
    TAV = .37
    def ic_dis(q, pay):
        x, y, z = q.T
        tepe = TAV * (1 - np.clip(np.abs(x) / .43, 0, 1)) + .002
        t = np.clip(y / np.maximum(tepe, .01), 0, 1)
        der = .325 * np.sqrt(np.maximum(1 - (x / .385) ** 2, .0)) * (1 - t) ** .72
        return np.maximum((np.abs(z) - der - pay) * .62, (y - tepe - pay) * .75)
    def bant_f(q):  # Yukarı katlanan kenar: üst sınırı düz, hafif açık durur
        x, y, z = q.T
        der = .335 * np.sqrt(np.maximum(1 - (x / .398) ** 2, .0)) + .10 * np.clip(y, -.02, .11) * 0
        t = np.clip(y / .30, 0, 1)
        der = der * (1 - .55 * t) + .012
        dis_ = (np.hypot(x / .398, z / np.maximum(der, .02) ) - 1) * .30
        return skes(.005, lambda _: np.abs(dis_) - .0055, lambda _: np.abs(y - .046) - .060 - .006 * np.sin(x * 9))(q)
    T = lambda f: (lambda p: f((p - SAPKA_O) @ SAPKA_R))
    govde_s = T(skes(.004, lambda q: ic_dis(q, 0), lambda q: -.012 - q[:, 1], lambda q: -ic_dis(q, -.011)))
    f = sbir(.002, govde_s, T(bant_f))
    def boya(p, n):
        q = (p - SAPKA_O) @ SAPKA_R
        x, y = q[:, 0] * np.where(q[:, 2] > 0, 1, -1), q[:, 1]
        bant_mi = gecis(.001, -.001, T(bant_f)(p) - govde_s(p))
        c = karis(np.tile(renk('#fbf3e0'), (len(p), 1)), renk('#e6d6b8'), gecis(.03, -.01, y) * .5 + gecis(.2, .32, np.abs(x)) * .3)
        # Sütunlar hâlinde yazı satırları
        rs = np.random.RandomState(3); boylar = rs.uniform(.55, 1, 400)
        sutun = np.floor((x + .5) / .078); ux = ((x + .5) / .078) % 1
        satir = np.floor((y + .2) / .0125); uy = ((y + .2) / .0125) % 1
        dolu_ = (ux > .08) & (ux < .08 + .84 * boylar[(sutun * 37 + satir * 11).astype(int) % 400]) & (uy > .3) & (uy < .68)
        yazi = dolu_ & (y > .128) & (bant_mi < .5)
        c = karis(c, renk('#8d8a92'), yazi * .75)
        return karis(c, renk('#d9483c'), np.maximum(gecis(.0062, .0036, np.abs(y - .090 - .006 * np.sin(q[:, 0] * 9))), gecis(.0062, .0036, np.abs(y - .003 + .006 * np.sin(q[:, 0] * 9)))) * (y < .112))
    yont('sapka', f, (-.47, .93, -.40), (.44, 1.49, .42), .0036, boya, m)
    o = bpy.data.objects['sapka']
    for yz, boy, y0 in (('BORCUNU ÖDE!', .066, .025),):
        cu = bpy.data.curves.new('manset', 'FONT'); cu.body, cu.size, cu.align_x = yz, boy, 'CENTER'; cu.resolution_u = 4
        cu.font = bpy.data.fonts.load(YAZI)
        g = bpy.data.objects.new('gecici', cu); bpy.context.scene.collection.objects.link(g)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(g.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(g)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        for _ in range(4):
            uz = [e for e in bm.edges if e.calc_length() > .010]
            if uz:
                bmesh.ops.subdivide_edges(bm, edges=uz, cuts=1); bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        v = []
        for q in me.vertices:
            b = SAPKA_R @ V(q.co.x, q.co.y + y0, .7) + SAPKA_O
            yn = SAPKA_R @ V(0, 0, -1)
            ok, yer, nor, _ = o.ray_cast((b[0], -b[2], b[1]), (yn[0], -yn[2], yn[1]))
            v.append(V(yer.x, yer.z, -yer.y) + V(nor.x, nor.z, -nor.y) * .0016 if ok else b)
        nesne('sapka_manset', v, [list(q.vertices) for q in me.polygons], np.tile(renk('#2f2a3a'), (len(v), 1)), m, False)


def burun_bandi(ten):
    """Burnun üstünden geçen yara bandı."""
    m = malzeme('bant2', .6)
    o = bpy.data.objects['kafa']
    v, yz, c = [], [], []
    nx, ny = 41, 13
    rot = .16
    for i in range(nx):
        for j in range(ny):
            a, b = (i / (nx - 1) * 2 - 1), (j / (ny - 1) * 2 - 1)
            kose = max(0, abs(a) - .72) / .28
            x, y = a * .058, b * .0165 * np.sqrt(max(1 - kose ** 2.2, .02))
            X, Y = x * np.cos(rot) - y * np.sin(rot), .866 + x * np.sin(rot) + y * np.cos(rot)
            ok, yer, nor, _ = o.ray_cast((X, -.6, Y), (0, 1, 0))
            P0, N0 = V(yer.x, yer.z, -yer.y), V(nor.x, nor.z, -nor.y)
            v.append(P0 + N0 * (.0045 * np.sqrt(max(1 - max(abs(a), abs(b)) ** 6, 0)) - .0004))
            orta = float(gecis(.40, .34, abs(a)))
            nokta = (abs(((a * 7) % 1) - .5) < .2) and abs(abs(b) - .45) < .17 and abs(a) > .45
            c.append(renk('#fff1dc') if orta > .5 else renk('#d99a66') if nokta else renk('#f0b67c'))
    yz = [[i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1] for i in range(nx - 1) for j in range(ny - 1)]
    nesne('burun_bandi', v, yz, np.array(c), m)


# ---------------- GİYSİ VE BEDEN
def beden_yap(ten):
    kumas = malzeme('kumas', .8, kumas=.35, kadife=.25)
    # Kısa kollu tişört, yuvarlak yaka, kol ağzında bant
    def kol(s):
        a, b = OMUZ * V(s, 1, 1), kol_noktasi(s, .36)
        d = (b - a) / np.linalg.norm(b - a)
        ic = cub(b - d * .02, b + d * .06, .05, .06)
        return a, b, d, ic
    parcalar = [govde]
    for s in (-1, 1):
        a, b, d, ic = kol(s)
        parcalar.append(cub(a, b - d * .045, .068, .078))
    tisort = sbir(.035, *parcalar)
    kesik = [lambda p, b=kol(s)[1], d=kol(s)[2]: -(p - b) @ d for s in (-1, 1)]
    def kirisik(p):  # Kumaş kıvrımları: koltuk altı ve bel
        x, y, z = p.T
        return .0032 * np.sin(58 * (y + .55 * np.abs(x)) + 3 * np.sin(9 * x)) * gecis(.09, .15, np.abs(x)) * gecis(.56, .5, y) + .003 * np.sin(70 * y + 14 * np.abs(x) + 2) * gecis(.40, .35, y)
    tisort_f = lambda p: cikar(.008, tisort, *kesik)(p) + kirisik(p)
    tisort_f2 = cikar(.012, tisort_f, *[kol(s)[3] for s in (-1, 1)], ell((0, .60, -.004), (.088, .045, .082)), lambda p: p[:, 1] - .30)
    yaka = simit((0, .567, -.004), .092, .0135, dondur(.12), (1, 1, .93))
    bant = [simit(kol(s)[1] - kol(s)[2] * .006, .074, .0125, None) for s in (-1, 1)]
    def bant_f(s):
        _, b, d, _ = kol(s)
        def f(p):
            q = p - (b - d * .005)
            h = q @ d
            return np.hypot(np.linalg.norm(q - h[:, None] * d, axis=1) - .0735, np.maximum(np.abs(h) - .009, 0)) - .011
        return f
    ust = sbir(.004, tisort_f2, yaka, bant_f(-1), bant_f(1))
    def boya(p, n):
        c = karis(np.tile(renk('#19a7a8'), (len(p), 1)), renk('#0f7f92'), gecis(.46, .32, p[:, 1]))
        serit = np.minimum(yaka(p), np.minimum(bant_f(-1)(p), bant_f(1)(p)))
        return karis(c, renk('#fff4dc'), gecis(.004, -.001, serit))
    yont('tisort', ust, (-.32, .28, -.2), (.32, .63, .2), .0036, boya, kumas)

    # Şort: katlı paça
    paca = lambda s: (lambda p: np.hypot(np.hypot(p[:, 0] - s * .097, p[:, 2] - .004) - .086, np.maximum(np.abs(p[:, 1] - .172) - .012, 0)) - .0125)
    sort_f = lambda p: cikar(.01, kalca, lambda q: .345 - q[:, 1], lambda q: q[:, 1] - .165, *ayna(lambda s: cub((s * .097, .10, .004), (s * .097, .185, .004), .072)))(p) + .0028 * np.sin(62 * p[:, 1] + 20 * np.abs(p[:, 0])) * gecis(.3, .22, p[:, 1])
    yont('sort', sbir(.004, sort_f, paca(-1), paca(1)), (-.23, .14, -.18), (.23, .36, .18), .0046,
         lambda p, n: karis(np.tile(renk('#3b3f86'), (len(p), 1)), renk('#5a62b5'), gecis(.004, -.002, np.minimum(paca(-1)(p), paca(1)(p)))), kumas)

    # Bacak: çıkık diz, bir çorap düşmüş
    bacak = lambda s: sbir(.03, cub((s * .096, .2, .0), (s * .098, .075, -.004), .051, .043), ell((s * .097, .142, .036), (.028, .024, .02)))
    bant_r = dondur(.05, -.15, .5)
    def boya_b(p, n):
        c = np.tile(TEN, (len(p), 1))
        for s in (-1, 1):
            c = karis(c, PEMBE, gecis(.04, .01, np.linalg.norm(p - V(s * .097, .142, .055), axis=1)) * .55)
        return c
    yont('bacak', lambda p: np.minimum(bacak(-1)(p), bacak(1)(p)), (-.17, .05, -.07), (.17, .24, .08), .004, boya_b, ten)
    yara = malzeme('bant', .6)
    seritler = skes(.004, lambda p: np.abs(bacak(-1)(p) - .002) - .0028, kutu((-.097, .142, .05), (.075, .024, .06), .008, bant_r))
    seritler2 = skes(.004, lambda p: np.abs(bacak(-1)(p) - .0045) - .0022, kutu((-.097, .142, .05), (.024, .02, .06), .005, bant_r))
    yont('yara_bandi', sbir(.002, seritler, seritler2), (-.15, .1, .0), (-.04, .19, .08), .0022, lambda p, n: karis(np.tile(renk('#f3c48f'), (len(p), 1)), renk('#fff1dc'), gecis(.001, -.001, seritler2(p))), yara)

    # Çoraplar
    corap = malzeme('corap', .9, kumas=.4, kadife=.3)
    def corap_f(s):
        ust_y = .108 if s > 0 else .088
        g = cub((s * .098, .045, -.004), (s * .098, ust_y, -.003), .05, .052)
        toplu = [simit((s * .098, y, -.003), .049, .010, dondur(0, 0, .12 * (-1) ** i)) for i, y in enumerate((.112, .096) if s > 0 else (.092, .08, .069))]
        return sbir(.006, g, *toplu)
    yont('corap', lambda p: np.minimum(corap_f(-1)(p), corap_f(1)(p)), (-.18, .02, -.08), (.18, .14, .08), .004,
         lambda p, n: karis(np.tile(renk('#fff6e6'), (len(p), 1)), renk('#ff5a4a'), ((np.abs(p[:, 1] - .112) < .0085) & (p[:, 0] > 0)) | ((np.abs(p[:, 1] - .092) < .0085) & (p[:, 0] < 0))), corap)

    ayakkabi_yap()
    kol_yap(ten)
    onluk_yap(kumas)


def ayakkabi_yap():
    deri = malzeme('ayakkabi', .45, kumas=.15, cila=.2)
    M = lambda s, x, y, z: V(s * (.102 + x), y, z)
    parcalar = []
    boy = lambda s: dondur(0, s * .14)
    for s in (-1, 1):
        c, r = V(s * .102, 0, .03), boy(s)
        T = lambda f, c=c, r=r: (lambda p: f((p - c) @ r))
        ic = lambda q: ell((0, .062, .045), (.066, .052, .085))(q)
        ust = T(cikar(.012, sbir(.03, ell((0, .058, .048), (.064, .05, .08)), ell((0, .066, -.03), (.055, .062, .058))), lambda q: q[:, 1] - .024, cub((0, .115, -.032), (0, .16, -.034), .041)))
        # Taban: ayak izi biçimi, kenarı oluklu
        def iz(q, pay=0):
            return cub((0, 0, -.036), (0, 0, .06), .052 + pay, .064 + pay)(q * V(1, 0, 1))
        taban = T(lambda q: np.maximum(iz(q) , np.abs(q[:, 1] - .017) - .017) if False else skes(.008, lambda k: iz(k) + .0012 * np.sin(np.arctan2(k[:, 0], k[:, 2]) * 46) * gecis(.012, .004, np.abs(k[:, 1] - .014)), lambda k: np.abs(k[:, 1] - .016) - .0165)(q))
        burun = T(skes(.006, lambda q: np.abs(ell((0, .058, .048), (.064, .05, .08))(q) - .002) - .004, lambda q: .092 - q[:, 2] - .25 * np.maximum(q[:, 1] - .05, 0), lambda q: .02 - q[:, 1]))
        agiz = T(simit((0, .118, -.034), .044, .0085, dondur(-.12), (1, 1, 1.05)))
        dil = T(skes(.005, lambda q: np.abs(ell((0, .058, .048), (.064, .05, .08))(q) - .004) - .005, kutu((0, .1, .022), (.05, .06, .075), .015)))
        bag = [T(yol([(-.027, y - .006, z), (-.012, y + .004, z + .004), (.012, y + .004, z + .004), (.027, y - .006, z)][::(1 if i % 2 else -1)], .0052, n=8)) for i, (y, z) in enumerate(((.108, .052), (.1035, .034), (.1105, .016)))]
        fiyonk = [T(yol([(0, .116, .012), (k * .022, .132, .018), (k * .038, .122, .028), (k * .022, .112, .026), (0, .116, .014)], .0048, n=14)) for k in (-1, 1)] + [T(yol([(0, .116, .014), (k * .014, .106, .032), (k * .03, .098, .042)], .0045, n=8)) for k in (-1, 1)]
        yildiz = T(skes(.002, lambda q: (np.hypot(q[:, 1] - .064, q[:, 2] + .016) - .0135 * (1 + .34 * np.cos(5 * np.arctan2(q[:, 2] + .016, q[:, 1] - .064)))) * .7, lambda q: np.abs(q[:, 0] - s * .056) - .009))
        parcalar.append((ust, taban, burun, agiz, dil, bag + fiyonk, yildiz))
    hepsi = lambda i: (lambda p: np.min([f(p) for pr in parcalar for f in (pr[i] if isinstance(pr[i], list) else [pr[i]])], axis=0))
    k = [hepsi(i) for i in range(7)]
    f = lambda p: np.min([k[0](p), k[1](p), k[2](p), k[3](p), k[4](p), k[5](p), k[6](p)], axis=0)
    def boya(p, n):
        d = np.stack([g(p) for g in k], 1)
        d[:, 0] += .0008
        sec = d.argmin(1)
        return np.array([renk(h) for h in ('#e23a34', '#fff3df', '#fff3df', '#b82436', '#c92c34', '#fffaf0', '#ffd046')])[sec]
    yont('ayakkabi', f, (-.21, -.006, -.08), (.21, .16, .19), .0028, boya, deri)


def el_noktalari(s):
    """Hafif kapalı el: avuç, üç parmak, başparmak."""
    k = V(s, 1, 1)
    d = (BILEK - DIRSEK) / np.linalg.norm(BILEK - DIRSEK)
    on = V(0, 0, 1.)
    yan = np.cross(d, on); yan /= np.linalg.norm(yan)      # avuç içi / sırtı
    A = BILEK + d * .052
    return A, d, on, yan, k


def kol_yap(ten):
    fs = []
    for s in (-1, 1):
        A, d, on, yan, k = el_noktalari(s)
        ic = yan if (yan @ V(-1, -.6, 0)) > 0 else -yan      # gövdeye bakan yan
        P = lambda a, b, c: (A + d * a + on * b + ic * c) * k
        parmak = []
        for i, z in enumerate((.034, .002, -.030)):
            r = (.0205, .0215, .0195)[i]
            parmak.append(sbir(.01, cub(P(.022, z, .004), P(.056, z * 1.12, .012), r, r), cub(P(.056, z * 1.12, .012), P(.066, z * 1.05, .040), r, r * .9)))
        avuc = sbir(.02, cub(P(-.005, .016, .004), P(.018, .012, .004), .04), cub(P(-.005, -.014, .004), P(.018, -.016, .004), .038))
        bas = sbir(.012, cub(P(-.012, .034, .012), P(.018, .064, .026), .0215, .021), cub(P(.018, .064, .026), P(.044, .064, .034), .021, .0185))
        el = sbir(.0075, avuc, *parmak)
        el = sbir(.014, el, bas)
        kol = sbir(.03, cub(kol_noktasi(s, .22), DIRSEK * k, .046, .042), cub(DIRSEK * k, BILEK * k, .042, .037))
        fs.append(sbir(.022, kol, el))
    def boya(p, n):
        c = np.tile(TEN, (len(p), 1))
        for s in (-1, 1):
            A, d, on, yan, k = el_noktalari(s)
            c = karis(c, PEMBE, gecis(.03, .075, (p - A * k) @ (d * k)) * .45 * (p[:, 0] * s > 0))
            c = karis(c, PEMBE, gecis(.045, .02, np.linalg.norm(p - (DIRSEK + V(.03, -.02, -.02)) * k, axis=1)) * .4)
        return c
    yont('kol', lambda p: np.minimum(fs[0](p), fs[1](p)), (-.46, .20, -.08), (.46, .54, .14), .0038, boya, ten)


# Önlük: bedenin üstüne oturan ince kabuk. (a, y): gövde çevresinde açı, yükseklik
def onluk_yap(kumas):
    R = .165
    govde2 = sbir(.05, govde_kalca, ell((0, .25, .012), (.172, .11, .152)))
    kabuk = lambda d, kal: (lambda p: np.abs(govde2(p) - d) - kal)
    aci = lambda p: np.arctan2(p[:, 0], p[:, 2]) * R
    def r2(x, y, cx, cy, w, h, r):
        qx, qy = np.abs(x - cx) - (w / 2 - r), np.abs(y - cy) - (h / 2 - r)
        return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
    on = lambda p: .0 - p[:, 2]
    gogus = lambda p: np.maximum(r2(p[:, 0], p[:, 1], 0, .44, .165 + .10 * gecis(.46, .37, p[:, 1]), .17, .022), on(p))
    etek = lambda p: r2(aci(p), p[:, 1], 0, .268, .47, .20, .055)
    ikisi = lambda p: np.minimum(gogus(p), etek(p))
    kivrim = lambda p: .0045 * np.sin(aci(p) * 34) * gecis(.30, .18, p[:, 1])
    ana = lambda p: skes(.006, lambda q: kabuk(.0125, .0048)(q) + 0, ikisi)(p)
    kenar = lambda p: skes(.004, kabuk(.0135, .0068), lambda q: np.abs(ikisi(q) + .009) - .0075)(p)
    bez = lambda p: sbir(.003, ana, kenar)(p + np.c_[np.zeros(len(p)), np.zeros(len(p)), -kivrim(p)])
    krem, krem2 = renk('#f8e6c0'), renk('#dfb984')

    def boya(p, n):
        c = karis(np.tile(krem, (len(p), 1)), krem2, gecis(.24, .15, p[:, 1]) * .6)
        c = karis(c, renk('#d8453c'), gecis(.0175, .0160, np.abs(ikisi(p))))
        for x, y, r in ((-.125, .205, .017), (-.10, .19, .009), (.12, .36, .010)):  # Reçel lekesi
            c = karis(c, renk('#c96a6a'), gecis(r, r * .75, np.hypot(aci(p) - x, p[:, 1] - y)) * .6)
        return c
    yont('onluk', bez, (-.25, .14, -.18), (.25, .55, .25), .003, boya, kumas)
    dikis_yap('dikis_onluk', ikisi, -.0085, (-.24, .24, .16, .54), 'onluk')

    # Cep ve içindekiler
    cep = lambda p: r2(aci(p), p[:, 1], 0, .245, .20, .105, .03)
    # Cebin ağzı torpiller sığsın diye öne bombeli
    def cep_d(p):
        return .0215 + .030 * gecis(.205, .30, p[:, 1]) * gecis(.098, .055, np.abs(aci(p) + .010))
    c_kabuk = lambda ek, kal: (lambda p: (np.abs(govde2(p) - cep_d(p) - ek) - kal) * .85)
    cep_f = sbir(.003, skes(.004, c_kabuk(0, .0042), cep), skes(.003, c_kabuk(.0015, .0062), lambda q: np.maximum(cep(q), .281 - q[:, 1])))
    def boya_c(p, n):
        return karis(np.tile(renk('#2f9e8f'), (len(p), 1)), renk('#1c7f80'), gecis(.2805, .2825, p[:, 1]))
    yont('cep', cep_f, (-.14, .17, .1), (.14, .32, .30), .0028, boya_c, kumas)
    dikis_yap('dikis_cep', lambda p: np.maximum(cep(p), -9), -.0095, (-.12, .12, .18, .277), 'cep')
    torpil = malzeme('torpil', .35, cila=.5)
    for i, (x, y, eg, h) in enumerate(((-.052, .303, .17, '#ef4a3c'), (-.010, .316, .03, '#ffc52e'), (.031, .302, -.15, '#4aa8e8'))):
        r = dondur(-.14, x * 1.3, eg)
        zz = np.linspace(.12, .3, 400)
        zz = zz[np.argmin(np.abs(govde2(np.c_[np.full(400, x), np.full(400, y - .02), zz]) - .0345))]
        c = V(x, y, zz)
        T = lambda f, c=c, r=r: (lambda p: f((p - c) @ r))
        govdeT = T(skes(.005, lambda q: np.hypot(q[:, 0], q[:, 2]) - .0155, lambda q: np.abs(q[:, 1] - .014) - .028))
        fitilT = T(yol([(0, .04, 0), (.002, .056, .002), (.012, .068, .004), (.022, .066, .008)], .0036, n=10))
        hepsi = lambda p, g=govdeT, f=fitilT: np.minimum(g(p), f(p))
        def boya_t(p, n, g=govdeT, f=fitilT, h=h, c=c, r=r):
            y = ((p - c) @ r)[:, 1]
            k = karis(np.tile(renk(h), (len(p), 1)), renk('#fff4dc'), np.maximum(gecis(.0062, .0048, np.abs(y - .031)), gecis(.0062, .0048, np.abs(y - .011))))
            return karis(k, renk('#8a6a4a'), gecis(.0, .001, g(p) - f(p)))
        yont(f'torpil_{i}', hepsi, c - .1, c + .1, .002, boya_t, torpil)

    # Askılar: omuzdan geçip sırtta çapraz iner; bel bağı arkada fiyonk
    deri = malzeme('aski', .7, kumas=.3)
    def aski_yolu(p, s):
        x, y, z = p.T
        on_x = s * (.066 + .012 * gecis(.48, .56, y))
        arka_x = s * (.078 - .135 * gecis(.55, .36, y))
        return np.abs(x - np.where(z > -.01, on_x, arka_x)) - .0145
    aski = lambda p: np.min([skes(.004, kabuk(.0135 if s > 0 else .0165, .0048), lambda q, s=s: aski_yolu(q, s), lambda q: np.maximum(.365 - q[:, 1], np.where(q[:, 2] > 0, .505 - q[:, 1], -1)))(p) for s in (-1, 1)], axis=0)
    kemer = skes(.004, kabuk(.0135, .0055), lambda p: np.abs(p[:, 1] - .362) - .0135, lambda p: p[:, 2] - .06)
    F = V(0, .362, -.172)
    fiy = [yol([F, F + V(k * .045, .03, -.02), F + V(k * .092, .018, -.012), F + V(k * .085, -.018, -.012), F + V(k * .04, -.012, -.014), F], [.010, .013, .014, .013, .010], n=20, yas=V(1, 1, .8)) for k in (-1, 1)]
    uc = [yol([F, F + V(k * .03, -.05, -.02), F + V(k * .052, -.115, -.022)], [.010, .013, .015], n=12, yas=V(1, 1, .6)) for k in (-1, 1)]
    dugum = ell(F + V(0, 0, -.008), (.02, .018, .016))
    bag = sbir(.004, aski, kemer, *fiy, *uc, dugum)
    dug = [ell((s * .066, .497, .124), (.0135, .0135, .007), dondur(-.35, 0, 0)) for s in (-1, 1)]
    yont('bag', bag, (-.24, .2, -.23), (.24, .62, .2), .004, lambda p, n: karis(np.tile(renk('#d8453c'), (len(p), 1)), renk('#a92c36'), gecis(.45, .25, p[:, 1]) * .5), deri)
    metal = malzeme('pirinc', .22, cila=.6)
    metal.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .75
    return dug


def dikis_yap(ad, alan, kac, sinir, yuzey, ara=.0165, boy=.0095, kalin=.0017):
    """Alanın kenar çizgisini bulur, üstüne eşit aralıklı iplik dikişleri dizer."""
    from skimage.measure import find_contours
    R, h = .165, .001
    a, y = np.arange(sinir[0], sinir[1], h), np.arange(sinir[2], sinir[3], h)
    Ag, Yg = np.meshgrid(a, y, indexing='ij')
    o = bpy.data.objects[yuzey]
    cizgi, uc = [], []
    # x ekseni yay uzunluğu gibi: açıyı koruyan ön yüz noktaları
    x, z = np.sin(Ag / R) * .2, np.cos(Ag / R) * .2
    d = alan(np.c_[x.ravel(), Yg.ravel(), z.ravel()]).reshape(Ag.shape)
    v, yz = [], []
    nd = 8
    t = np.linspace(-1, 1, 7)
    for c in find_contours(d, kac):
        c = np.c_[np.interp(c[:, 0], np.arange(len(a)), a), np.interp(c[:, 1], np.arange(len(y)), y)]
        u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
        if u[-1] < .05:
            continue
        ad_ = int(u[-1] / ara)
        for k in range(ad_):
            m = (k + .5) * u[-1] / ad_
            q = []
            for w in t:
                aa, yy = np.interp(m + w * boy / 2, u, c[:, 0]), np.interp(m + w * boy / 2, u, c[:, 1])
                yon = V(np.sin(aa / R), 0, np.cos(aa / R))
                bas = yon * .5 + V(0, yy, 0)
                ok, yer, nor, _ = o.ray_cast((bas[0], -bas[2], bas[1]), (-yon[0], yon[2], 0))
                if not ok:
                    break
                q.append((V(yer.x, yer.z, -yer.y), V(nor.x, nor.z, -nor.y)))
            if len(q) < len(t):
                continue
            P0, N0 = np.array([i[0] for i in q]), np.array([i[1] for i in q])
            if np.linalg.norm(np.diff(P0, axis=0), axis=1).max() > .01:
                continue
            T = np.gradient(P0, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
            B = np.cross(T, N0)
            ilk = len(v)
            for i, w in enumerate(t):
                g = kalin * np.sqrt(max(1 - abs(w) ** 4, .04))
                for j in range(nd):
                    f = j / nd * 2 * np.pi
                    v.append(P0[i] + N0[i] * (np.cos(f) * g + .0006) + B[i] * np.sin(f) * g * 1.25)
            yz += [[ilk + i * nd + j, ilk + i * nd + (j + 1) % nd, ilk + (i + 1) * nd + (j + 1) % nd, ilk + (i + 1) * nd + j] for i in range(len(t) - 1) for j in range(nd)]
            yz += [[ilk + j for j in range(nd)][::-1], [ilk + (len(t) - 1) * nd + j for j in range(nd)]]
    m = bpy.data.materials.get('iplik') or malzeme('iplik', .8, kadife=.3)
    ob = nesne(ad, v, yz, np.tile(renk('#fff4da'), (len(v), 1)), m)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()


def dugme_yap():
    """Önlük askılarını tutan pirinç düğmeler, yüzeye ışınla oturtulur."""
    m = bpy.data.materials['pirinc']
    o = bpy.data.objects['onluk']
    for s in (-1, 1):
        ok, yer, nor, _ = o.ray_cast((s * .063, -1, .498), (0, 1, 0))
        yer = V(yer.x, yer.z, -yer.y); nor = V(nor.x, nor.z, -nor.y)
        z = nor / np.linalg.norm(nor); x = np.cross(V(0, 1, 0), z); x /= np.linalg.norm(x); y = np.cross(z, x)
        r = np.stack([x, y, z], 1)
        f = lambda p: cikar(.003, skes(.004, lambda q: np.hypot(q[:, 0], q[:, 1]) - .016, lambda q: np.abs(q[:, 2]) - .005), lambda q: np.maximum(np.hypot(q[:, 0], q[:, 1]) - .0105, .002 - q[:, 2]))((p - yer - z * .005) @ r)
        yont(f'dugme_{"L" if s > 0 else "R"}', f, yer - .025, yer + .025, .0016, '#ffcf58', m)


# ---------------- ÇANTA, DEFTER VE KALEM
CANTA_YER, CANTA_DON, CANTA_BOY = V(.186, .262, .150), dondur(.03, .60, -.04), 1.13  # Sol kalçada, öne dönük
CANTA_ASKI = (V(-.092, .56), V(.172, .325))  # Askının önden görünen çizgisi (x, y)


def dikis_sira(ad, cizgiler, yuzey, m, ara=.0135, boy=.0080, kalin=.0014):
    """Çizgiler (x, y) boyunca, öne (+z) bakan yüzeye oturan iplik dikişleri."""
    v, yz, nd = [], [], 8
    t = np.linspace(-1, 1, 6)
    zz = np.linspace(.16, -.02, 720)
    for c in cizgiler:
        c = np.array(c, float)
        u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
        adet = int(u[-1] / ara)
        for k in range(adet):
            P = []
            for w in t:
                h = (k + .5) * u[-1] / adet + w * boy / 2
                x, y = np.interp(h, u, c[:, 0]), np.interp(h, u, c[:, 1])
                d = yuzey(np.c_[np.full(720, x), np.full(720, y), zz])
                if not (d < 0).any():
                    break
                P.append(V(x, y, zz[(d < 0).argmax()]))
            if len(P) < len(t):
                continue
            P = np.array(P)
            N = np.stack([yuzey(P + e) - yuzey(P - e) for e in np.eye(3) * .001], 1); N /= np.linalg.norm(N, axis=1)[:, None]
            T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
            B = np.cross(T, N); ilk = len(v)
            for a, w in enumerate(t):
                g = kalin * np.sqrt(max(1 - abs(w) ** 4, .04))
                for b in range(nd):
                    f = b / nd * 2 * np.pi
                    v.append(P[a] + N[a] * (np.cos(f) * g + .0005) + B[a] * np.sin(f) * g * 1.25)
            yz += [[ilk + a * nd + b, ilk + a * nd + (b + 1) % nd, ilk + (a + 1) * nd + (b + 1) % nd, ilk + (a + 1) * nd + b] for a in range(len(t) - 1) for b in range(nd)]
            yz += [[ilk + b for b in range(nd)][::-1], [ilk + (len(t) - 1) * nd + b for b in range(nd)]]
    o = nesne(ad, v, yz, np.tile(renk('#ffe9bd'), (len(v), 1)), m)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    return o


def tasi(parcalar, r, yer, boy=1.):
    for o in parcalar:
        me = o.data
        v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        q = (np.c_[v[:, 0], v[:, 2], -v[:, 1]] * boy) @ r.T + yer
        me.vertices.foreach_set('co', np.c_[q[:, 0], -q[:, 2], q[:, 1]].ravel()); me.update()


def defter_yap():
    """Veresiye defteri: ön gözden taşar, etiketi gözün ağzının üstünde kalır. Kendi ekseninde kurulur."""
    parca = []
    kapak = malzeme('kapak', .42, kumas=.12, cila=.25)
    kagit = malzeme('kagit', .85)
    w, h, t = .136, .186, .034
    kap = lambda p: np.min([kutu((0, 0, t / 2), (w, h, .008), .003)(p), kutu((0, 0, -t / 2), (w, h, .008), .003)(p), skes(.003, cub((-w / 2 + .003, -h, 0), (-w / 2 + .003, h, 0), t / 2 + .004, None, V(.45, 1, 1)), lambda q: np.abs(q[:, 1]) - h / 2)(p)], axis=0)
    parca.append(yont('defter_kapak', kap, (-.09, -.11, -.035), (.09, .11, .035), .0019, lambda p, n: karis(np.tile(renk('#b3283a'), (len(p), 1)), renk('#7c1c30'), gecis(-.050, -.057, p[:, 0])), kapak))
    say = lambda p: kutu((.003, 0, 0), (w - .013, h - .011, t - .006), .002)(p) + .0008 * np.sin(p[:, 2] * 1400) * (np.abs(p[:, 2]) < t / 2)
    parca.append(yont('defter_sayfa', say, (-.08, -.105, -.025), (.08, .105, .025), .0017, lambda p, n: karis(np.tile(renk('#fff3d6'), (len(p), 1)), renk('#e2c598'), .5 + .5 * np.sin(p[:, 2] * 1400)), kagit))
    parca.append(yont('defter_kose', skes(.0015, kutu((w / 2 - .009, h / 2 - .009, t / 2), (.026, .026, .0115), .003), lambda q: ((w / 2 - q[:, 0]) + (h / 2 - q[:, 1])) * .707 - .0175), (.035, .06, .005), (.085, .11, .035), .0014, '#ffcf58', bpy.data.materials['pirinc']))
    ey = .044
    parca.append(yont('defter_etiket', kutu((.004, ey, t / 2 + .005), (.112, .068, .003), .0014), (-.06, ey - .04, .01), (.07, ey + .04, .035), .0014, lambda p, n: karis(np.tile(renk('#fff6de'), (len(p), 1)), renk('#c98a3a'), np.abs(np.maximum(np.abs(p[:, 0] - .004) - .056, np.abs(p[:, 1] - ey) - .034) + .0048) < .0010), kagit))
    # Arasından taşan borç fişleri: hafif kıvrık, satırları yazılı
    for i, (x, y, z, eg, en) in enumerate(((-.030, .020, -.004, .10, .040), (.018, .014, .005, -.13, .036))):
        r = dondur(0, 0, eg)
        def fis(p, x=x, y=y, z=z, r=r, en=en):
            q = (p - V(x, h / 2 + y - .03, z)) @ r
            q = q - np.c_[np.zeros(len(q)), np.zeros(len(q)), 1.6 * np.maximum(q[:, 1], 0) ** 2 + .0015 * np.sin(q[:, 0] * 120)]
            return kutu((0, 0, 0), (en, .078, .0034), .0012)(q) * .8
        def boya_f(p, n, x=x, y=y, z=z, r=r, en=en):
            q = (p - V(x, h / 2 + y - .03, z)) @ r
            satir = (np.abs((q[:, 1] % .0085) - .00425) < .0011) & (np.abs(q[:, 0]) < en * .34) & (q[:, 1] < .033)
            return karis(np.tile(renk('#ffffff' if i else '#fff0b8'), (len(p), 1)), renk('#5b6b9a'), satir * .75)
        parca.append(yont(f'defter_fis{i}', fis, (x - .04, .05, -.02), (x + .04, .17, .03), .0014, boya_f, kagit))
    for yz, boy, y in (('VERESİYE', .0218, ey + .0035), ('DEFTERİ', .0180, ey - .0195)):
        cu = bpy.data.curves.new('yazi', 'FONT')
        cu.body, cu.size, cu.align_x, cu.extrude = yz, boy, 'CENTER', .0006
        cu.font = bpy.data.fonts.load(YAZI)
        o = bpy.data.objects.new('gecici', cu)
        bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(o)
        v = np.array([p.co for p in me.vertices]) + V(.004, y, t / 2 + .0068)
        parca.append(nesne(f'defter_yazi_{yz[:3]}', v, [list(p.vertices) for p in me.polygons], np.tile(renk('#6b2030'), (len(v), 1)), kapak, False))
    return parca


def canta_yap():
    """Çapraz askılı bakkal çantası. Ön gözünde veresiye defteri durur."""
    deri = malzeme('canta', .55, kumas=.10, cila=.12)
    iplik = bpy.data.materials.get('iplik') or malzeme('iplik', .8, kadife=.3)
    ACIK, KOYU, KENAR = renk('#b96b34'), renk('#8d4a26'), renk('#6e3520')
    def r2(p, cy, w, h, r):
        qx, qy = np.abs(p[:, 0]) - (w / 2 - r), np.abs(p[:, 1] - cy) - (h / 2 - r)
        return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
    W, H, D = .204, .160, .066
    sis = lambda p: .010 * np.cos(np.clip(p[:, 0] / W, -.5, .5) * np.pi) * np.cos(np.clip(p[:, 1] / H, -.5, .5) * np.pi)  # Dolu çanta şişkinliği
    ic = lambda p: skes(.016, lambda q: r2(q, 0, W, H, .042), lambda q: np.abs(q[:, 2]) - D / 2 - sis(q))(p)
    fitil = lambda z: (lambda p: np.hypot(r2(p, 0, W, H, .042), p[:, 2] - z) - .0052)
    f_g = sbir(.004, ic, fitil(D / 2 - .004), fitil(-D / 2 + .004))
    P = [yont('canta_govde', f_g, (-.12, -.10, -.06), (.12, .10, .06), .0026,
              lambda p, n: karis(karis(np.tile(ACIK, (len(p), 1)), KOYU, gecis(.02, -.085, p[:, 1]) * .55), KENAR, gecis(.002, -.0005, np.minimum(fitil(D / 2 - .004)(p), fitil(-D / 2 + .004)(p)))), deri)]
    # Kapak: üstten öne katlanır, iki yanda defterin arkasından görünür
    sinir = lambda q: .004 + .020 * (np.abs(q[:, 0]) / (W / 2)) ** 3 - q[:, 1]
    f_k = skes(.004, lambda p: np.abs(ic(p) - .0065) - .0042, sinir, lambda q: -.030 - q[:, 2])
    P.append(yont('canta_kapak', f_k, (-.125, -.02, -.06), (.125, .11, .07), .0024, lambda p, n: karis(np.tile(renk('#a35a2b'), (len(p), 1)), KENAR, gecis(-.0075, -.0055, sinir(p)) * (p[:, 2] > 0)), deri))
    xs = np.linspace(-.088, .088, 40)
    P.append(dikis_sira('canta_dikis_kapak', [np.c_[xs, .018 + .020 * (np.abs(xs) / (W / 2)) ** 3]], f_k, iplik))
    # Ön göz: ağzı açık, dolgun cep
    gw, gh, gy, g0, g1 = .176, .112, -.024, .026, .092
    dis = lambda p: skes(.018, lambda q: r2(q, gy, gw, gh, .034), lambda q: np.abs(q[:, 2] - (g0 + g1) / 2) - (g1 - g0) / 2 - .5 * sis(q))(p)
    oyuk = lambda p: np.max([r2(p, gy + .03, gw - .013, gh + .046, .03), p[:, 2] - (g1 - .0065), .030 - p[:, 2]], axis=0)
    agiz = gy + gh / 2 - .010
    bant = lambda p: skes(.003, lambda q: np.abs(dis(q) - .0012) - .0050, lambda q: np.abs(q[:, 1] - agiz + .009) - .0095, lambda q: .036 - q[:, 2])(p)
    f_c = sbir(.003, cikar(.004, dis, oyuk, lambda q: agiz - q[:, 1]), bant)
    P.append(yont('canta_goz', f_c, (-.10, -.095, .01), (.10, .045, .11), .0022, lambda p, n: karis(karis(np.tile(renk('#c97b3e'), (len(p), 1)), KOYU, gecis(-.02, -.085, p[:, 1]) * .5), KENAR, gecis(.0012, -.0004, bant(p))), deri))
    ci = [np.c_[np.linspace(-.080, .080, 30), np.full(30, agiz - .0245)]]
    a = np.linspace(0, np.pi / 2, 10); kx, ky, kr = gw / 2 - .010, gy - gh / 2 + .010, .026
    sag = np.r_[[[kx, agiz - .032]], np.c_[kx - kr + kr * np.cos(a), ky + kr - kr * np.sin(a)]]
    ci.append(np.r_[sag, sag[::-1] * V(-1, 1)])
    P.append(dikis_sira('canta_dikis_goz', ci, f_c, iplik))
    # Pirinç: göz düğmesi ve askı halkaları
    pirinc = bpy.data.materials['pirinc']
    z = np.linspace(.13, .05, 800); z = z[(f_c(np.c_[np.zeros(800), np.full(800, -.040), z]) < 0).argmax()]
    dug = lambda p: cikar(.002, skes(.003, lambda q: np.hypot(q[:, 0], q[:, 1] + .040) - .0125, lambda q: np.abs(q[:, 2] - z - .002) - .0045), lambda q: np.maximum(np.hypot(q[:, 0], q[:, 1] + .040) - .008, z + .0042 - q[:, 2]))(p)
    P.append(yont('canta_dugme', dug, (-.02, -.06, z - .01), (.02, -.02, z + .015), .0013, '#ffcf58', pirinc))
    hal = lambda p: np.min([simit((s * (W / 2 - .012), H / 2 + .012, -.012), .0135, .0036, dondur(np.pi / 2, 0, 0))(p) for s in (-1, 1)], axis=0)
    P.append(yont('canta_halka', hal, (-.13, .06, -.03), (.13, .12, .01), .0015, '#ffcf58', pirinc))
    D_ = defter_yap()
    tasi(D_, dondur(-.05, 0, -.10), V(.004, .056, .0585))
    tasi(P + D_, CANTA_DON, CANTA_YER, CANTA_BOY)
    # Askı: sağ omuzdan sol kalçaya, önlüğün üstünden dolanır
    govde2 = sbir(.05, govde_kalca, ell((0, .25, .012), (.172, .11, .152)))
    a, b = CANTA_ASKI
    d = (b - a) / np.linalg.norm(b - a); nn = V(-d[1], d[0])
    boyu = lambda p: (p[:, :2] - a) @ nn
    f_a = skes(.004, lambda p: np.abs(govde2(p) - .0262) - .0050, lambda p: np.abs(boyu(p)) - .0170)
    def boya_a(p, n):
        c = karis(np.tile(renk('#a35a2b'), (len(p), 1)), KENAR, gecis(.0125, .0140, np.abs(boyu(p))))
        u = (p[:, :2] - a) @ d
        return karis(c, renk('#ffe9bd'), (np.abs(np.abs(boyu(p)) - .0098) < .0013) * (np.abs((u % .0135) - .00675) < .0042))
    yont('canta_aski', f_a, (-.26, .20, -.22), (.26, .66, .24), .0026, boya_a, deri)


def kalem_yap():
    m = malzeme('kalem', .35, cila=.5)
    a = V(-.345, .945, .10)
    r = dondur(1.28, .22, .1)
    T = lambda f: (lambda p: f((p - a) @ r))
    alti = lambda q, R: np.max([np.abs(q[:, 0] * np.cos(i * np.pi / 3) + q[:, 2] * np.sin(i * np.pi / 3)) for i in range(3)], axis=0) - R
    f = T(lambda q: np.max([alti(q, .0145), np.abs(q[:, 1]) - .125, (np.hypot(q[:, 0], q[:, 2]) - (.125 - q[:, 1]) * .33)], axis=0) - .001)
    def boya(p, n):
        y = ((p - a) @ r)[:, 1]
        c = np.tile(renk('#ff9a2e'), (len(p), 1))
        c[y > .080] = renk('#f2cf9c'); c[y > .110] = renk('#2b2140'); c[y < -.088] = renk('#cfd3da'); c[y < -.104] = renk('#ff8f9a')
        return c
    yont('kalem', f, a - .15, a + .15, .0026, boya, m)


# ---------------- Sahne ve ışık
def studyo(en=900, boy=1100, ornek=48, zemin='#bfe3f0'):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = ornek
    s.cycles.use_denoising = True
    s.render.resolution_x, s.render.resolution_y = en, boy
    s.world = s.world or bpy.data.worlds.new('dunya')
    s.world.use_nodes = True
    n, l = s.world.node_tree.nodes, s.world.node_tree.links
    n.clear()
    o, b1, b2, mx, yol_, = (n.new(t) for t in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeBackground', 'ShaderNodeMixShader', 'ShaderNodeLightPath'))
    b1.inputs[0].default_value = (*renk('#dfeaff'), 1); b1.inputs[1].default_value = .55
    b2.inputs[0].default_value = (*renk(zemin), 1); b2.inputs[1].default_value = 1
    l.new(yol_.outputs['Is Camera Ray'], mx.inputs[0]); l.new(b1.outputs[0], mx.inputs[1]); l.new(b2.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
    def isik(ad, yer, guc, boyut, r):
        d = bpy.data.lights.new(ad, 'AREA'); d.energy, d.size, d.color = guc, boyut, tuple(renk(r))
        q = bpy.data.objects.new(ad, d); s.collection.objects.link(q); q.location = yer
        from mathutils import Vector
        q.rotation_euler = (Vector((0, 0, .7)) - q.location).to_track_quat('-Z', 'Y').to_euler()
    isik('ana', (-1.7, -2.4, 2.9), 70, 1.5, '#fff0d8')
    isik('dolgu', (2.6, -1.8, 1.2), 17, 2.5, '#ffe9dc')
    isik('kontur', (1.6, 2.4, 2.4), 75, 1.0, '#ffe2b0')
    isik('kontur2', (-2.2, 1.9, 1.6), 32, 1.0, '#ffd0c0')
    d = bpy.data.cameras.new('kamera'); k = bpy.data.objects.new('kamera', d); s.collection.objects.link(k); s.camera = k
    d.lens = 70
    s.view_settings.view_transform = 'Standard'


def cek(dosya, aci=0, yuk=.12, uzak=4.2, bak=(0, 0, .68)):
    from mathutils import Vector
    s = bpy.context.scene
    a = np.radians(aci); k = s.camera; b = Vector(bak)
    k.location = b + Vector((np.sin(a) * np.cos(yuk), -np.cos(a) * np.cos(yuk), np.sin(yuk))) * uzak
    k.rotation_euler = (b - k.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = dosya
    bpy.ops.render.render(write_still=True)


def gizle():
    """Resimde yalnızca o anki yüz görünsün: c çeşidi sağ gözünü kırpar."""
    for o in bpy.data.objects:
        kirp = CESIT == 'c' and o.name.endswith('_R')
        if o.name.startswith('kirpik'):
            o.hide_render = not kirp
        elif o.name.startswith('goz') and not o.name.startswith('gozluk'):
            o.hide_render = kirp


def zemin_yap():
    m = malzeme('cim', .9)
    f = lambda p: skes(.03, lambda q: np.hypot(q[:, 0], q[:, 2]) - .55, lambda q: np.abs(q[:, 1] + .13) - .13)(p)
    yont('kursu', f, (-.6, -.3, -.6), (.6, .03, .6), .012, lambda p, n: karis(np.tile(renk('#7fce55'), (len(p), 1)), renk('#9a623f'), gecis(-.05, -.058, p[:, 1] + .008 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 17))), m)


YAZI = os.environ.get('YAZI', '')


def govde_yont():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ten = malzeme('ten', .48, .22)
    beden_yap(ten); dugme_yap(); canta_yap()


def bas_yont():
    ten = bpy.data.materials['ten']
    kafa_yap(ten); goz_yap(); gozluk_yap(); sac_yap(); kalem_yap()
    if CESIT == 'd':
        sapka_yap()
    if CESIT == 'b':
        burun_bandi(ten)


if __name__ == '__main__':  # python leblebi.py <klasör> govde  |  CESIT=a python leblebi.py <klasör> bas
    import time
    klasor, t = sys.argv[1], time.time()
    if sys.argv[2] == 'govde':
        govde_yont(); dosya = '/govde.blend'
    else:
        bpy.ops.wm.open_mainfile(filepath=klasor + '/govde.blend')
        bas_yont(); dosya = f'/yuksek_{CESIT}.blend'
    print('yontma', round(time.time() - t), 'sn', sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH'), 'kose')
    bpy.ops.wm.save_as_mainfile(filepath=klasor + dosya)
