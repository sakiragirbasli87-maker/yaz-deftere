"""Hikâyenin resimleri. python sahneler.py <klasör> <sahne> <çıkış.png> [boy] [örnek]
Klasörde: poster_a.blend (duruş verilebilen kahraman), kafa_u.blend (üzgün yüz), koylu_*.blend, esya/ (oyundan aktarılan modeller), font/"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Euler, Matrix
from yontma import *
from leblebi import malzeme

K = sys.argv[1]
YAZI_KALIN = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
EL_YAZISI = f'{K}/font/package/700Bold/Caveat_700Bold.ttf'
yer_ = lambda x, y, z: (x, -z, y)
RS = np.random.RandomState(3)


# ---------------- Sahneye eşya, insan, kahraman koyma
_mal = {}
def mal(ad, *a, **k):
    if ad not in _mal:
        _mal[ad] = malzeme(ad, *a, **k)
    return _mal[ad]


def koy(o, x, y, z, don=0, boy=1, egik=0, yan=0):
    o.location = yer_(x, y, z); o.scale = (boy,) * 3 if np.ndim(boy) == 0 else (boy[0], boy[2], boy[1])
    o.rotation_mode = 'YXZ'
    o.rotation_euler = (egik, yan, np.radians(don))
    return o


_esya = {}
def esya(ad, x=0, z=0, don=0, boy=1, y=0, egik=0, yan=0, ton=None):
    """Oyundan aktarılan model (araclar/karakter/aktar.html)"""
    if ad not in _esya:
        p = np.fromfile(f'{K}/esya/{ad}.p', 'f4').reshape(-1, 3); c = np.fromfile(f'{K}/esya/{ad}.c', 'f4').reshape(-1, 5); i = np.fromfile(f'{K}/esya/{ad}.i', 'u4').reshape(-1, 3)
        m = _mal.get('esya')
        if not m:
            m = _mal['esya'] = malzeme('esya', .42, cila=.25)
            n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
            a = n.new('ShaderNodeVertexColor'); a.layer_name = 'isik'
            l.new(a.outputs[0], b.inputs['Emission Strength'])
            l.new(b.inputs['Base Color'].links[0].from_socket, b.inputs['Emission Color'])
        me = bpy.data.meshes.new(ad)
        me.from_pydata(np.c_[p[:, 0], -p[:, 2], p[:, 1]], [], i.tolist()); me.shade_smooth()
        for ad2, d in (('renk', c[:, :3]), ('isik', np.repeat(c[:, 3:4], 3, 1) * 1.6)):
            k = me.color_attributes.new(ad2, 'FLOAT_COLOR', 'POINT'); k.data.foreach_set('color', np.c_[d, np.ones(len(d))].astype('f4').ravel())
        me.materials.append(m)
        _esya[ad] = me
        # Aynı yerdeki ikiz köşeler kaynasın ki gölgelenme yumuşak kalsın
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me)
        if len(bm.verts) < 60000:
            import math
            me.set_sharp_from_angle(angle=math.radians(50))
        bm.free()
    o = bpy.data.objects.new(ad, _esya[ad]); bpy.context.scene.collection.objects.link(o)
    return koy(o, x, y, z, don, boy, egik, yan)


def ekle(dosya, sec=lambda ad: True):
    with bpy.data.libraries.load(dosya) as (a, b):
        b.objects = [o for o in a.objects if sec(o)]; b.actions = list(a.actions)
    for o in b.objects:
        bpy.context.scene.collection.objects.link(o)
    return b.objects


def koylu(ad, x=0, z=0, don=0, boy=1, y=0, bas=None):
    n = {o.name.split('.0')[0]: o for o in ekle(f'{K}/koylu_{ad}.blend')}
    if bas:
        n[ad + '_bas'].rotation_euler = tuple(np.radians(bas))
    return koy(n[ad], x, y, z, don, boy)


def kahraman(x=0, z=0, don=0, boy=1, y=0, hareket='dur', sn=.5, ek=None, yuz='gulen', kalem=True):
    """ek: { kemik: (x, y, z) derece } duruşa eklenir.  yuz: gulen | uzgun | yumuk"""
    ob = ekle(f'{K}/poster_a.blend', lambda ad: ad != 'leblebi_govde')
    ob = [o for o in ob if o.type in ('MESH', 'ARMATURE') or bpy.data.objects.remove(o)]
    n = {o.name: o for o in ob}
    i = n['leblebi']; ac = bpy.data.actions[hareket]
    i.animation_data.action = ac
    if len(ac.slots):
        i.animation_data.action_slot = ac.slots[0]
    bpy.context.scene.frame_set(round(1 + sn * 30))
    pz = {b.name: b.matrix_basis.copy() for b in i.pose.bones}
    i.animation_data_clear()
    for b in i.pose.bones:
        b.matrix_basis = pz[b.name]
        if ek and b.name in ek:
            b.rotation_mode = 'QUATERNION'
            b.rotation_quaternion = b.rotation_quaternion @ Euler(np.radians(ek[b.name])).to_quaternion()
    n['kalem'].hide_render = not kalem
    if yuz == 'uzgun':
        k = ekle(f'{K}/kafa_u.blend')[0]
        e = n['kafa']; k.data.materials.clear(); k.data.materials.append(e.data.materials[0])
        g = k.vertex_groups.new(name='kafa'); g.add(range(len(k.data.vertices)), 1, 'REPLACE')
        k.parent = i; m = k.modifiers.new('iskelet', 'ARMATURE'); m.object = i
        for ad in ('kafa', 'disler', 'dil'):
            n[ad].hide_render = True
    return koy(i, x, y, z, don, boy)


# ---------------- Yapı taşları
def kut(x, y, z, en, boy, der, hx, r=.02, don=0, egik=0, yan=0, m=None, ad='kut'):
    """Kenarı yuvarlak kutu; merkezden"""
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(en, der, boy), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, en * .45, boy * .45, der * .45), segments=3, affect='EDGES', profile=.7)
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); me.shade_smooth()
    c = renk(hx); k = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT')
    k.data.foreach_set('color', np.tile([*c, 1], len(me.vertices)).astype('f4'))
    me.materials.append(m or mal('boyali', .6, cila=.1))
    o = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(o)
    return koy(o, x, y, z, don, 1, egik, yan)


def top(x, y, z, r, hx, m=None, ezik=(1, 1, 1), n=28):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=r)
    me = bpy.data.meshes.new('top'); bm.to_mesh(me); bm.free(); me.shade_smooth()
    k = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); k.data.foreach_set('color', np.tile([*renk(hx), 1], len(me.vertices)).astype('f4'))
    me.materials.append(m or mal('parlak', .35, cila=.4))
    o = bpy.data.objects.new('top', me); bpy.context.scene.collection.objects.link(o)
    return koy(o, x, y, z, 0, ezik)


def yazi(metin, x, y, z, boy, hx, font=YAZI_KALIN, don=0, egik=0, yan=0, hiza='CENTER', kalin=.002):
    """egik=0: dik durur, öne bakar.  egik=-90: yere yatık"""
    cu = bpy.data.curves.new('yazi', 'FONT'); cu.body, cu.size, cu.align_x, cu.align_y, cu.extrude = metin, boy, hiza, 'CENTER', kalin
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    m = bpy.data.materials.new('yazi'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*renk(hx), 1); b.inputs['Roughness'].default_value = .7
    cu.materials.append(m)
    o = bpy.data.objects.new('yazi', cu); bpy.context.scene.collection.objects.link(o)
    o.location = yer_(x, y, z)
    o.rotation_euler = (Matrix.Rotation(np.radians(don), 3, 'Z') @ Matrix.Rotation(np.radians(yan), 3, 'Y') @ Matrix.Rotation(np.radians(90 + egik), 3, 'X')).to_euler()
    return o


def zemin(yukseklik, boya, x0=-9, x1=9, z0=-16, z1=6, h=.07, m=None):
    x, z = np.meshgrid(np.arange(x0, x1, h), np.arange(z0, z1, h), indexing='ij')
    a, b = x.shape; X, Z = x.ravel(), z.ravel()
    Y = yukseklik(X, Z); i = np.arange(a * b).reshape(a, b)
    y = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)[:, ::-1]
    return nesne('zemin', np.c_[X, Y, Z], y, boya(X, Z, Y), m or mal('toprak', .9))


gurultu = lambda x, z, f=1, s=0: (np.sin(x * 1.7 * f + s) * np.sin(z * 1.3 * f + s * 2.1) + np.sin(x * 3.1 * f + z * 2.3 * f + s) * .5 + np.sin(x * .9 * f - z * 4.1 * f + 1 + s) * .35) / 1.85


def cimen_boya(yol_uzak, yol_renk=('#f3cf8c', '#d9a35f'), cim=('#86cf4e', '#4fa53d')):
    def f(x, z, y):
        g = karis(np.tile(renk(cim[0]), (len(x), 1)), renk(cim[1]), .5 + .5 * gurultu(x, z, 1.4))
        q = karis(np.tile(renk(yol_renk[0]), (len(x), 1)), renk(yol_renk[1]), np.clip(.35 + .5 * gurultu(x, z, 3.1, 2), 0, 1))
        d = yol_uzak(x, z) + gurultu(x, z, 4) * .05
        g = karis(g, renk(cim[1]) * .8, gecis(.16, .02, np.abs(d - .03)) * .6)
        return karis(g, q, gecis(.04, -.03, d))
    return f


def cim_tut(alan, adet=900, hx=('#7ccb46', '#4a9f3a'), boy=.13, yuk=lambda x, z: 0 * x):
    """Çim öbekleri: ince kıvrık yapraklar"""
    v, y, c = [], [], []
    for _ in range(adet):
        x, z = alan()
        for _ in range(4):
            a = RS.uniform(0, 6.28); h = boy * RS.uniform(.6, 1.2); d = V(np.cos(a), 0, np.sin(a)); s = V(-d[2], 0, d[0]) * .013
            p = V(x, float(yuk(np.array([x]), np.array([z]))[0]) - .01, z) + d * .02; n = len(v)
            v += [p - s, p + s, p + d * h * .2 + V(0, h * .6, 0) - s * .8, p + d * h * .2 + V(0, h * .6, 0) + s * .8, p + d * h * .6 + V(0, h, 0)]
            y += [[n, n + 1, n + 3, n + 2], [n + 2, n + 3, n + 4]]
            k = karis(renk(hx[1])[None], renk(hx[0]), RS.uniform(0, 1, 1))[0]
            c += [k * .7, k * .7, k, k, k * 1.25]
    nesne('cimler', np.array(v), y, np.array(c), mal('cim', .8))


def agac(x, z, boy=1, hx=('#7ed04a', '#3f9a3c'), y=0):
    govde = yol([(0, -.1, 0), (.03, .35, .02), (-.02, .75, 0)], [.13, .085, .07], n=10)
    k = nesne_yont('agac_govde', govde, (-.2, -.1, -.2), (.2, .85, .2), .02, '#8a5a38')
    toplar = [ell((np.cos(a) * .28, 1.05 + (i % 3) * .16, np.sin(a) * .28), .30) for i, a in enumerate(np.linspace(0, 6.28, 8)[:-1])] + [ell((0, 1.42, 0), .33)]
    f = sbir(.08, *toplar)
    t = nesne_yont('agac_yaprak', lambda p: f(p) + .028 * np.sin(p[:, 0] * 21) * np.sin(p[:, 1] * 19) * np.sin(p[:, 2] * 23), (-.72, .65, -.72), (.72, 1.85, .72), .028, lambda p, n: karis(np.tile(renk(hx[1]), (len(p), 1)), renk(hx[0]), gecis(-.5, .8, n[:, 1] + .3 * gurultu(p[:, 0] * 6, p[:, 2] * 6 + p[:, 1] * 5))))
    for o in (k, t):
        koy(o, x, y, z, RS.uniform(0, 360), boy)


_y = {}
def nesne_yont(ad, f, a, u, h, boya, m=None):
    if ad not in _y:
        o = yont(ad, f, a, u, h, boya, m or mal('yaprak', .75)); _y[ad] = o.data
        return o
    o = bpy.data.objects.new(ad, _y[ad]); bpy.context.scene.collection.objects.link(o)
    return o


def kursun_kalem(x, y, z, don=0, yatik=0, boy=1):
    govde = lambda p: np.maximum(np.max([np.abs(p[:, 0] * np.cos(a) + p[:, 2] * np.sin(a)) for a in (0, np.pi / 3, 2 * np.pi / 3)], axis=0) - .016, np.abs(p[:, 1]) - .11)
    uc = lambda p: np.maximum(np.hypot(p[:, 0], p[:, 2]) - .016 * (p[:, 1] + .16) / .05, np.abs(p[:, 1] + .135) - .025) * .9
    o = nesne_yont('kursun', lambda p: np.minimum(govde(p), uc(p)), (-.03, -.17, -.03), (.03, .13, .03), .0025, lambda p, n: np.array([renk(h) for h in ('#3a2a3a', '#f2cf9a', '#ff8a1e', '#d9d6e0', '#f0708a')])[np.digitize(p[:, 1], (-.145, -.11, .07, .088))], mal('kalem', .4, cila=.3))
    return koy(o, x, y, z, don, boy, 0, np.radians(yatik))


def cuval(x, z, boy=1, don=0, y=0, yan=0):
    f = sbir(.05, kutu((0, .21, 0), (.40, .42, .30), .13), ell((0, .16, 0), (.225, .17, .18)), ell((-.17, .40, 0), (.05, .05, .05)), ell((.17, .40, 0), (.05, .05, .05)))
    o = nesne_yont('cuval', lambda p: f(p) + .005 * np.sin(p[:, 0] * 50 + 9 * p[:, 1]) * gecis(.2, .42, p[:, 1]), (-.27, -.02, -.24), (.27, .52, .24), .010, lambda p, n: karis(np.tile(renk('#f2dfb8'), (len(p), 1)), renk('#c9a471'), gecis(.3, .0, p[:, 1]) * .7), mal('cuval', .95, kumas=.7, kadife=.3))
    return koy(o, x, y, z, don, boy, 0, yan)


def ekmek(x, y, z, don=0, boy=1, egik=0, yan=0):
    f = ell((0, 0, 0), (.20, .075, .085))
    kes = lambda p: np.min([np.abs((p[:, 0] - k) + p[:, 2] * .5) for k in (-.10, -.03, .04, .11)], axis=0)
    o = nesne_yont('ekmek', lambda p: f(p) + .012 * gecis(.016, .0, kes(p)) * (p[:, 1] > .02), (-.23, -.1, -.11), (.23, .1, .11), .006, lambda p, n: karis(karis(np.tile(renk('#e8a04c'), (len(p), 1)), renk('#b8682a'), gecis(.0, -.06, p[:, 1])), renk('#ffe2a8'), gecis(.018, .006, kes(p)) * (p[:, 1] > .025)), mal('ekmek', .7))
    return koy(o, x, y, z, don, boy, egik, yan)


def kasa(x, z, meyve=None, don=0, y=0, en=.62, boy=.30, der=.44):
    kok = bpy.data.objects.new('kasa', None); bpy.context.scene.collection.objects.link(kok)
    par = [kut(0, .03, 0, en, .04, der, '#a86e3c')]
    for k in range(2):
        for s in (-1, 1):
            par += [kut(0, .09 + k * .15, s * der / 2, en, .11, .028, '#c98a4c', .01), kut(s * en / 2, .09 + k * .15, 0, .028, .11, der, '#bd7f42', .01)]
    par += [kut(a * (en / 2 - .02), boy / 2, b * (der / 2 - .02), .05, boy, .05, '#8f5a30', .01) for a in (-1, 1) for b in (-1, 1)]
    if meyve:
        for i in range(5):
            for j in range(3):
                par.append(top(-en / 2 + .09 + i * (en - .18) / 4, boy - .02 + RS.uniform(-.02, .03), (j - 1) * .125, .078, meyve if RS.rand() > .25 else {'#ff8a1e': '#ffa53a', '#ef4136': '#ff6a4a', '#8fce3f': '#b4de58'}.get(meyve, meyve), ezik=(1, .92, 1)))
    for o in par:
        o.parent = kok
    return koy(kok, x, y, z, don)


def bulut(x, y, z, boy=1):
    f = sbir(.2, *[ell(V(a, b, c), r) for a, b, c, r in ((0, 0, 0, .55), (.55, -.08, .1, .42), (-.55, -.1, .05, .4), (.95, -.2, 0, .27), (-.95, -.2, 0, .26), (.2, .22, -.1, .4))])
    m = mal('bulut', 1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .35; m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1)
    o = nesne_yont('bulut', skes(.08, f, lambda p: -.42 - p[:, 1]), (-1.4, -.5, -.7), (1.4, .75, .7), .035, '#ffffff', m)
    return koy(o, x, y, z, 0, boy)


# ---------------- Işık ve kamera
def ortam(gok=('#8fd6f5', '#eaf7fa'), gunes=(-38, 48), guc=3.6, gun_renk='#fff0d4', dolgu=.75, golge='#cfe0ff'):
    s = bpy.context.scene; s.world = bpy.data.worlds.new('gok'); s.world.use_nodes = True
    n, l = s.world.node_tree.nodes, s.world.node_tree.links; n.clear()
    o, b1, b2, mx, yo = (n.new(t) for t in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeBackground', 'ShaderNodeMixShader', 'ShaderNodeLightPath'))
    b1.inputs[0].default_value = (*renk(golge), 1); b1.inputs[1].default_value = dolgu
    tc, ay, rp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], ay.inputs[0]); l.new(ay.outputs[2], rp.inputs[0])
    e = rp.color_ramp.elements; e[0].position, e[0].color = 0.0, (*renk(gok[1]), 1); e[1].position, e[1].color = .42, (*renk(gok[0]), 1)
    l.new(rp.outputs[0], b2.inputs[0]); l.new(yo.outputs['Is Camera Ray'], mx.inputs[0]); l.new(b1.outputs[0], mx.inputs[1]); l.new(b2.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
    d = bpy.data.lights.new('gunes', 'SUN'); d.energy, d.angle, d.color = guc, .12, tuple(renk(gun_renk))
    q = bpy.data.objects.new('gunes', d); s.collection.objects.link(q)
    a, y = np.radians(gunes)
    q.rotation_euler = (-Vector((np.sin(a) * np.cos(y), -np.cos(a) * np.cos(y), np.sin(y)))).to_track_quat('-Z', 'Y').to_euler()


def lamba(x, y, z, guc, boy, hx, bak=(0, .8, 0)):
    d = bpy.data.lights.new('lamba', 'AREA'); d.energy, d.size, d.color = guc, boy, tuple(renk(hx))
    q = bpy.data.objects.new('lamba', d); bpy.context.scene.collection.objects.link(q); q.location = yer_(x, y, z)
    q.rotation_euler = (Vector(yer_(*bak)) - q.location).to_track_quat('-Z', 'Y').to_euler()


def kamera(yer, bak, mm=50, net=None, f=2.8):
    s = bpy.context.scene; d = bpy.data.cameras.new('kamera'); k = bpy.data.objects.new('kamera', d); s.collection.objects.link(k); s.camera = k
    d.lens = mm; k.location = yer_(*yer); k.rotation_euler = (Vector(yer_(*bak)) - k.location).to_track_quat('-Z', 'Y').to_euler()
    if net:
        d.dof.use_dof = True; d.dof.aperture_fstop = f; d.dof.focus_distance = (Vector(yer_(*net)) - k.location).length


# ---------------- SAHNELER
def _dukkan(kagit):
    """Bakkalın önü. kagit: kapıdaki yazı [(söz, y, boy)]"""
    ortam(gunes=(-42, 40), guc=2.7, gun_renk='#ffe6c0', dolgu=.62)
    zemin(lambda x, z: .015 * gurultu(x, z, 3), lambda x, z, y: karis(np.tile(renk('#e6cfa8'), (len(x), 1)), renk('#b99a78'), gecis(.06, .015, np.minimum(np.abs(((x + (np.floor(z / .42) % 2) * .3) / .6) % 1 - .5) * .6 - .3 + .3, 9) * 0 + np.minimum(.3 - np.abs(((x + (np.floor(z / .42) % 2) * .3) / .6) % 1 - .5) * .6, .21 - np.abs((z / .42) % 1 - .5) * .42)) * .8 + .25 * np.clip(gurultu(x, z, 2), 0, 1)), z0=-2, z1=5, x0=-5, x1=5, h=.03)
    W = '#f7e3bd'
    kut(0, 1.9, -1.15, 6.4, 3.8, .3, W, .02)
    for i in range(9):  # Alt ahşap kaplama
        kut(-2.9 + i * .72, .34, -.98, .68, .68, .06, '#2f8f83', .02)
    kut(0, .72, -.95, 6.4, .09, .12, '#fff1d2', .02)
    # Vitrin
    kut(-.95, 1.50, -1.0, 2.0, 1.42, .1, '#7a4a2c', .03); kut(-.95, 1.50, -.965, 1.82, 1.24, .06, '#4a3040', .02)
    raf = [('#ef4136', '#ffd23f', '#8fce3f', '#ff8a1e', '#4aa8e8'), ('#ffd23f', '#d66ab0', '#ef4136', '#2f9e8f', '#ffb04a')]
    for j, y in enumerate((1.02, 1.55)):
        kut(-.95, y, -.88, 1.8, .045, .22, '#a86e3c', .01)
        for i, h in enumerate(raf[j]):
            x = -1.62 + i * .335
            o = kut(x, y + .15, -.86, .19, .25, .17, h, .05); kut(x, y + .30, -.86, .15, .05, .14, '#e8c06a', .02); kut(x, y + .15, -.772, .13, .10, .01, '#fff4dc', .004)
    kut(-.95, 1.5, -.80, .05, 1.24, .05, '#8a5a36', .01)
    # Kapı
    kut(1.78, 1.12, -.97, 1.10, 2.2, .10, '#7a4a2c', .03); kut(1.78, 1.10, -.92, .92, 2.05, .08, '#c4553c', .03); kut(1.78, 1.50, -.88, .68, .92, .05, '#5a3a4a', .03)
    top(2.13, .92, -.84, .045, '#ffcf58')
    kg = kut(1.78, 1.50, -.835, .60, .66, .012, '#fffaf0', .004, yan=np.radians(-4))
    for t, y, b in kagit:
        yazi(t, 1.78 + (y - 1.5) * .07, y, -.824, b, '#b3283a' if t.isupper() else '#3a2a4a', EL_YAZISI, yan=-4)
    top(1.78, 1.79, -.82, .022, '#ef4136')
    # Tabela ve tente
    kut(0.05, 2.98, -.90, 4.4, .56, .12, '#8f2f45', .05); kut(.05, 2.98, -.86, 4.22, .40, .08, '#a83a4a', .03)
    yazi('BAKKAL', .05, 2.965, -.80, .40, '#ffe9b0', kalin=.02)
    n = 14
    for i in range(n):
        x = -2.05 + (i + .5) * 4.2 / n; h = '#ef4a3c' if i % 2 else '#fff6e4'
        kut(x, 2.40, -.42, 4.2 / n - .004, .04, 1.05, h, .012, egik=np.radians(24))
        kut(x, 2.10, .068, 4.2 / n - .004, .22, .03, h, .014); top(x, 1.995, .068, .148, h, ezik=(1, .52, .10))
    # Kasalar, çuvallar, ekmek
    kasa(-1.72, -.30, '#ff8a1e', 6); kasa(-1.0, -.36, '#ef4136', -4); kasa(-1.42, -.36, '#8fce3f', 2, y=.33)
    cuval(2.72, -.40, 1.15, -12); cuval(2.50, .02, 1, 20)
    kasa(-.28, -.42, None, 3)
    for i, (x, z, d) in enumerate(((-.42, -.46, 80), (-.28, -.40, 70), (-.15, -.44, 95), (-.34, -.33, 30))):
        ekmek(x, .33 + (i % 2) * .05, z, d, 1, yan=.5)


def dukkan():
    """1: Nuri Dede'nin bakkalı. Kapıda "Cuma kapanıyoruz" kâğıdı."""
    _dukkan((('CUMA', 1.66, .19), ('günü', 1.50, .15), ('kapanıyoruz', 1.34, .125)))
    koylu('dede', .70, .32, -20, 1.18, bas=(13, 5, 8))
    kahraman(-.50, .92, 36, 1.0, hareket='uzul', sn=1.5, yuz='uzgun', ek={'kafa': (-26, 8, 0)})
    lamba(2.6, 2.2, 3.2, 60, 2.2, '#ffe0c0', (0, .9, 0)); lamba(-3, 3, -.2, 25, 1.4, '#fff1d8', (0, 1, .5))
    kamera((.10, 1.62, 6.3), (.42, 1.30, 0), 51, (0, 1, .6), 5.6)


