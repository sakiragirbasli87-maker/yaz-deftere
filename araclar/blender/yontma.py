"""Yontma araçları: hacim fonksiyonlarını (SDF) kaynaştırıp Blender ağına çevirir.
Eksenler oyunla aynı düşünülür: x sağ, y yukarı, z öne. Blender'a yazarken (x, -z, y) olur."""
import bpy
import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, float)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def renk(h):
    return lin(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))


def gecis(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def karis(a, b, t):
    return a + (b - a) * np.asarray(t)[..., None]


def dondur(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


# ---- Hacimler: her biri (N,3) noktaya uzaklık verir
def ell(c, r, rot=None):
    c, r = np.array(c, float), np.array(r, float) * np.ones(3)

    def f(p):
        q = p - c
        if rot is not None:
            q = q @ rot
        k0 = np.linalg.norm(q / r, axis=1)
        k1 = np.linalg.norm(q / r ** 2, axis=1)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    return f


def cub(a, b, ra, rb=None, yas=None):
    """Kapsül; yas verilirse o eksenleri ezer (ör. V(1,1,.8))."""
    a, b = np.array(a, float), np.array(b, float)
    rb = ra if rb is None else rb

    def f(p):
        q, d = p - a, b - a
        if yas is not None:
            q, d = q / yas, d / yas
        h = np.clip(q @ d / (d @ d), 0, 1)
        return np.linalg.norm(q - h[:, None] * d, axis=1) - (ra + (rb - ra) * h)
    return f


def kutu(c, s, r=.01, rot=None):
    c, s = np.array(c, float), np.array(s, float) / 2 - r

    def f(p):
        q = p - c
        if rot is not None:
            q = q @ rot
        q = np.abs(q) - s
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    return f


def simit(c, R, r, rot=None, yas=(1, 1, 1)):
    c = np.array(c, float)

    def f(p):
        q = p - c
        if rot is not None:
            q = q @ rot
        q = q / np.array(yas)
        return np.hypot(np.hypot(q[:, 0], q[:, 2]) - R, q[:, 1]) - r
    return f


def sbir(k, *fs):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]:
            e = g(p)
            h = np.maximum(k - np.abs(d - e), 0) / k
            d = np.minimum(d, e) - h * h * k / 4
        return d
    return f


def skes(k, *fs):
    g = sbir(k, *[lambda p, q=q: -q(p) for q in fs])
    return lambda p: -g(p)


def cikar(k, a, *bs):
    return skes(k, a, *[lambda p, b=b: -b(p) for b in bs])


def yol(noktalar, r, k=.012, n=24, yas=None):
    """Noktalardan geçen yumuşak çubuk."""
    q = egri(np.array(noktalar, float), n)
    rr = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r) if np.ndim(r) else np.full(n, r)
    return lambda p: np.min([cub(q[i], q[i + 1], rr[i], rr[i + 1], yas)(p) for i in range(n - 1)], axis=0)


def egri(n, adet):
    u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(n, axis=0), axis=1))]
    u /= u[-1]
    # Catmull-Rom benzeri: doğal kübik
    from scipy.interpolate import CubicSpline
    return CubicSpline(u, n, bc_type='natural')(np.linspace(0, 1, adet)) if len(n) > 2 else n[0] + (n[1] - n[0]) * np.linspace(0, 1, adet)[:, None]


# ---- Blender'a aktarma
def nesne(ad, v, yuzler, renkler=None, malzeme=None, puruzsuz=True):
    me = bpy.data.meshes.new(ad)
    v = np.asarray(v, float)
    me.from_pydata(np.c_[v[:, 0], -v[:, 2], v[:, 1]], [], [list(map(int, y)) for y in yuzler])
    if puruzsuz:
        me.shade_smooth()
    if renkler is not None:
        c = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT')
        c.data.foreach_set('color', np.c_[renkler, np.ones(len(v))].astype('f4').ravel())
    me.update()
    o = bpy.data.objects.new(ad, me)
    bpy.context.scene.collection.objects.link(o)
    if malzeme:
        me.materials.append(malzeme)
    return o


