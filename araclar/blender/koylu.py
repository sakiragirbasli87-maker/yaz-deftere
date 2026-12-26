"""Hikâyenin büyükleri: Nuri Dede, Değirmenci, Balıkçı, Kazım Usta. Kuruş ile aynı yontma dili.
python koylu.py <klasör> <ad>   →  <klasör>/koylu_<ad>.blend   (duruşlar POZ içinde)"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from yontma import *
from leblebi import malzeme, ayna, kure, studyo, cek

TEN, TEN_KOYU, PEMBE = renk('#f7bd94'), renk('#dd8b66'), renk('#f58672')
bir = lambda v: np.asarray(v, float) / np.linalg.norm(v)

# kol: (sol, sağ) için (dirsek, bilek). x: karakterin kendi sağı eksi. bas: başın dönüşü (öne, yana, yatık)
KIM = {
    'dede': dict(gomlek='#fbeed2', pantolon='#6a5a78', ayak='#8a5236', sac='#f4f1ee', kas='#ece7e4', gobek=.018, burun=1.12,
                 kol=[((-.30, .60, .02), (-.23, .44, .15)), ((.30, .60, .02), (.23, .44, .15))], bas=(.10, 0, .05), goz='yumuk', agiz='duz'),
    'degirmenci': dict(gomlek='#6fa8d8', pantolon='#7a5a44', ayak='#5a3a2c', sac='#8a4a26', kas='#7a3f20', gobek=.075, burun=1.2,
                       kol=[((-.36, .66, .04), (-.44, .90, .10)), ((.35, .60, .03), (.27, .48, .20))], bas=(-.02, 0, -.08), goz='acik', agiz='gulen'),
    'balikci': dict(gomlek='#f8c431', pantolon='#3f5f8a', ayak='#e8a92c', sac='#a7a3ab', kas='#8f8a94', gobek=.0, burun=1.05,
                    kol=[((-.31, .62, .0), (-.27, .47, .17)), ((.33, .68, .03), (.22, .98, .10))], bas=(0, 0, .10), goz='acik', agiz='gulen'),
    'madenci': dict(gomlek='#86b85c', pantolon='#4a5f8a', ayak='#4a3a3a', sac='#c0642c', kas='#a8522a', gobek=.03, burun=1.0,
                    kol=[((-.33, .62, .04), (-.24, .50, .20)), ((.36, .68, .02), (.42, .92, .10))], bas=(0, 0, -.06), goz='yumuk', agiz='gulen'),
    'kazim': dict(gomlek='#fffaf0', pantolon='#5f5a7a', ayak='#3a2a3a', sac='#4a2c2a', kas='#4a2c2a', gobek=.06, burun=1.15,
                  kol=[((-.34, .62, .06), (-.30, .66, .28)), ((.34, .60, .02), (.27, .46, .16))], bas=(.02, 0, -.05), goz='yumuk', agiz='gulen'),
    'bekci': dict(gomlek='#33477f', pantolon='#2c3560', ayak='#3a2a34', sac='#8d8a98', kas='#7a7684', gobek=.045, burun=1.22,
                  kol=[((-.31, .62, .02), (-.24, .49, .17)), ((.34, .66, .04), (.30, .72, .26))], bas=(.06, 0, .16), goz='uykulu', agiz='duz'),
    'fethi': dict(gomlek='#22a596', pantolon='#6a2f52', ayak='#33203e', sac='#6b3a26', kas='#5a2f20', gobek=.05, burun=1.1,
                  kol=[((-.31, .60, .04), (-.13, .53, .21)), ((.31, .60, .04), (.13, .53, .21))], bas=(.09, 0, -.05), goz='acik', agiz='duz'),
}


def kisi(ad, ek=None):
    K = {**KIM[ad], **(ek or {})}
    ten = bpy.data.materials.get('ten2') or malzeme('ten2', .5, .2)
    kumas = malzeme('kumas_' + ad, .82, kumas=.35, kadife=.25)
    B = K['gobek']
    parcalar, kafalar = [], []
    P = lambda o: (parcalar.append(o), o)[1]
    H = lambda o: (kafalar.append(o), o)[1]
    omuz = lambda s: V(s * .165, .80, -.01)
    kol = {s: tuple(V(*n) for n in K['kol'][0 if s < 0 else 1]) for s in (-1, 1)}

    # ---- Gövde ve kollar
    g = sbir(.09, cub((0, .48, 0), (0, .80, -.012), .172, .145, V(1, 1, .88)), ell((0, .555, .012 + B * .7), (.178 + B, .17 + B * .6, .155 + B)), *ayna(lambda s: ell(omuz(s) * V(.92, 1, 1), (.09, .078, .085))))
    def kollu(s):
        o, (d, b) = omuz(s), kol[s]
        return sbir(.03, cub(o, d, .074, .066), cub(d, d + (b - d) * (.35 if K.get('sivali', ad in ('degirmenci',)) else .82), .066, .064))
    ucu = lambda s: kol[s][0] + (kol[s][1] - kol[s][0]) * (.35 if ad == 'degirmenci' else .82)
    yon = lambda s: bir(kol[s][1] - kol[s][0])
    def halka(c, d, R, r):
        def f(p):
            q = p - c; h = q @ d
            return np.hypot(np.linalg.norm(q - h[:, None] * d, axis=1) - R, np.maximum(np.abs(h) - .010, 0)) - r
        return f
    uzun = ad in ('balikci', 'bekci', 'fethi')
    alt_y = .30 if uzun else .395
    kir = lambda p: .0036 * np.sin(46 * (p[:, 1] + .5 * np.abs(p[:, 0])) + 3 * np.sin(8 * p[:, 0])) * gecis(.10, .17, np.abs(p[:, 0])) + .003 * np.sin(60 * p[:, 1] + 11 * np.abs(p[:, 0])) * gecis(.52, .42, p[:, 1])
    kesik_kol = lambda s: skes(.008, kollu(s), lambda q: (q - ucu(s)) @ yon(s))
    beden = sbir(.045, g, ell((0, .43, .0 + B * .5), (.185 + B * .85, .14, .16 + B * .8)))
    if uzun:  # Uzun muşamba, palto, kaftan
        beden = sbir(.06, beden, cub((0, .28, .0), (0, .5, 0), .235, .18, V(1, 1, .9)))
    govde = sbir(.045, skes(.01, beden, lambda q: alt_y - q[:, 1]), *ayna(kesik_kol))
    mans = {s: halka(ucu(s), yon(s), .064, .0135) for s in (-1, 1)}
    yaka = simit((0, .872, -.006), .098, .0165, dondur(.16), (1, 1, .95))
    ustF = sbir(.004, lambda p: govde(p) + kir(p) * .9, yaka, *mans.values())
    c0 = renk(K['gomlek'])
    def boya(p, n):
        c = karis(np.tile(c0, (len(p), 1)), c0 * V(.72, .66, .74), gecis(.62, .36, p[:, 1]) * .55)
        if ad == 'degirmenci':  # Un lekeleri
            c = karis(c, renk('#ffffff'), gecis(.25, .8, np.sin(p[:, 0] * 23 + 2 + np.sin(p[:, 1] * 51)) * np.sin(p[:, 1] * 19 + np.sin(p[:, 2] * 43)) * np.sin(p[:, 2] * 21 + 1) * 2) * .16)
        if ad == 'kazim':
            c = karis(c, renk('#d8453c'), gecis(.004, -.001, np.minimum(mans[-1](p), mans[1](p))))
        if ad == 'balikci':
            c = karis(c, renk('#d99a1c'), gecis(.004, -.001, np.minimum(np.minimum(mans[-1](p), mans[1](p)), yaka(p))))
        if ad == 'bekci':
            c = karis(c, renk('#e0a83a'), gecis(.004, -.001, np.minimum(np.minimum(mans[-1](p), mans[1](p)), yaka(p))) * .9)
        if ad == 'fethi':
            c = karis(c, renk('#ffc83a'), np.maximum(gecis(.004, -.001, np.minimum(mans[-1](p), mans[1](p))), gecis(.35, .343, p[:, 1])))
        return c
    tum = np.array([omuz(-1), omuz(1), *kol[-1], *kol[1], (-.30, alt_y, -.26), (.30, .92, .30)])
    P(yont('ust', ustF, tum.min(0) - .09, tum.max(0) + .09, .0062, boya, kumas))

    # ---- Pantolon ve ayakkabı
    pf = sbir(.05, ell((0, .40, B * .4), (.178 + B * .8, .10, .152 + B * .7)), *ayna(lambda s: cub((s * .095, .38, 0), (s * .108, .10, 0), .096, .082)))
    pb = renk(K['pantolon'])
    P(yont('pantolon', lambda p: sbir(.005, skes(.008, pf, lambda q: .072 - q[:, 1]), *ayna(lambda s: simit((s * .108, .082, 0), .078, .0115)))(p) + .0035 * np.sin(44 * p[:, 1] + 16 * np.abs(p[:, 0])) * gecis(.2, .11, p[:, 1]), (-.32, .05, -.27), (.32, .52, .31), .0062, lambda p, n: karis(np.tile(pb, (len(p), 1)), pb * .65, gecis(.35, .1, p[:, 1]) * .5), kumas))
    ay = lambda s: (lambda p: (lambda q: np.minimum(skes(.012, sbir(.03, ell((0, .055, .055), (.072, .052, .105)), ell((0, .07, -.03), (.062, .062, .065)), *([cub((0, .06, -.02), (0, .16, -.015), .075, .082)] if ad == 'balikci' else [])), lambda k: .02 - k[:, 1])(q), skes(.006, cub((0, 0, -.035), (0, 0, .075), .062, .074, V(1, 1e3, 1)), lambda k: np.abs(k[:, 1] - .014) - .014)(q)))((p - V(s * .115, 0, 0)) @ dondur(0, s * .2)))
    ab = renk(K['ayak'])
    P(yont('ayakkabi', lambda p: np.minimum(ay(-1)(p), ay(1)(p)), (-.27, -.004, -.12), (.27, .20 if ad == 'balikci' else .15, .20), .0052, lambda p, n: karis(np.tile(ab, (len(p), 1)), ab * .45, gecis(.032, .026, p[:, 1])), malzeme('deri_' + ad, .42, cila=.3)))

    # ---- Ön kol ve el
    for s in (-1, 1):
        d, b = kol[s]; u = yon(s)
        yan = bir(np.cross(u, V(0, 1, 0) if abs(u[1]) < .85 else V(0, 0, 1))); ust_ = np.cross(yan, u)
        c = b + u * .05
        kivr = K.get('kavra', {}).get(s, .35)
        par = []
        for i, k in enumerate((-.036, -.012, .012, .036)):
            a1 = c + yan * k + u * .035; a2 = a1 + u * .042 * (1 - kivr * .5) - ust_ * .03 * kivr; a3 = a2 + u * .032 * (1 - kivr * 1.6) - ust_ * .034 * kivr
            par += [cub(a1, a2, .0155, .0145), cub(a2, a3, .0145, .0125)]
        ic = -s if abs(u[1]) < .85 else -s
        bp = c + yan * ic * .045 * (1 if yan[0] * ic * -s > 0 else -1) - u * .008
        par.append(cub(bp, bp + u * .045 + (bp - c) * .55, .0175, .0145))
        el = sbir(.014, sbir(.03, cub(d, b, .056, .043), ell(c, (.047, .047, .047))), *par)
        q = np.array([d, b, c + u * .15, *([bp + u * .06])])
        P(yont(f'el_{s}', skes(.004, el, lambda p, s=s, u=u: -((p - ucu(s)) @ u) - .02), q.min(0) - .085, q.max(0) + .085, .0046, lambda p, n: karis(np.tile(TEN, (len(p), 1)), PEMBE, gecis(.05, .11, (p - b) @ u) * .45), ten))

    # ---- Baş
    bz = K['burun']
    bas = sbir(.09, ell((0, 1.235, -.012), (.252, .235, .24)), ell((0, 1.10, .025), (.232, .145, .20)), *ayna(lambda s: ell((s * .128, 1.095, .105), (.105, .088, .098))), ell((0, .995, .10), (.085, .058, .075)))
    bas = sbir(.05, bas, cub((0, .84, -.015), (0, .99, -.01), .083, .09))
    bas = sbir(.02, bas, *ayna(lambda s: ell((s * .275, 1.145, -.012), (.032, .078, .064), dondur(0, s * .5, -s * .14))))
    bas = cikar(.02, bas, *ayna(lambda s: ell((s * .303, 1.15, .012), (.022, .05, .04), dondur(0, s * .5, -s * .14))))
    bas = cikar(.05, bas, *ayna(lambda s: ell((s * .098, 1.185, .30), (.06, .07, .045))))
    burun = sbir(.02, ell((0, 1.135, .262), (.052 * bz, .046 * bz, .056 * bz)), *ayna(lambda s: ell((s * .038, 1.122, .245), (.026, .023, .03))), cub((0, 1.20, .222), (0, 1.14, .25), .02, .03))
    duz_yuz = bas
    bas = sbir(.02, bas, burun)
    ag = ell((0, 1.022, .245), (.058, .030, .06)) if K['agiz'] == 'gulen' else ell((0, 1.030, .25), (.034, .008, .05))
    bas = cikar(.008, bas, ag)
    zler = np.linspace(.34, .05, 300)
    def yz(x, y, f=duz_yuz):
        d = f(np.c_[np.full(300, x), np.full(300, y), zler]); return float(zler[np.argmax(d < 0)])
    def boya_k(p, n):
        c = karis(np.tile(TEN, (len(p), 1)), TEN_KOYU, gecis(1.04, .92, p[:, 1]) * .5)
        for s in (-1, 1):
            c = karis(c, PEMBE, gecis(.08, .0, np.linalg.norm((p - V(s * .155, 1.09, .18)) / V(1, .8, 1), axis=1)) * .75)
            c = karis(c, PEMBE, gecis(.07, .02, np.linalg.norm(p - V(s * .285, 1.14, 0), axis=1)) * .5)
            # Göz kenarı ve alın çizgileri
            for k in (-1, 0, 1):
                a = V(s * .168, 1.18 + k * .012, 0); b_ = V(s * (.196 - abs(k) * .004), 1.182 + k * .024, 0)
                q = p[:, :2] - a[:2]; dd = (b_ - a)[:2]; h = np.clip(q @ dd / (dd @ dd), 0, 1)
                c = karis(c, TEN_KOYU, gecis(.0042, .001, np.linalg.norm(q - h[:, None] * dd, axis=1)) * (p[:, 2] > .05) * .75)
        c = karis(c, PEMBE, gecis(.075, .02, np.linalg.norm(p - V(0, 1.13, .30), axis=1)) * .7)
        c = karis(c, renk('#6e1426'), gecis(.004, -.003, ag(p) - .002) * (p[:, 2] > .13))
        return c
    H(yont('kafa', bas, (-.34, .84, -.28), (.34, 1.50, .35), .0050, boya_k, ten))
    if K['agiz'] == 'gulen':
        kabuk = lambda p: np.maximum(duz_yuz(p) + .008, -duz_yuz(p) - .03)
        H(yont('disler', skes(.008, kabuk, ell((0, 1.022, .245), (.054, .027, .06)), lambda q: 1.028 - q[:, 1]), (-.08, .98, .12), (.08, 1.07, .30), .0030, '#fffbef', bpy.data.materials.get('dis2') or malzeme('dis2', .22, .15, cila=.5)))
    parlak = malzeme('goz2', .05, cila=1); isik = malzeme('goz2_isik', .2)
    e = isik.node_tree.nodes['Principled BSDF']; e.inputs['Emission Strength'].default_value = .9; e.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    for s in (-1, 1):
        x, y = s * .092, 1.185
        if K['goz'] == 'uykulu':  # Aşağı kıvrık: uyuyor
            H(yont(f'goz{s}', yol([(x + dx, y + dy, yz(x + dx, y + dy) + .004) for dx, dy in ((-.040, .008), (-.02, -.008), (0, -.013), (.02, -.008), (.040, .008))], [.0045, .0075, .0085, .0075, .0045], n=16), (x - .06, y - .05, .1), (x + .06, y + .04, .31), .0026, '#3a1c1c', parlak))
        elif K['goz'] == 'yumuk':
            H(yont(f'goz{s}', yol([(x + dx, y + dy, yz(x + dx, y + dy) + .004) for dx, dy in ((-.037, -.010), (-.02, .009), (0, .016), (.02, .009), (.037, -.010))], [.0045, .0075, .0085, .0075, .0045], n=16), (x - .06, y - .04, .1), (x + .06, y + .05, .31), .0026, '#3a1c1c', parlak))
        else:
            r = dondur(-.06, s * .34, 0); c = V(x, y, yz(x, y) - .007)
            H(kure(f'goz{s}', c, (.033, .048, .021), r, '#24141c', parlak))
            H(kure(f'gozI{s}', c + r @ V(-.010, .019, .0165), (.012, .0145, .005), r, '#ffffff', isik, 18))
            H(kure(f'gozJ{s}', c + r @ V(.011, -.019, .016), (.0055, .0065, .0035), r, '#ffffff', isik, 12))
    # Kaş, bıyık, saç: tel tel tutamlar
    kil = malzeme('kil_' + ad, .5, kadife=.35, cila=.15)
    def tel(adi, liste, merkez, hx):
        v0, y0, c0_ = [], [], []; n = 0
        a, k = renk(hx) , renk(hx) * V(.62, .56, .58)
        for nk, en, ka in liste:
            v, y, rt = tutam(nk, merkez, en, ka, 16, 12, 2)
            v0.append(v); y0 += [[i + n for i in f] for f in y]; n += len(v)
            c0_.append(karis(np.tile(k, (len(v), 1)), a, np.clip(rt[:, 1] * .9 + rt[:, 0] * .25, 0, 1)))
        return H(nesne(adi, np.concatenate(v0), y0, np.concatenate(c0_), kil))
    M = V(0, 1.17, -.05)
    rs = np.random.RandomState(7)
    for s in (-1, 1):
        kl = []
        for i in range(6):
            x = .045 + i * .021; y = 1.258 + .018 * np.sin(i * .62)
            kl.append(([V(s * x, y, yz(s * x, y) + .004), V(s * (x + .022), y + .016, yz(s * (x + .022), y + .016) + .016), V(s * (x + .047), y + .010 - i * .003, yz(s * (x + .045), y) + .013)], .016, .012))
        tel(f'kas{s}', kl, M, K['kas'])
    if ad not in ('balikci', 'madenci'):
        bl = []
        boy = 1.12 if ad == 'dede' else 1.25
        for s in (-1, 1):
            for i, (ac, u) in enumerate(((-.95, .062), (-.62, .078), (-.32, .098), (-.06, .118), (.16, .132))):
                b0 = V(s * (.006 + i * .006), 1.082 + i * .002, 0); u *= boy
                n1 = b0 + V(s * np.cos(ac) * u * .5, np.sin(ac) * u * .5 + .006, 0); n2 = b0 + V(s * np.cos(ac) * u, np.sin(ac) * u * .8 + (.022 if ad != 'dede' else -.012) * (i > 1), 0)
                bl.append(([V(b0[0], b0[1], yz(b0[0], b0[1]) + .016), V(n1[0], n1[1], yz(n1[0], n1[1]) + .034), V(n2[0], n2[1], yz(n2[0], n2[1]) + .014)], .027, .021))
        tel('biyik', bl, M, K['sac'])
    else:  # Kıvırcık balıkçı sakalı
        sl = []
        for sira, (yy, r) in enumerate(((1.075, .0), (1.03, .5), (.985, .0), (.955, .5))):
            for i in range(17):
                a = (i + r - 8) / 8 * 1.72
                x = np.sin(a) * (.225 - sira * .018); z = np.cos(a) * (.21 - sira * .008) + .015
                if abs(x) < .07 and sira < 2 and yy > 1.0: continue
                k = V(x, yy + .045 * abs(np.sin(a)) ** 3, z)
                dis = bir(k - V(0, 1.06, -.02))
                sl.append(([k - dis * .02, k + dis * .022 + V(0, -.028, 0), k + dis * .018 + V(rs.uniform(-.015, .015), -.082, 0)], .033, .02))
        for s in (-1, 1):
            for ac, u in ((-.7, .06), (-.35, .08), (-.05, .095)):
                b0 = V(s * .008, 1.08, 0); n1 = b0 + V(s * np.cos(ac) * u * .5, np.sin(ac) * u * .5 + .005, 0); n2 = b0 + V(s * np.cos(ac) * u, np.sin(ac) * u, 0)
                sl.append(([V(*b0[:2], yz(*b0[:2]) + .014), V(*n1[:2], yz(*n1[:2]) + .030), V(*n2[:2], yz(*n2[:2]) + .016)], .024, .018))
        tel('sakal', sl, V(0, 1.12, -.02), K['sac'])
    # Yanlarda ve ensede saç
    sl = []
    for sira, y in enumerate((1.325, 1.27, 1.21, 1.14)):
        for i in range(15):
            a = np.pi + (i + sira % 2 * .5 - 7) / 7 * (1.78 if sira < 3 else 1.58)
            y_ = np.sqrt(max(0, 1 - ((y - 1.235) / .235) ** 2)) if y > 1.235 else 1
            x, z = np.sin(a) * .250 * y_, np.cos(a) * .240 * y_ - .012
            k = V(x, y, z); dis = bir(V(x, 0, z))
            sl.append(([k - dis * .012, k + dis * .018 + V(0, -.025, 0), k + dis * .012 + V(0, -.085, 0)], .036, .018))
    tel('sac', sl, V(0, 1.2, -.02), K['sac'])

    # ---- Kişiye özel parçalar
    ozel(ad, K, P, H, dict(g=g, govde=beden, ten=ten, kumas=kumas, yz=yz, kol=kol, yon=yon, ucu=ucu))

    kok = bpy.data.objects.new(ad, None); bas_kok = bpy.data.objects.new(ad + '_bas', None)
    for o in (kok, bas_kok):
        bpy.context.scene.collection.objects.link(o)
    bas_kok.location = (0, .01, .93)
    for o in kafalar:
        o.data.transform(__import__('mathutils').Matrix.Translation((0, -.01, -.93))); o.parent = bas_kok
    x, y, z = K['bas']
    bas_kok.rotation_mode = 'ZXY'; bas_kok.rotation_euler = (x, z, y)
    bas_kok.parent = kok
    for o in parcalar:
        o.parent = kok
    for o in kafalar + parcalar:
        o.name = f'{ad}.{o.name}'
    return kok


def ozel(ad, K, P, H, D):
    g, kumas = D['govde'], D['kumas']
    kabuk = lambda d, kal: (lambda p: np.abs(g(p) - d) - kal)
    pirinc = bpy.data.materials.get('pirinc2') or malzeme('pirinc2', .25, cila=.6)
    pirinc.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .7
    def dugmeler(yler, x=0, hx='#ffcf58', r=.014, ek=.02):
        for i, y in enumerate(yler):
            zz = np.linspace(.4, .05, 300); d = g(np.c_[np.full(300, x), np.full(300, y), zz])
            c = V(x, y, zz[np.argmax(d < ek * .75)])
            P(yont(f'dugme{i}', ell(c, (r, r, .007)), c - .025, c + .025, .0022, hx, pirinc))
    if ad == 'dede':
        yun = malzeme('yun', .95, kumas=.8, kadife=.5)
        acik = lambda p: .018 + .115 * gecis(.60, .86, p[:, 1])
        bolge = lambda p: np.maximum.reduce([np.where(p[:, 2] > 0, acik(p) - np.abs(p[:, 0]), -1), .385 - p[:, 1], p[:, 1] - .90, np.linalg.norm((p - V(0, .80, 0)) * V(0, 1, 1), axis=1) * 0 + np.abs(p[:, 0]) - .168 - B_(p) * 1])
        B_ = lambda p: gecis(.76, .60, p[:, 1]) * .12
        f = skes(.006, kabuk(.012, .0085), bolge)
        kn = lambda p: f(p) - .0016 * np.sin(p[:, 1] * 300) - .0012 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 60)
        def boya(p, n):
            a = np.arctan2(p[:, 0], p[:, 2]) * .2; u, v = a / .072, (p[:, 1] - .39) / .11
            m = np.abs((u % 1) - .5) + np.abs((v % 1) - .5)
            c = karis(np.tile(renk('#8f2f45'), (len(p), 1)), renk('#c9563f'), gecis(.30, .26, m))
            c = karis(c, renk('#f4d9a0'), gecis(.035, .015, np.abs(m - .5)) * .85)
            return karis(c, renk('#5f1f38'), gecis(.016, .010, np.abs(bolge(p) + .008)))
        P(yont('yelek', kn, (-.30, .36, -.24), (.30, .93, .26), .0052, boya, yun))
        dugmeler((.44, .52, .60), x=.030, hx='#e8c890', ek=.03)
        # Kasket
        sp = malzeme('kasket', .92, kumas=.7, kadife=.4)
        r = dondur(-.10, 0, .05)
        ust = ell((0, 1.395, -.015), (.272, .085, .275), r); siper = skes(.012, ell((0, 1.352, .20), (.175, .022, .15), dondur(.18)), lambda q: .13 - q[:, 2])
        band = skes(.01, ell((0, 1.31, -.012), (.262, .16, .256)), lambda q: np.abs(q[:, 1] - 1.345) - .03)
        kare = lambda p: (np.abs(((p[:, 0] + .02) / .05) % 1 - .5) < .055) | (np.abs((p[:, 2] / .05) % 1 - .5) < .055)
        H(yont('kasket', sbir(.02, sbir(.03, ust, band), siper, ell((0, 1.478, -.01), (.018, .010, .018))), (-.30, 1.28, -.31), (.30, 1.52, .37), .0050, lambda p, n: karis(np.tile(renk('#8d8378'), (len(p), 1)), renk('#5e564f'), kare(p) * .75), sp))
        # Burnunun ucunda yakın gözlüğü
        gm = malzeme('altin', .25, cila=.5); gm.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .9
        c = [V(s * .080, 1.142, D['yz'](s * .080, 1.142) + .040) for s in (-1, 1)]
        cam = [simit(k, .047, .0058, dondur(np.pi / 2 - .12, 0, 0), (1, 1, .8)) for k in c]
        sap = [yol([c[i] + V(s * .046, .008, 0), V(s * .215, 1.165, .15), V(s * .262, 1.19, .02)], .004, n=14) for i, s in enumerate((-1, 1))]
        H(yont('gozluk', sbir(.003, *cam, *sap, yol([c[0] + V(.044, .012, 0), V(0, 1.178, .335), c[1] + V(-.044, .012, 0)], .0045, n=8)), (-.29, 1.06, .0), (.29, 1.22, .36), .0030, '#e8b04a', gm))
    if ad in ('degirmenci', 'kazim'):
        acix = lambda p: np.arctan2(p[:, 0], p[:, 2] + .05) * .24
        r2 = lambda x, y, cy, w, h, r: (lambda qx, qy: np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)(np.abs(x) - (w / 2 - r), np.abs(y - cy) - (h / 2 - r))
        ust_y = .74 if ad == 'degirmenci' else .56
        bol = lambda p: np.maximum(np.minimum(r2(acix(p), p[:, 1], .40, .52, .32, .05), r2(p[:, 0], p[:, 1], (ust_y + .4) / 2, .23, ust_y - .4, .03)), .02 - p[:, 2])
        pant = sbir(.06, g, cub((0, .22, .02), (0, .44, .03 + K['gobek'] * .5), .165, .20))
        kf = lambda p: skes(.006, lambda q: np.abs(pant(q) - .017) - .0065, bol)(p + np.c_[np.zeros((len(p), 2)), -.006 * np.sin(acix(p) * 40) * gecis(.45, .28, p[:, 1])])
        a, b = ('#fff6e4', '#e6cda8') if ad == 'degirmenci' else ('#d8453c', '#a92c36')
        P(yont('onluk', kf, (-.34, .22, .0), (.34, .78, .38), .0050, lambda p, n: karis(karis(np.tile(renk(a), (len(p), 1)), renk(b), gecis(.45, .26, p[:, 1]) * .6), renk('#ffffff') if ad == 'kazim' else renk('#c99a5a'), gecis(.0045, .002, np.abs(bol(p) + .016)) * .9), kumas))
        kem = lambda p: skes(.004, lambda q: np.abs(g(q) - .014) - .006, lambda q: np.abs(q[:, 1] - .54) - .014)(p)
        P(yont('kemer', kem, (-.33, .50, -.30), (.33, .58, .36), .0050, a, kumas))
    if ad == 'degirmenci':
        bez = malzeme('bere', .9, kumas=.4, kadife=.3)
        k = sbir(.02, skes(.015, ell((0, 1.31, -.012), (.262, .17, .254)), lambda q: np.abs(q[:, 1] - 1.36) - .034), ell((.02, 1.43, -.02), (.258, .085, .25), dondur(0, 0, -.14)))
        H(yont('bere', lambda p: k(p) + .004 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 22) * gecis(1.38, 1.42, p[:, 1]), (-.31, 1.29, -.31), (.31, 1.55, .27), .0055, lambda p, n: karis(np.tile(renk('#fffaf0'), (len(p), 1)), renk('#d9c4a8'), gecis(1.41, 1.38, p[:, 1]) * .5), bez))
    if ad == 'kazim':
        bez = malzeme('kulah', .9, kumas=.3, kadife=.3)
        band = lambda p: np.maximum(np.abs(np.hypot(p[:, 0] / 1.02, p[:, 2] + .012) - .235 - .06 * (p[:, 1] - 1.36)) - .012, np.abs(p[:, 1] - 1.42) - .085)
        kab = sbir(.05, ell((0, 1.60, -.012), (.27, .12, .265)), *[ell((np.sin(q) * .19, 1.60 + (i % 2) * .025, np.cos(q) * .185 - .012), (.115, .10, .115)) for i, q in enumerate(np.linspace(0, 2 * np.pi, 8)[:-1])])
        H(yont('kulah', sbir(.015, lambda p: band(p) - .002 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 40), kab), (-.36, 1.31, -.37), (.36, 1.76, .36), .0060, lambda p, n: karis(np.tile(renk('#fffcf4'), (len(p), 1)), renk('#d8453c'), gecis(.006, .002, np.abs(p[:, 1] - 1.36) - .010)), bez))
        fular = sbir(.02, simit((0, .885, .0), .112, .030, dondur(.2), (1, 1, .95)), ell((.0, .855, .125), (.032, .028, .026)), cub((0, .85, .13), (-.045, .77, .165), .018, .034, V(1, 1, .6)), cub((0, .85, .13), (.045, .775, .165), .018, .032, V(1, 1, .6)))
        P(yont('fular', fular, (-.17, .72, -.17), (.17, .95, .22), .0045, lambda p, n: karis(np.tile(renk('#e8453c'), (len(p), 1)), renk('#fff4dc'), (np.sin(p[:, 0] * 130) * np.sin(p[:, 1] * 130 + p[:, 2] * 90) > .72) * .9), kumas))
        dugmeler((.64, .73), x=-.05, hx='#3a2a3a', r=.012); dugmeler((.64, .73), x=.05, hx='#3a2a3a', r=.012)
    if ad == 'madenci':
        cila = malzeme('kask', .35, cila=.6)
        kub = cikar(.01, ell((0, 1.335, -.012), (.272, .185, .268)), ell((0, 1.24, -.01), (.250, .19, .245)), lambda q: q[:, 1] - 1.315)
        kenar = skes(.01, ell((0, 1.318, .02), (.300, .022, .325)), lambda q: -ell((0, 1.24, -.01), (.250, .19, .245))(q))
        ibik = skes(.01, ell((0, 1.345, -.012), (.045, .200, .288)), lambda q: 1.33 - q[:, 1])
        H(yont('kask', sbir(.02, kub, kenar, ibik), (-.33, 1.27, -.34), (.33, 1.57, .37), .0055, lambda p, n: karis(np.tile(renk('#ffc531'), (len(p), 1)), renk('#d98f1c'), gecis(.03, .0, np.abs(p[:, 1] - 1.318)) * .4), cila))
        H(yont('fener', sbir(.01, cub((0, 1.40, .22), (0, 1.405, .285), .052), simit((0, 1.405, .295), .050, .011, dondur(np.pi / 2))), (-.08, 1.32, .15), (.08, 1.48, .36), .0040, lambda p, n: karis(np.tile(renk('#6a6478'), (len(p), 1)), renk('#fff3b0'), gecis(.045, .040, np.hypot(p[:, 0], p[:, 1] - 1.405)) * (p[:, 2] > .29)), pirinc))
        aski = lambda p: skes(.005, kabuk(.010, .007), lambda q: np.minimum(np.abs(np.abs(q[:, 0]) - .085) - .020, np.maximum(np.abs(q[:, 0]) - .115, q[:, 1] - .66)), lambda q: .38 - q[:, 1], lambda q: q[:, 1] - .92, lambda q: np.where(q[:, 1] > .8, -1, -q[:, 2]))(p)
        P(yont('tulum', aski, (-.2, .36, -.25), (.2, .95, .3), .0050, '#4a5f8a', kumas))
        dugmeler((.635,), x=-.085, ek=.03); dugmeler((.635,), x=.085, ek=.03)
    if ad == 'balikci':
        cila = malzeme('musamba', .35, cila=.5)
        r = dondur(-.20)
        kub = ell((0, 1.36, -.02), (.255, .19, .252)); sip = cikar(.02, ell((0, 1.315, -.06), (.375, .055, .40), r), lambda q: q[:, 1] - 1.30 + .2 * (q[:, 2] + .02) * 0 if False else ell((0, 1.18, .02), (.27, .16, .27))(q))
        dik = lambda p: .0035 * np.abs(np.sin(np.arctan2(p[:, 0], p[:, 2] + .02) * 3)) ** 24 * (p[:, 1] > 1.36)
        sf = sbir(.03, cikar(.01, kub, ell((0, 1.24, -.01), (.246, .19, .24))), sip)
        H(yont('sapka', lambda p: sf(p) - dik(p), (-.40, 1.14, -.50), (.40, 1.58, .37), .0060, lambda p, n: karis(np.tile(renk('#ffcf3a'), (len(p), 1)), renk('#d9951c'), gecis(.05, .0, np.abs(p[:, 1] - 1.33)) * .35), cila))
        for m in ('kumas_balikci',):
            b = bpy.data.materials[m].node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .4; b.inputs['Coat Weight'].default_value = .4
        P(yont('pat', skes(.004, kabuk(.010, .006), lambda p: np.maximum(np.abs(p[:, 0]) - .028, -p[:, 2])), (-.05, .30, .05), (.05, .88, .30), .0042, '#d99a1c', kumas))
        dugmeler((.40, .54, .68, .80), hx='#5a3a2c', r=.017, ek=.02)

    if ad == 'bekci':
        # Gece başlığı: çizgili, ucu yana düşmüş, ponponlu. Bekçi yıldızı da ona takılı
        yun = malzeme('baslik', .92, kumas=.6, kadife=.4)
        govde_ = skes(.012, ell((0, 1.335, -.012), (.268, .205, .262)), lambda q: 1.335 - q[:, 1])
        uc = yol([(0, 1.44, -.02), (.10, 1.56, -.03), (.25, 1.55, .01), (.335, 1.40, .05), (.35, 1.27, .07)], [.20, .135, .085, .052, .034], n=26)
        band = simit((0, 1.335, -.012), .258, .036, dondur(0), (1, 1, .98))
        pon = ell((.352, 1.215, .075), (.062, .060, .062))
        def boya(p, n):
            t = p[:, 1] - .55 * np.clip(p[:, 0], 0, 1) + .5 * np.clip(p[:, 0] - .22, 0, 1)
            c = karis(np.tile(renk('#4f7fd0'), (len(p), 1)), renk('#fff4dc'), gecis(-.15, .15, np.sin(t * 62)))
            c = karis(c, renk('#fff4dc'), gecis(.006, .0, band(p) - .004))
            return karis(c, renk('#ffd85a'), gecis(.02, .008, pon(p)))
        H(yont('baslik', lambda p: sbir(.012, sbir(.05, govde_, uc), band, lambda q: pon(q) - .006 * np.sin(q[:, 0] * 120) * np.sin(q[:, 1] * 120) * np.sin(q[:, 2] * 120))(p) - .0014 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 60) * gecis(.02, .0, band(p)), (-.32, 1.15, -.32), (.44, 1.72, .32), .0055, boya, yun))
        def rozet(p):
            x, y = p[:, 0], p[:, 1] - 1.40; r = np.hypot(x, y); a = np.arctan2(x, y); k = .050 + .013 * np.cos(a * 5)
            return np.maximum((r - k) * .8, np.abs(p[:, 2] - .268) - .012)
        H(yont('rozet', sbir(.004, rozet, ell((0, 1.40, .278), (.020, .020, .010))), (-.08, 1.32, .23), (.08, 1.48, .30), .0028, '#ffcf58', pirinc))
        kem = lambda p: skes(.004, lambda q: np.abs(g(q) - .012) - .008, lambda q: np.abs(q[:, 1] - .50) - .024)(p)
        P(yont('kemer', kem, (-.36, .45, -.32), (.36, .55, .36), .0050, '#5a3626', kumas))
        P(yont('toka', kutu((0, .50, .245), (.075, .062, .03), .012), (-.06, .44, .20), (.06, .56, .29), .0040, '#ffcf58', pirinc))
        P(yont('pat', skes(.004, kabuk(.008, .005), lambda p: np.maximum(np.abs(p[:, 0]) - .026, -p[:, 2])), (-.05, .30, .05), (.05, .88, .30), .0042, '#283a6c', kumas))
        dugmeler((.38, .62, .74), hx='#ffcf58', r=.018, ek=.02)
        # Göğsünde sarkan düdük
        ip = yol([(-.075, .885, .09), (-.085, .78, .175), (-.055, .70, .205)], .006, n=16)
        P(yont('duduk_ip', ip, (-.13, .66, .04), (0, .93, .25), .0032, '#d8453c', kumas))
        P(yont('duduk', sbir(.01, ell((-.055, .672, .212), (.026, .026, .017)), kutu((-.022, .684, .212), (.05, .020, .022), .006)), (-.10, .62, .17), (.03, .72, .25), .0030, '#ffcf58', pirinc))
    if ad == 'fethi':
        # Kürk yaka, altın kuşak, önü açık kaftan
        kurk = malzeme('kurk', .95, kadife=.6)
        yk = sbir(.03, *[ell((np.sin(a) * .175, .855 + .012 * (i % 2) - .02 * np.cos(a), np.cos(a) * .150 - .004), (.056, .050, .052)) for i, a in enumerate(np.linspace(0, 2 * np.pi, 15)[:-1])])
        P(yont('kurk', lambda p: yk(p) + .005 * np.sin(p[:, 0] * 90) * np.sin(p[:, 1] * 95) * np.sin(p[:, 2] * 85), (-.26, .77, -.23), (.26, .94, .24), .0055, lambda p, n: karis(np.tile(renk('#fff1dc'), (len(p), 1)), renk('#d3a89a'), gecis(.86, .80, p[:, 1])), kurk))
        ic = lambda p: np.maximum(np.abs(p[:, 0]) - .062, -p[:, 2])
        P(yont('ic', skes(.004, kabuk(.006, .005), ic), (-.08, .30, .05), (.08, .84, .32), .0045, lambda p, n: karis(np.tile(renk('#ff5470'), (len(p), 1)), renk('#ffc83a'), gecis(.050, .055, np.abs(p[:, 0]))), kumas))
        kem = lambda p: skes(.006, lambda q: np.abs(g(q) - .016) - .012, lambda q: np.abs(q[:, 1] - .50) - .036)(p) + .003 * np.sin(p[:, 1] * 190)
        P(yont('kusak', kem, (-.37, .43, -.33), (.37, .57, .38), .0050, '#ffbf3a', kumas))
        dugmeler((.62, .74), hx='#ffcf58', r=.017, ek=.02)
        # Eriyen tacı: başına çökmüş, alnına ve yanlarına akmış
        mm = malzeme('balmumu', .28, .15, cila=.5)
        r_ = np.random.RandomState(4); par = [ell((0, 1.40, -.015), (.235, .085, .228))]
        for i, a in enumerate(np.linspace(0, 2 * np.pi, 14)[:-1]):
            x, z = np.sin(a), np.cos(a); boy = (.035, .085, .02, .11, .05)[i % 5] * (1 if abs(a) > .3 else .6)
            par += [ell((x * .222, 1.385, z * .215 - .012), (.055, .045, .055)), cub((x * .235, 1.385, z * .228 - .012), (x * .258, 1.375 - boy, z * .250 - .012), .026, .030)]
        for i, a in enumerate(np.linspace(.4, 2 * np.pi + .4, 7)[:-1]):
            x, z = np.sin(a), np.cos(a); par.append(cub((x * .17, 1.44, z * .165 - .015), (x * (.215 + .03 * (i % 2)), 1.515 + .03 * ((i * 2) % 3), z * .20 - .015), .038, .022))
        H(yont('tac', sbir(.028, *par), (-.33, 1.21, -.33), (.33, 1.62, .33), .0055, lambda p, n: karis(np.tile(renk('#ffc04a'), (len(p), 1)), renk('#ffe3a0'), gecis(-.2, .9, n[:, 1]) * .6), mm))
        H(yont('fitil', yol([(0, 1.46, -.015), (.012, 1.54, -.015), (-.018, 1.60, -.01)], .012, n=10), (-.05, 1.44, -.05), (.05, 1.63, .03), .0035, '#3a2028', kumas))


if __name__ == '__main__':
    import time
    t = time.time(); klasor, ad = sys.argv[1:3]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kisi(ad)
    bpy.ops.wm.save_as_mainfile(filepath=f'{klasor}/koylu_{ad}.blend')
    print(ad, round(time.time() - t), 'sn', sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH'))
    if len(sys.argv) > 3:
        studyo(500, 700, 20); cek(f'{klasor}/K_{ad}_0.png', 8, .06, 4.4, (0, 0, .82)); cek(f'{klasor}/K_{ad}_1.png', 50, .06, 3.0, (0, 0, 1.15))