def _defter(yazilar):
    """Masada açık defter. yazilar(sat): sayfaya yazar"""
    ortam(gunes=(-60, 52), guc=2.7, gun_renk='#ffe2b4', dolgu=.62, golge='#ffe9d2')
    zemin(lambda x, z: -.004 * (np.abs((z / .52) % 1 - .5) > .485), lambda x, z, y: karis(karis(np.tile(renk('#b9713c'), (len(x), 1)), renk('#8a4a28'), np.clip(.5 + .5 * np.sin(z * 60 + 5 * np.sin(x * 1.4 + np.floor(z / .52) * 2) + 2 * np.sin(x * 3.3)), 0, 1) * .55), renk('#4a2418'), (np.abs((z / .52) % 1 - .5) > .487) * .9), -3, 3, -3, 3, .012, mal('masa', .45, cila=.3))
    kap = mal('kapakD', .45, kumas=.2, cila=.3); ka = mal('kagitD', .85)
    kut(0, .035, 0, 2.62, .05, 1.80, '#b3283a', .02, m=kap)
    for s in (-1, 1):  # Kabaran sayfalar
        x, z = np.meshgrid(np.linspace(0, 1.24, 260), np.linspace(-.84, .84, 340), indexing='ij'); X, Z = x.ravel(), z.ravel()
        Y = .075 + .085 * np.sin(np.clip(X / 1.24, 0, 1) ** .55 * np.pi) ** .9 + .02 * (1 - X / 1.24)
        i = np.arange(260 * 340).reshape(260, 340); y = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)[:, ::-1 if s > 0 else 1]
        satir = (np.abs(((Z + .5) / .135) % 1 - .5) > .484) & (Z > -.5)
        c = karis(karis(np.tile(renk('#fff4da'), (len(X), 1)), renk('#e6c79a'), gecis(.16, .0, X) * .7 + gecis(1.0, 1.24, X) * .35), renk('#8fb4d8'), satir * .55)
        c = karis(c, renk('#e08a8a'), (np.abs(X - (1.10 if s < 0 else .14)) < .006) * .8)
        nesne('sayfa', np.c_[s * X, Y, Z], y, c, ka)
        for k in range(5):
            kut(s * .625, .055 + k * .004, 0, 1.25 - k * .006, .004, 1.70, '#f4dfb8', .002, m=ka)
    h = lambda x: .075 + .085 * np.sin(np.clip(abs(x) / 1.24, 0, 1) ** .55 * np.pi) ** .9 + .02 * (1 - abs(x) / 1.24) + .004
    def sat(t, x, z, b, hx='#2f3f7a', hiza='LEFT', yan=0):  # Yazıyı sayfanın kabarıklığına yatır
        o = yazi(t, 0, 0, 0, b, hx, EL_YAZISI, egik=-90, hiza=hiza, kalin=.0006)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        q = bpy.data.objects.new('sat', me); bpy.context.scene.collection.objects.link(q)
        a = np.radians(yan)
        for w in me.vertices:
            u, v2 = w.co.x * np.cos(a) - w.co.y * np.sin(a) + x, w.co.x * np.sin(a) + w.co.y * np.cos(a) - z
            w.co = (u, v2, h(u) + .0008)
    yazilar(sat)
    # Kurşun kalem, çay, ekmek, bozukluk, torpil
    import bmesh
    def silindir(p0, p1, r0, r1, hx, m=None, n=24):
        a, b = Vector(yer_(*p0)), Vector(yer_(*p1)); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=(b - a).length)
        me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.set_sharp_from_angle(angle=.8)
        k = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); k.data.foreach_set('color', np.tile([*renk(hx), 1], len(me.vertices)).astype('f4')); me.materials.append(m or mal('parlak', .35, cila=.4))
        o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o); o.location = (a + b) / 2; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); return o
    a, b = V(.20, .20, .98), V(1.10, .055, 1.16); u = (b - a) / np.linalg.norm(b - a)
    a, b = V(.18, .05, 1.10), V(1.12, .05, 1.02); u = (b - a) / np.linalg.norm(b - a)
    silindir(a, a + u * .70, .036, .036, '#ff9a24', n=6); silindir(a - u * .10, a, .008, .036, '#f2cf9a', n=12); silindir(a - u * .11, a - u * .075, .002, .011, '#3a2a3a'); silindir(a + u * .70, a + u * .77, .038, .038, '#d9c9a0'); silindir(a + u * .77, a + u * .85, .036, .034, '#f0708a')
    silindir((-.92, .0, -1.26), (-.92, .03, -1.26), .28, .30, '#fff6e6'); silindir((-.92, .03, -1.26), (-.92, .16, -1.26), .125, .095, '#c2502a'); silindir((-.92, .16, -1.26), (-.92, .33, -1.26), .095, .150, '#f3dccb'); silindir((-.92, .30, -1.26), (-.92, .333, -1.26), .12, .132, '#a83c14'); silindir((-.70, .03, -1.16), (-.62, .055, -1.02), .02, .03, '#d9d6e0')
    for i, (x, z) in enumerate(((-1.02, 1.12), (-.80, 1.22), (-.98, 1.34))):
        silindir((x, .0, z), (x, .028, z), .085, .085, ('#ffcf58', '#d9d6e0', '#ffcf58')[i], mal('metal', .25, cila=.5))
    ekmek(.98, .13, -1.22, 12, 2.4); ekmek(.36, .13, -1.30, -8, 2.2)
    kamera((0, 4.15, 1.75), (0, .03, .04), 52, (0, .1, 0), 8)