def yont(ad, f, alt, ust, h, boya, malzeme=None):
    """f hacmini h aralıklı ızgarada ağa çevirir. boya: hex renk ya da p,n -> doğrusal renk."""
    alt, ust = np.array(alt, float), np.array(ust, float)
    e = [np.arange(a, b + h, h) for a, b in zip(alt, ust)]
    sekil = tuple(map(len, e))
    d = np.empty(sekil, 'f4')
    Y, Z = np.meshgrid(e[1], e[2], indexing='ij')
    for i0 in range(0, sekil[0], 16):
        x = e[0][i0:i0 + 16]
        p = np.stack([np.repeat(x, Y.size), np.tile(Y.ravel(), len(x)), np.tile(Z.ravel(), len(x))], 1)
        d[i0:i0 + 16] = f(p).reshape(len(x), *Y.shape)
    v, y, _, _ = marching_cubes(d, 0, spacing=(h, h, h))
    v = v + alt
    # Yüzeye tam oturt, normali türevden al
    eps = h * .5
    for _ in range(2):
        g = np.stack([f(v + eps * u) - f(v - eps * u) for u in np.eye(3)], 1) / (2 * eps)
        v = v - (f(v) / np.maximum((g * g).sum(1), .2))[:, None] * g * .7
    n = g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]
    c = np.tile(renk(boya), (len(v), 1)) if isinstance(boya, str) else boya(v, n)
    # marching_cubes yüzleri içe bakabilir: hacmin işaretiyle düzelt
    a, b, cc = v[y[:, 0]], v[y[:, 1]], v[y[:, 2]]
    fn = np.cross(b - a, cc - a)
    if (fn * n[y[:, 0]]).sum() < 0:
        y = y[:, ::-1]
    return nesne(ad, v, y, c, malzeme)


_en = PchipInterpolator([0, .12, .35, .65, .88, 1], [.55, .8, 1, .84, .42, .0])


def tutam(noktalar, merkez, en, kalin, halka=30, dilim=20, oluk=3, burgu=0, uc=1.0):
    """Saç tutamı: eğri boyunca giden, ucu sivrilen, üstünde tel olukları olan yassı şerit."""
    q = egri(np.array(noktalar, float), halka)
    t = np.linspace(0, 1, halka)
    T = np.gradient(q, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    v, renk_t = [], []
    a = np.arange(dilim) / dilim * 2 * np.pi
    for i in range(halka):
        dis = q[i] - merkez
        N = dis - T[i] * (dis @ T[i])
        N /= max(np.linalg.norm(N), 1e-6)
        B = np.cross(T[i], N)
        b = burgu * t[i]
        N, B = N * np.cos(b) + B * np.sin(b), B * np.cos(b) - N * np.sin(b)
        w = en * float(_en(t[i] ** uc))
        th = kalin * float(_en(t[i] ** uc)) ** .8
        s, c = np.sin(a), np.cos(a)
        ol = 1 - .16 * (np.cos(s * np.pi * oluk) * .5 + .5) * (c > -.2) * min(1, 4 * t[i]) if dilim > 12 else np.ones(dilim)
        v.append(q[i] + B * (np.sign(s) * np.abs(s) ** .9 * w)[:, None] + N * (c * th * ol)[:, None])
        renk_t.append(np.c_[np.full(dilim, t[i]), ol * .5 + c * .25 + .25])
    v = np.concatenate(v)
    y = [[i * dilim + j, i * dilim + (j + 1) % dilim, (i + 1) * dilim + (j + 1) % dilim, (i + 1) * dilim + j] for i in range(halka - 1) for j in range(dilim)]
    y += [list(range(dilim))[::-1]]
    a0, b0, d0 = v[y[0][0]], v[y[0][1]], v[y[0][3]]
    if np.cross(b0 - a0, d0 - a0) @ (a0 - q[0]) < 0:
        y = [k[::-1] for k in y]
    return v, y, np.concatenate(renk_t)