def defter():
    """2: Veresiye defterinin içi"""
    def yaz(sat):
        sat('Veresiye', -.62, -.65, .20, '#b3283a', 'CENTER')
        for k, x0, x1 in ((0, -1.05, -.14), (2, .20, 1.18)):
            for i, (ad, borc, notu) in enumerate((('Değirmenci', '40 çuval', 'yine unla ödeyecekmiş'), ('Balıkçı', '“yarın!”', '11 yıldır yarın'), ('Maden', '2.140 ekmek', 'en kabarık sayfa'), ('Gece bekçisi', 'uyuyor', 'uyanınca soracağım'))[k:k + 2]):
                z = -.35 + i * .54
                sat(ad, x0, z, .172); sat(borc, x1, z, .172, '#b3283a', 'RIGHT'); sat(notu, x0 + .06, z + .20, .132, '#6a6a8a')
        sat('Toplam: ayıp olur, sorulmaz', .68, .71, .130, '#2f3f7a', 'CENTER', 2)
        sat('Nuri', -.40, .71, .17, '#2f3f7a', 'CENTER', 5)
    _defter(yaz)


def yolda():
    """3: Kuruş defteri kapıp yola çıkıyor"""
    ortam(gunes=(-46, 42), guc=3.0)
    orta = lambda z: .55 * np.sin(z * .42 + .3) - .1 - .06 * z
    yu = lambda x, z: .10 * gurultu(x, z, .5) + gecis(3.5, 9, np.abs(x - orta(z))) * 1.4 + gecis(-7, -14, z) * 1.6 - .06 * gecis(.9, .6, np.abs(x - orta(z)))
    ya = lambda x, z: np.abs(x - orta(z)) - (.78 - .012 * z)
    zemin(yu, cimen_boya(ya), -11, 11, -17, 4.6, .045)
    cim_tut(lambda: (lambda z: (orta(z) + RS.choice((-1, 1)) * (1.0 + RS.exponential(1.1)), z))(RS.uniform(-9, 3.0)), 1100, yuk=yu)
    esya('degirmen', 2.55, -6.4, -18, 1.55, y=.35)
    esya('ev0', -3.0, -5.0, 24, 1.05, y=.15); esya('ev1', -4.3, -8.6, 20, 1.1, y=.7); esya('ev2', 4.9, -9.2, -24, 1.1, y=.9)
    for x, z, b in ((-2.5, -2.0, 1.15), (3.3, -2.9, 1.25), (-4.2, -3.4, 1.4), (5.0, -5.6, 1.5), (-1.6, -9.5, 1.3), (1.0, -11, 1.4), (-6.0, -7, 1.6), (6.6, -9, 1.7)):
        agac(x, z, b, y=float(yu(np.array([x]), np.array([z]))[0]))
    for z in (-3.0, -1.95, -.9): esya('cit', orta(z) + 1.45, z, 88 - 8 * np.cos(z), 1.05, y=.03)
    for x, z in ((-1.55, .3), (-1.75, -.5), (1.6, .9)): esya('basak', x, z, RS.uniform(0, 360), .9)
    for x, y, z, b in ((-4.5, 6.2, -15, 1.5), (3.8, 7.2, -17, 1.9), (-.4, 8.8, -18, 1.1)): bulut(x, y, z, b)
    kahraman(.02, .75, 14, 1.12, y=.02, hareket='yuru', sn=.18, ek={'kafa': (-6, 4, 0), 'ustKolR': (0, 0, 0)})
    lamba(2.6, 1.8, 3.4, 55, 2, '#ffe6d0', (0, .8, .8)); lamba(1.8, 3, -2, 70, 1.2, '#ffe9c0', (0, 1, .7))
    kamera((-.45, .92, 4.55), (.18, 1.10, 0), 40, (0, .8, .9), 2.8)


def saklananlar():
    """4: Borçlular hasat şenliğinin sebze kostümleriyle saklanmış"""
    ortam(gunes=(-40, 44), guc=2.9)
    ya = lambda x, z: np.hypot(x / 1.25, (z - .4)) - 2.1
    yu = lambda x, z: .05 * gurultu(x, z, .6) * gecis(1.5, 3, np.hypot(x, z)) + gecis(-6, -13, z) * 1.4
    zemin(yu, cimen_boya(ya), -11, 11, -16, 5, .07)
    cim_tut(lambda: (RS.uniform(-4.5, 4.5), RS.uniform(-5, -1.7)), 800, yuk=yu)
    esya('ev1', -2.75, -3.7, 20, 1.15); esya('ev0', 2.9, -4.1, -22, 1.15); esya('degirmen', .2, -9.2, 0, 1.35, y=.4)
    for x, z, b in ((-4.6, -4.4, 1.5), (.35, -5.0, 1.15), (4.8, -5.4, 1.6), (-1.1, -6.6, 1.3)): agac(x, z, b)
    for x, y, z, b in ((-3.9, 6.6, -14, 1.5), (3.6, 7.0, -15, 1.7)): bulut(x, y, z, b)
    # Turp: kafasında tencere
    esya('turp', -1.28, -.72, 24, 1.28); esya('tencere', -1.28, -.72, 24, 1.28, y=1.07 * 1.28, egik=-.08)
    # Patlıcan samanın arkasında, hasır şapkalı
    esya('patlican', .98, -1.15, -14, 1.28, y=.05); esya('hasir', .98, -1.10, -14, 1.28, y=1.18 * 1.28, egik=-.1)
    esya('saman', .55, -.55, 12, 1.05); esya('saman', 1.38, -.50, -18, 1.05)
    # Biber fıçının ardından bakıyor
    esya('biber', -.14, -1.75, 2, 1.25, y=.42); esya('fici', -.14, -1.15, 0, 1.15); esya('fici', 2.3, -1.4, 0, 1.2)
    kahraman(-.02, 1.55, 196, 1.0, hareket='dur', sn=.4, ek={'kafa': (0, -34, 0), 'govde': (0, -8, 0)})
    lamba(-2.6, 2.4, 3.6, 70, 2.2, '#fff0dc', (0, .8, -.6)); lamba(2.5, 3, -2.5, 60, 1.2, '#ffe9c0', (0, 1, 0))
    kamera((.45, 2.35, 5.3), (.03, .80, -.35), 43, (0, .8, -.4), 4)


def degirmen_son():
    """Değirmenci düşen kalemi geri veriyor"""
    ortam(gunes=(-44, 36), guc=3.5, gun_renk='#ffe4b8', gok=('#8fd0f0', '#fff0d6'))
    ya = lambda x, z: np.hypot(x / 1.5, z - .2) - 1.7
    yu = lambda x, z: .05 * gurultu(x, z, .6) + gecis(-5, -12, z) * 1.3
    zemin(yu, cimen_boya(ya), -11, 11, -16, 5, .07); cim_tut(lambda: (RS.uniform(-4.5, 4.5), RS.uniform(-5, -1.5)), 700, yuk=yu)
    esya('degirmen', -1.9, -4.4, 16, 1.5); esya('ev1', 3.0, -4.8, -20, 1.1)
    for x, z, b in ((-4.6, -4.8, 1.5), (4.4, -6.8, 1.6), (4.7, -3.4, 1.3)): agac(x, z, b)
    for x, y, z, b in ((3.4, 6.8, -14, 1.7), (-.2, 7.8, -16, 1.2)): bulut(x, y, z, b)
    for x, z, y, b, d in ((1.55, -.75, 0, 1.2, 10), (2.05, -.55, 0, 1.15, -14), (1.78, -.70, .50, 1.1, 24), (-1.75, -.9, 0, 1.15, -10), (2.5, -.95, 0, 1.2, 30)): cuval(x, z, b, d, y)
    koylu('degirmenci', .62, -.05, -34, 1.14, bas=(9, -10, 6))
    kahraman(-.55, .42, 46, 1.02, hareket='dur', sn=.4, ek={'kafa': (-14, -6, 8)}, kalem=False)
    kursun_kalem(.155, 1.175, .02, 0, -62, 1.5)
    lamba(2.6, 1.8, 3.4, 55, 2, '#ffe6d0', (0, .8, 0)); lamba(-2.2, 3, -2, 60, 1.2, '#ffe9c0', (0, 1, 0))
    kamera((.05, 1.42, 4.9), (.12, 1.04, 0), 48, (0, .9, .2), 3.2)


def liman_son():
    """Balıkçı başını kaşıyor"""
    ortam(gunes=(-46, 32), guc=3.4, gun_renk='#ffdca8', gok=('#7fc8ee', '#ffe9cc'))
    su = mal('su', .12, cila=.6)
    zemin(lambda x, z: -.42 + .035 * gurultu(x, z, 2.6) + .012 * gurultu(x, z, 8, 1), lambda x, z, y: karis(np.tile(renk('#2f9fd4'), (len(x), 1)), renk('#7fdcf0'), np.clip(gurultu(x, z, 2.6), 0, 1) ** 1.5), -22, 22, -34, 5, .12, su)
    for i in range(24):  # İskele tahtaları
        kut(0, -.03 + RS.uniform(-.008, .008), 2.6 - i * .235, 3.6 + RS.uniform(-.08, .08), .07, .215, ('#d9995c', '#c98850', '#e0a566')[i % 3], .015, m=mal('tahta', .8))
    for z in (-2.6, -.9, .8):
        for s in (-1, 1):
            k = kut(s * 1.72, .12, z, .17, 1.2, .17, '#9a6236', .06)
    esya('fener', 3.6, -10.5, -8, 2.0, y=-.3); esya('kayik', -2.85, -2.1, 28, 1.35, y=-.42); esya('mavna', 3.5, -4.6, -30, 1.2, y=-.42)
    esya('fici', 1.28, -1.55, 0, 1.15); esya('ag', -1.15, -1.5, 14, 1.0); esya('simit', 1.35, -.95, -20, .9)
    esya('kasa', -1.35, -.55, 10, 1.0)
    for x, y, z, b in ((-5.5, 6.0, -24, 2.2), (.5, 8.0, -26, 1.8), (8.5, 5.0, -25, 2)): bulut(x, y, z, b)
    koylu('balikci', .60, -.10, -26, 1.16, bas=(6, -6, 12))
    kahraman(-.55, .42, 40, 1.02, hareket='dur', sn=.4, ek={'kafa': (-10, -4, -10), 'ustKolR': (0, 0, 0)})
    lamba(2.6, 1.8, 3.4, 55, 2, '#ffe6d0', (0, .8, 0)); lamba(-2.2, 3, -2, 60, 1.2, '#ffe0b0', (0, 1, 0))
    kamera((.05, 1.45, 4.9), (.10, 1.04, 0), 48, (0, .9, .2), 3.2)


def _maden(gece=False):
    ortam(gunes=(-40, 40), guc=2.9, gun_renk='#ffd8a0', gok=('#e89a6a', '#ffdca8'), dolgu=.6, golge='#ffd8c4')
    yu = lambda x, z: .05 * gurultu(x, z, .8) + gecis(-3.4, -5.2, z) * (2.2 + .6 * gurultu(x, z, .9)) + gecis(3.2, 6, np.abs(x)) * 1.8
    zemin(yu, lambda x, z, y: karis(karis(np.tile(renk('#f2c48a'), (len(x), 1)), renk('#c98050'), np.clip(.4 + .5 * gurultu(x, z, 2.2), 0, 1)), renk('#8a4a44'), gecis(.4, 1.4, y) * .8), -10, 10, -9, 5, .07)
    for x, z, b in ((-3.1, -1.6, 1.2), (3.2, -2.2, 1.3)): esya('kristal', x, z, RS.uniform(0, 360), b)
    esya('agiz', .3, -3.6, 0, 1.5); esya('komur', 2.5, -2.7, 20, 1.1)


def kazim_sir():
    """Kazım Usta kazanından çıktı: madencilere bedava çorba dağıtmış"""
    _maden()
    esya('kazanacik', .95, -1.35, -8, 1.12)
    koylu('kazim', -.05, -.15, 6, 1.12, bas=(6, 8, -4))
    kahraman(-1.02, .55, 48, .98, hareket='dur', sn=.4, ek={'kafa': (-14, 6, 0)})
    koylu('madenci', 1.55, .45, -40, 1.06)
    for x, z, d in ((.62, .92, 20), (.80, 1.06, -30), (.70, .98, 60)): ekmek(x, .33 + (d > 50) * .09, z, d, 1.1)
    kasa(.70, 1.0, None, 8)
    lamba(2.6, 1.8, 3.4, 60, 2, '#ffe6d0', (0, .8, 0)); lamba(-2.4, 3, -1.6, 60, 1.2, '#ffd8a0', (0, 1, 0)); lamba(1.0, 2.4, -.9, 14, .5, '#ffb050', (0, 1, .3))
    kamera((.12, 1.50, 5.0), (.18, 1.06, 0), 44, (0, .9, .1), 3.5)


def maden_son():
    """Kazım Usta ve Kuruş cumaya hazırlanıyor"""
    _maden()
    esya('vagon', 1.35, -1.0, 74, 1.3)
    for i in range(16): ekmek(1.35 + RS.uniform(-.42, .42), .98 + (i // 6) * .10, -1.0 + RS.uniform(-.28, .28), RS.uniform(0, 360), 1.15, RS.uniform(-.3, .3))
    koylu('kazim', .48, .02, -18, 1.12, bas=(-4, -6, 5))
    kahraman(-.62, .45, 22, 1.02, y=.24, hareket='sevin', sn=.35)
    esya('payanda', -2.4, -2.6, 10, 1.3)
    lamba(2.6, 1.8, 3.4, 60, 2, '#ffe6d0', (0, .8, 0)); lamba(-2.4, 3, -1.6, 70, 1.2, '#ffd8a0', (0, 1, 0))
    kamera((.0, 1.35, 5.0), (.22, 1.04, 0), 49, (0, .9, .2), 3.5)


# ---- Mantar Köyü, Yanardağ Köyü ve son
def mantar_son():
    """Bekçi kulübesinin önünde uyanır gibi yapıyor"""
    ortam(gunes=(-150, 46), guc=.55, gun_renk='#a8c0ff', gok=('#141a44', '#2f3f7c'), dolgu=.42, golge='#6478d8')
    ya = lambda x, z: np.hypot(x / 1.5, z - .2) - 1.75
    yu = lambda x, z: .05 * gurultu(x, z, .6) - gecis(2.9, 3.6, np.hypot(x / 1.35, z + .4)) * .5
    zemin(yu, lambda x, z, y: karis(cimen_boya(ya, ('#d6b6c0', '#a88098'), ('#4f9a5c', '#2f6f58'))(x, z, y), renk('#1f5a86'), gecis(-.18, -.3, y)), -11, 11, -16, 5, .07)
    cim_tut(lambda: (lambda a, r: (np.cos(a) * r * 1.3, np.sin(a) * r - .4))(RS.uniform(3.3, 6.1), RS.uniform(1.95, 2.7)), 420, ('#5fae62', '#2f7a58'), yuk=yu)
    esya('bekciKulubesi', 1.35, -1.75, -14, 1.5)
    esya('mantarEv0', -1.95, -3.1, 22, 1.15); esya('devMantar', 3.0, -3.6, 0, 1.5); esya('devMantar', -.2, -5.4, 40, 1.7); esya('kovukAgac', -4.0, -4.6, 20, 1.5)
    for x, z, b in ((-1.75, -.35, 1.15), (2.55, -.25, 1.2), (.05, -1.75, 1.0)):
        esya('fenerMantari', x, z, RS.uniform(0, 360), b); lamba(x, .95 * b, z + .45, 15, .4, '#ffd98a', (x * .3, .1, z + 1.2))
    for x, z, b in ((-2.35, .15, .9), (2.15, .75, .75), (-1.2, -1.2, .8)): esya('mantarcik', x, z, RS.uniform(0, 360), b)
    esya('kurbaga', -1.45, 1.05, 60, 1.15)
    koylu('bekci', .58, .05, -22, 1.14)
    kahraman(-.62, .45, 44, 1.02, hareket='dur', sn=.4, ek={'kafa': (-14, 4, 6)})
    lamba(2.4, 2.0, 3.4, 62, 2, '#ffdcae', (0, .8, 0)); lamba(-2.6, 2.6, 2.6, 22, 1.8, '#9fb8ff', (0, .9, 0)); lamba(-1.8, 3, -1.8, 60, 1.2, '#8fb4ff', (0, 1, 0))
    kamera((.05, 1.40, 5.1), (.08, 1.08, 0), 46, (0, .9, .2), 3.5)


def ayakkabilar(x, y, z, don=0, boy=1):
    """Bir çift küçük okul ayakkabısı"""
    kok = bpy.data.objects.new('ayakkabilar', None); bpy.context.scene.collection.objects.link(kok)
    ust = skes(.006, sbir(.025, ell((0, .040, .062), (.066, .046, .100)), ell((0, .070, -.045), (.060, .078, .062)), ell((0, .05, .0), (.058, .055, .07))), lambda k: .02 - k[:, 1], lambda k: k[:, 1] - .125, lambda k: ell((0, .125, -.028), (.046, .072, .068))(k) * -1)
    tab = skes(.006, cub((0, 0, -.035), (0, 0, .078), .064, .076, V(1, 1e3, 1)), lambda k: np.abs(k[:, 1] - .014) - .014)
    bant = lambda p: np.maximum(np.maximum(np.abs(np.hypot(p[:, 0], p[:, 1] - .040) - .064) - .007, np.abs(p[:, 2] - .010) - .013), .05 - p[:, 1])
    f = lambda p: np.minimum(np.minimum(ust(p), tab(p)), bant(p))
    toka = lambda p: np.linalg.norm(p - V(.052, .082, .010), axis=1) - .015
    boya = lambda p, n: karis(karis(np.tile(renk('#3f4f9c'), (len(p), 1)), renk('#fff0d0'), gecis(.03, .026, p[:, 1])), renk('#ffd05a'), gecis(.004, .0, toka(p)))
    for s in (-1, 1):
        o = nesne_yont('okul_ayakkabi', lambda p: np.minimum(f(p), toka(p)), (-.10, -.01, -.13), (.10, .16, .19), .0036, boya, mal('rugan', .25, cila=.7))
        koy(o, s * .088, 0, s * .03, s * 7); o.parent = kok
    return koy(kok, x, y, z, don, boy)


def fethi_sir():
    """Fitilhan'ın tacı eridi, içinden Mumcu Fethi çıktı. Yanında sakladığı okul ayakkabıları"""
    ortam(gunes=(-46, 34), guc=2.5, gun_renk='#ffc48a', gok=('#5a2448', '#ff8a4a'), dolgu=.55, golge='#ffb8a8')
    yu = lambda x, z: .03 * gurultu(x, z, 1.2) + gecis(-4.6, -6.5, z) * 1.2
    tas = lambda x, z: np.minimum(.5 - np.abs(((x + (np.floor(z / .62) % 2) * .42) / .84) % 1 - .5), .5 - np.abs((z / .62) % 1 - .5))
    zemin(yu, lambda x, z, y: karis(karis(np.tile(renk('#b8705a'), (len(x), 1)), renk('#8a4a4c'), np.clip(.45 + .5 * gurultu(x, z, 1.8), 0, 1)), renk('#4a2438'), gecis(.07, .03, tas(x, z)) * .8), -10, 10, -9, 5, .05)
    esya('bacaKaya', -2.7, -4.2, 0, 2.3); esya('bacaKaya', 3.6, -5.6, 50, 2.0); esya('tasEv0', 1.0, -4.6, -6, 1.35)
    for x in (-2.15, 2.5): esya('sutun', x, -1.9, 0, 1.35)
    for x in (-1.1, .15, 1.4): esya('bazaltCit', x, -2.35, 0, 1.25)
    kut(1.42, .24, .30, .62, .48, .50, '#8a4a34', .04, don=-10); kut(1.42, .50, .30, .56, .07, .44, '#c9344a', .035, don=-10)
    ayakkabilar(1.42, .53, .32, -62, 1.75)
    for x, z, b in ((-1.75, .1, .30), (-1.98, -.25, .46), (-1.55, -.35, .22), (2.05, -.35, .40), (2.25, .0, .26)):
        o = nesne_yont('mum', sbir(.02, cub((0, .0, 0), (0, .80, 0), .20, .17), *[cub((np.sin(a) * .17, .78, np.cos(a) * .17), (np.sin(a) * .20, .78 - h, np.cos(a) * .20), .04, .05) for a, h in ((.4, .3), (1.7, .16), (2.9, .42), (4.2, .24), (5.4, .36))], ell((0, 0, 0), (.30, .06, .30))), (-.34, -.05, -.34), (.34, 1.02, .34), .012, '#ffe0a0', mal('mum', .35, .2, cila=.4))
        koy(o, x, 0, z, x * 90, b / .55)
        al = top(x, b / .55 * 1.10, z, .055 * b / .3, '#ffb03a', mal('alev', .5), (.75, 1.7, .75)); lamba(x, b / .55 * 1.1 + .1, z + .1, 2.5, .15, '#ffb050', (x * .6, 0, z + .5))
    m = _mal['alev'].node_tree.nodes['Principled BSDF']; m.inputs['Emission Color'].default_value = (*renk('#ffa030'), 1); m.inputs['Emission Strength'].default_value = 2.5
    koylu('fethi', .50, -.02, -16, 1.13)
    kahraman(-.70, .45, 44, 1.02, hareket='dur', sn=.4, ek={'kafa': (-13, 4, -6)})
    lamba(2.6, 1.8, 3.4, 58, 2, '#ffe0c8', (0, .8, 0)); lamba(-2.4, 3, -1.8, 90, 1.2, '#ff8a4a', (0, 1, 0))
    kamera((.12, 1.42, 5.0), (.22, 1.02, 0), 46, (0, .9, .1), 3.5)


def son_sayfa():
    """Defterin son sayfası: Dede bütün borçları yıllar önce silmiş"""
    def yaz(sat):
        sat('Veresiye', -.62, -.65, .20, '#b3283a', 'CENTER')
        for i, (ad, borc) in enumerate((('Değirmenci', '40 çuval'), ('Balıkçı', '11 yıl'), ('Maden', '2.140 ekmek'), ('Gece bekçisi', '312 kahve'), ('Fethi', '1 çift ayakkabı'))):
            z = -.38 + i * .235
            sat(ad, -1.10, z, .160); sat(borc, -.12, z, .150, '#b3283a', 'RIGHT')
            sat('~' * 13, -1.13, z + .012, .165, '#2f8a5a')  # Üstü çizili
        for i, (t, b, h) in enumerate((('Bu borçların hepsini', .152, '#2f3f7a'), ('yıllar önce sildim.', .152, '#2f3f7a'), ('Defteri, kim zor günde,', .138, '#2f3f7a'), ('unutmayayım diye', .150, '#2f3f7a'), ('saklıyorum.', .150, '#2f3f7a'))):
            sat(t, .69, -.50 + i * .205, b, h, 'CENTER')
        sat('Nuri', .88, .62, .21, '#b3283a', 'CENTER', 6)
    _defter(yaz)
    # Gece, tek ışık masadaki mumdan
    bpy.data.lights['gunes'].energy = 1.5; bpy.data.lights['gunes'].color = tuple(renk('#ffb870'))
    lamba(-1.5, 1.9, -.9, 34, .5, '#ffbe6a', (.2, 0, .1))


def para(x, y, z):
    o = nesne_yont('para', lambda p: np.maximum(np.hypot(p[:, 0], p[:, 1]) - .085, np.abs(p[:, 2]) - .010) - .004, (-.1, -.1, -.03), (.1, .1, .03), .0045, lambda p, n: karis(np.tile(renk('#ffcf58'), (len(p), 1)), renk('#d98f1c'), gecis(.006, .002, np.abs(np.hypot(p[:, 0], p[:, 1]) - .066))), mal('metal', .25, cila=.5))
    return koy(o, x, y, z, RS.uniform(-25, 25), 1)


def kuyruk():
    """Cuma sabahı: beş köy dükkânın önünde sırada, en önde gece bekçisi"""
    _dukkan((('CUMA', 1.66, .19), ('günü', 1.50, .15), ('açığız!', 1.34, .17)))
    agac(3.9, -2.2, 1.7); agac(-4.2, -2.4, 1.6)
    koylu('dede', 2.42, .10, -14, 1.12, bas=(-3, 4, 5))
    # ad, yer, yön, boy, paralı elin yeri
    for ad, x, z, d, b, el in (('bekci', 1.55, .55, 14, 1.08, (.31, .80, .34)), ('degirmenci', .82, .85, 20, 1.06, (-.45, 1.02, .16)), ('kazim', .08, 1.25, 24, 1.06, None),
                               ('balikci', -.68, 1.60, 24, 1.04, (.22, 1.10, .16)), ('fethi', -1.42, 2.15, 24, 1.04, (0, .60, .34))):
        koylu(ad, x, z, d, b)
        if el:
            a = np.radians(d); para(x + b * (el[0] * np.cos(a) + el[2] * np.sin(a)), b * el[1], z + b * (el[2] * np.cos(a) - el[0] * np.sin(a)))
    lamba(2.6, 2.4, 6.0, 120, 2.6, '#ffe6d0', (0, .9, 1)); lamba(-3, 3, 1.2, 40, 1.4, '#fff1d8', (0, 1, 1.5))
    kamera((.40, 2.35, 8.9), (.36, 1.42, .4), 52, (.3, 1, 1.6), 8)


def kapanis():
    """Dede ile Kuruş temiz bir sayfa açıyor"""
    _dukkan((('AÇIK', 1.62, .24), ('buyurun', 1.40, .17)))
    koylu('dede', .72, .55, -24, 1.18, bas=(5, -4, 6))
    kahraman(-.42, .85, 30, 1.04, y=.0, hareket='sevin', sn=.35)
    lamba(2.6, 2.2, 3.4, 62, 2.2, '#ffe0c0', (0, .9, 0)); lamba(-3, 3, .2, 30, 1.4, '#fff1d8', (0, 1, .5))
    kamera((.10, 1.50, 5.6), (.30, 1.22, 0), 52, (0, 1, .7), 5)


# ---- Konuşma balonundaki yüzler
def _yuz(hx):
    ortam(gok=(hx, hx), gunes=(-35, 40), guc=2.6, dolgu=.8); lamba(1.6, 2.2, -1.6, 45, 1, '#fff0c8', (0, 1, 0)); lamba(2, 1.4, 2.4, 14, 2, '#ffe6d6', (0, 1, 0))


def yuz_kahraman():
    _yuz('#8cc9f7'); kahraman(0, 0, 14, 1, hareket='dur', sn=.4); kamera((0, .98, 3.0), (0, .95, 0), 78)


def yuz_dede():
    _yuz('#f7c98c'); koylu('dede', 0, 0, 14); kamera((0, 1.24, 3.0), (0, 1.19, 0), 82)


def yuz_kazan():
    _yuz('#ff9a6a'); esya('kazan', 0, 0, 12, 1); kamera((0, 1.35, 6.2), (0, 1.05, 0), 72)


def yuz_kazim():
    _yuz('#f7a08c'); koylu('kazim', 0, 0, 14); kamera((0, 1.34, 3.4), (0, 1.29, 0), 78)


def yuz_degirmenci():
    _yuz('#b8e08c'); koylu('degirmenci', 0, 0, 14); kamera((0, 1.24, 3.0), (0, 1.19, 0), 78)


def yuz_balikci():
    _yuz('#8cdcea'); koylu('balikci', 0, 0, 14); kamera((0, 1.24, 3.0), (0, 1.20, 0), 72)


def yuz_bekci():
    _yuz('#a8b4f0'); koylu('bekci', 0, 0, 14); kamera((.05, 1.36, 3.5), (.05, 1.31, 0), 78)


def yuz_fethi():
    _yuz('#f7b48c'); koylu('fethi', 0, 0, 14); kamera((0, 1.31, 3.2), (0, 1.26, 0), 78)


def yuz_fitilhan():
    _yuz('#ff9a5a'); esya('fitilhan', 0, 0, 12, 1); kamera((0, 1.75, 6.2), (0, 1.62, 0), 80)


def ikon():
    _yuz('#ffb03a'); bpy.context.scene.render.film_transparent = True
    kahraman(0, 0, 14, 1, hareket='dur', sn=.4, ek={'kafa': (0, 0, -5)}); kamera((0, .98, 3.0), (.01, .92, 0), 84)


if __name__ == '__main__':
    import time
    t = time.time(); ad, cik = sys.argv[2:4]
    boy, orn = int((sys.argv + [0] * 3)[4] or 1080), int((sys.argv + [0] * 3)[5] or 96)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = orn; s.cycles.use_denoising = True
    s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.render.resolution_x = s.render.resolution_y = boy; s.render.fps = 30; s.view_settings.view_transform = 'Standard'
    globals()[ad]()
    s.render.filepath = cik; print(ad, 'kuruldu', round(time.time() - t)); bpy.ops.render.render(write_still=True)
    print(ad, 'bitti', round(time.time() - t), 'sn')
