"""Yüksek ayrıntılı Kuruş'tan oyuna uygun GLB üretir:
az yüzlü ağ, pişirilmiş renk+gölge ve normal dokusu, iskelet, hareketler.
Kullanım: CESIT=a python oyuna_hazirla.py <yuksek.blend klasörü> <çıkış.glb> [doku boyu]"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from yontma import V, gecis, tutam, nesne, dondur
import leblebi as L

klasor, cikis = sys.argv[1], sys.argv[2]
BOY = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
t0 = time.time()
sure = lambda ad: print(f'{ad}: {time.time() - t0:.0f} sn', flush=True)
bpy.ops.wm.open_mainfile(filepath=klasor + f'/yuksek_{L.CESIT}.blend')
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.device = 'CPU'
S.cycles.use_denoising = False
yuksek = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}


def sec(*os_, etkin=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_:
        o.select_set(True)
    bpy.context.view_layer.objects.active = etkin or os_[0]


# ---- 1. Gölge (AO) köşelere pişer, renkle çarpılır
S.cycles.samples = 24
S.world = S.world or bpy.data.worlds.new('dunya')
S.world.light_settings.distance = .22
# Göz ve kaş yüzde iz bırakmasın: kapanınca altında koyu halka görünmez
gozler = [o for ad, o in yuksek.items() if ad.startswith(('goz_', 'gozIsik', 'kirpik', 'kas_'))]
for o in gozler:
    o.hide_render = True
# Hepsi tek ağda birleşip bir kerede pişer (parça parça pişirmek sahneyi her seferinde baştan kurar)
gorunur = [o for o in yuksek.values() if o not in gozler]
tum = nesne('tum', np.zeros((0, 3)), [])
import bmesh
bm = bmesh.new()
for o in gorunur:
    bm.from_mesh(o.data)
    o.hide_render = True
bm.to_mesh(tum.data); bm.free()
tum.data.shade_smooth()
tum.data.color_attributes.active_color = tum.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
tum.data.materials.append(bpy.data.materials['ten'])
sec(tum)
bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
hepsi = np.empty(len(tum.data.vertices) * 4, 'f4')
tum.data.color_attributes['ao'].data.foreach_get('color', hepsi)
GOLGE, bas = {}, 0
hepsi = hepsi.reshape(-1, 4)
for o in gorunur:
    GOLGE[o.name] = hepsi[bas:bas + len(o.data.vertices), :1]; bas += len(o.data.vertices)
bpy.data.objects.remove(tum)
isil = bpy.data.materials.new('isil')
isil.use_nodes = True
n, l = isil.node_tree.nodes, isil.node_tree.links
n.clear()
kr, em, ck = n.new('ShaderNodeVertexColor'), n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
kr.layer_name = 'son'
l.new(kr.outputs[0], em.inputs[0]); l.new(em.outputs[0], ck.inputs[0])
asil = {ad: o.data.materials[0] for ad, o in yuksek.items()}
for ad, o in yuksek.items():
    d = o.data
    c = np.empty(len(d.vertices) * 4, 'f4')
    d.color_attributes['renk'].data.foreach_get('color', c)
    c, a = c.reshape(-1, 4), np.clip(GOLGE.get(ad, np.ones((len(d.vertices), 1), 'f4')), 0, 1)
    if yuksek[ad] in gozler:
        a = np.ones_like(a)
    if ad == 'disler':
        a = .72 + .28 * a
    a = .5 + .5 * a ** .9
    if ad.startswith(('tutam', 'sac')):  # Oyunun ışığı sarıyı limona kaçırıyor: bal rengine çek
        a = a * np.array([.86, .78, .85])
        c[:, :3] *= a; a = np.ones((len(c), 1))
    c[:, :3] *= np.c_[a ** .85, a, a ** .92]  # Gölge soğuk kahverengiye kaçsın, siyaha değil
    d.color_attributes.new('son', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    d.materials.clear(); d.materials.append(isil)
sure('golge')

# ---- 2. Az yüzlü sürümler
UCGEN = dict(kafa=3600, disler=140, dil=70, kas_R=110, kas_L=110, sac_taban=420, tisort=1250, sort=640, bacak=420, yara_bandi=60, corap=320, ayakkabi=1900, kol=1800,
             onluk=1300, cep=300, torpil_0=150, torpil_1=150, torpil_2=150, bag=1000, dugme_L=70, dugme_R=70, gozluk=1100, gozluk_sapR=110, gozluk_sapL=110, gozluk_bant=110, canta_govde=620, canta_kapak=360, canta_goz=620, canta_dugme=60, canta_halka=130, canta_aski=620,
             defter_kapak=170, defter_sayfa=40, defter_kose=36, defter_etiket=12, defter_fis0=44, defter_fis1=44, kalem=110, burun_bandi=90, kirpik_R=70, kirpik_L=70)
UCGEN = {k: v for k, v in UCGEN.items() if k in yuksek}
EK = dict(onluk=['dikis_onluk'], cep=['dikis_cep'], defter_etiket=['defter_yazi_VER', 'defter_yazi_DEF'], canta_kapak=['canta_dikis_kapak'], canta_goz=['canta_dikis_goz'], sapka=['sapka_manset'])
az = {}
for ad, hedef in UCGEN.items():
    o = yuksek[ad].copy(); o.data = o.data.copy(); o.name = 'az_' + ad
    S.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, hedef / sum(len(p.vertices) - 2 for p in o.data.polygons))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); o.data = me
    az[ad] = o


def sapka_az():
    """İnce kâğıt indirgenince yırtılır; şapkanın hafifi aynı formüllerle doğrudan örülür."""
    v, y = [], []
    def ekle(q):
        v.append(L.SAPKA_R @ V(*q) + L.SAPKA_O); return len(v) - 1
    TAV, n, m = .37, 20, 6
    # Tepe: ön ve arka yaprak
    for yon in (1, -1):
        no = []
        for i in range(n + 1):
            x = -.383 * np.cos(i / n * np.pi)
            tepe = TAV * (1 - abs(x) / .43) + .002
            no.append([ekle((x, -.01 + (tepe + .01) * t, yon * .327 * np.sqrt(max(1 - (x / .385) ** 2, 0)) * (1 - t) ** .72)) for t in np.linspace(0, 1, m + 1) ** .8])
        for i in range(n):
            for j in range(m):
                q = [no[i][j], no[i + 1][j], no[i + 1][j + 1], no[i][j + 1]]
                y.append(q if yon > 0 else q[::-1])
    # Kıvrık kenar: kalınlığı olan halka
    n, no = 36, []
    for i in range(n):
        a = i / n * 2 * np.pi
        ux, uz = np.cos(a), np.sin(a)
        halka = []
        for yk, k in ((-1, 1.019), (0, 1.019), (1, 1.019), (1, .981), (0, .981), (-1, .981)):
            x = .398 * ux
            yy = .046 + yk * (.060 + .006 * np.sin(x * 9))
            t = np.clip(yy / .30, 0, 1)
            halka.append(ekle((x * k, yy, k * uz * (.335 * abs(uz) * (1 - .55 * t) + .012))))
        no.append(halka)
    for i in range(n):
        for j in range(6):
            g = (i + 1) % n
            y.append([no[g][j], no[i][j], no[i][(j + 1) % 6], no[g][(j + 1) % 6]])
    return nesne('az_sapka', v, y)


if 'sapka' in yuksek:
    az['sapka'] = sapka_az()
for i, (yl, en, ka, ol) in enumerate(L.TUTAMLAR):
    q = [p if isinstance(p, np.ndarray) else L.sb(*p) for p in yl]
    v, y, _ = tutam(q, L.KAFA, en, ka, 10, 8, ol, uc=L.UC)
    az[f'tutam_{i:02d}'] = nesne(f'az_tutam_{i:02d}', v, y)
for s in 'RL':
    for ad, k in ((f'goz_{s}', 220), (f'gozIsik_{s}', 90), (f'gozIsik2_{s}', 60)):
        o = yuksek[ad].copy(); o.data = o.data.copy(); o.name = 'az_' + ad; S.collection.objects.link(o)
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k / sum(len(p.vertices) - 2 for p in o.data.polygons)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
        az[ad] = o
for o in az.values():
    o.data.materials.clear()
    for a in list(o.data.color_attributes):
        o.data.color_attributes.remove(a)
    o.data.shade_smooth()
sure('az yüzlü ' + str(sum(len(p.vertices) - 2 for o in az.values() for p in o.data.polygons)) + ' üçgen')

# ---- 3. Açılım: yüz ve defter daha çok yer alır
for ad, o in az.items():
    o.data.uv_layers.new(name='UV')
    sec(o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=np.radians(72 if 'tutam' not in ad else 89), island_margin=.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    # Adaları gerçek boya getir, sonra önemine göre büyüt
    d = o.data
    uv = np.empty(len(d.loops) * 2, 'f4'); d.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    alan3 = sum(p.area for p in d.polygons)
    alan2 = sum(abs(sum(uv[a][0] * uv[b][1] - uv[b][0] * uv[a][1] for a, b in zip(p.loop_indices, list(p.loop_indices)[1:] + [p.loop_start]))) / 2 for p in d.polygons)
    k = {'kafa': 1.35, 'defter_etiket': 2.3, 'defter_fis0': 1.5, 'defter_fis1': 1.5, 'canta_goz': 1.15, 'burun_bandi': 1.7, 'disler': 1.3, 'onluk': 1.15, 'cep': 1.2, 'sac_taban': .5, 'dil': .8, 'defter_sayfa': .8}.get(ad, 1.6 if ad.startswith(('goz_', 'gozIsik')) else 1.1 if ad.startswith('gozluk') else 1)
    d.uv_layers[0].data.foreach_set('uv', (uv * k * np.sqrt(alan3 / max(alan2, 1e-9))).ravel())
sec(*az.values())
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=.0035, margin_method='FRACTION', shape_method='CONCAVE')
bpy.ops.object.mode_set(mode='OBJECT')
sure('açılım')

# ---- 4. Pişirme
renkG = bpy.data.images.new('leblebi_renk', BOY, BOY)
normG = bpy.data.images.new('leblebi_normal', BOY, BOY); normG.colorspace_settings.name = 'Non-Color'
renkG.generated_color = (.8, .55, .4, 1); normG.generated_color = (.5, .5, 1, 1)
mal = bpy.data.materials.new('leblebi')
mal.use_nodes = True
n, l = mal.node_tree.nodes, mal.node_tree.links
b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .62
tr, tn, nm = n.new('ShaderNodeTexImage'), n.new('ShaderNodeTexImage'), n.new('ShaderNodeNormalMap')
tr.image, tn.image = renkG, normG
for o in az.values():
    o.data.materials.append(mal)
for o in bpy.data.objects:
    o.hide_render = True
S.render.bake.use_selected_to_active = True
S.render.bake.use_clear = False
S.render.bake.margin = max(3, BOY // 300)
for tur, dugum, ornek in (('EMIT', tr, 4), ('NORMAL', tn, 4)):
    S.cycles.samples = ornek
    n.active = dugum
    for x in n:
        x.select = x == dugum
    for ad, o in az.items():
        ust = [yuksek[ad]] + [yuksek[e] for e in EK.get(ad, [])]
        for x in ust + [o]:
            x.hide_render = False
        sec(*ust, o, etkin=o)
        pay = .005 if ad == 'kafa' else .004 if ad.startswith(('defter', 'canta', 'gozluk', 'gozIsik', 'yara', 'dugme', 'torpil', 'burun')) else .010
        S.render.bake.cage_extrusion = pay
        S.render.bake.max_ray_distance = pay * 2.4
        bpy.ops.object.bake(type=tur)
        for x in ust + [o]:
            x.hide_render = True
    sure('pişti ' + tur)
l.new(tr.outputs[0], b.inputs['Base Color']); l.new(tn.outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], b.inputs['Normal'])
nm.inputs['Strength'].default_value = 1
renkG.filepath_raw = klasor + f'/leblebi_renk_{L.CESIT}.png'; renkG.file_format = 'PNG'; renkG.save()
if BOY > 1024:
    normG.scale(1024, 1024)
normG.filepath_raw = klasor + f'/leblebi_normal_{L.CESIT}.png'; normG.file_format = 'PNG'; normG.save()

# ---- 5. İskelet
B = lambda p: Vector((float(p[0]), -float(p[2]), float(p[1])))
el = L.BILEK + (L.BILEK - L.DIRSEK) / np.linalg.norm(L.BILEK - L.DIRSEK) * .07
KEMIK = {  # ad: (baş, uç, ebeveyn)
    'kok': ((0, 0, 0), (0, .12, 0), None), 'kalca': ((0, .27, 0), (0, .36, 0), 'kok'), 'govde': ((0, .36, 0), (0, .55, 0), 'kalca'), 'kafa': ((0, .60, -.01), (0, .95, -.01), 'govde'),
    'tepe': ((0, 1.19, -.05), (0, 1.33, -.05), 'kafa'), 'kakul': ((0, 1.12, .12), (.1, 1.02, .28), 'kafa'), 'kasR': ((-.115, .955, .27), (-.115, .955, .32), 'kafa'), 'kasL': ((.12, .975, .27), (.12, .975, .32), 'kafa'),
    'kirpikR': ((-.115, .872, .26), (-.115, .872, .31), 'kafa'), 'kirpikL': ((.115, .872, .26), (.115, .872, .31), 'kafa'), 'sapka': ((0, 1.05, -.02), (0, 1.3, -.02), 'kafa'),
    'gozluk': ((0, .90, .05), (0, .90, .15), 'kafa'),
    'gozR': ((-.115, .868, .24), (-.115, .868, .30), 'kafa'), 'gozL': ((.115, .868, .24), (.115, .868, .30), 'kafa'),
}
for s, y in ((-1, 'R'), (1, 'L')):
    k = V(s, 1, 1)
    KEMIK |= {f'ustKol{y}': (L.OMUZ * k, L.DIRSEK * k, 'govde'), f'altKol{y}': (L.DIRSEK * k, L.BILEK * k, f'ustKol{y}'), f'el{y}': (L.BILEK * k, el * k, f'altKol{y}'),
              f'ustBacak{y}': ((s * .088, .25, 0), (s * .097, .145, .004), 'kalca'), f'altBacak{y}': ((s * .097, .145, .004), (s * .098, .07, -.004), f'ustBacak{y}'), f'ayak{y}': ((s * .098, .07, -.004), (s * .105, .03, .09), f'altBacak{y}')}
ust = L.CANTA_YER + L.CANTA_DON @ V(0, .09, -.03) * L.CANTA_BOY  # Çanta askı halkalarından sallanır
KEMIK['canta'] = (ust, ust + V(0, .12, 0), 'kalca')
ar = bpy.data.armatures.new('iskelet'); isk = bpy.data.objects.new('leblebi', ar); S.collection.objects.link(isk)
sec(isk); bpy.ops.object.mode_set(mode='EDIT')
for ad, (a, u, e) in KEMIK.items():
    k = ar.edit_bones.new(ad); k.head, k.tail = B(a), B(u)
    if e:
        k.parent = ar.edit_bones[e]
bpy.ops.object.mode_set(mode='OBJECT')


def agirlik(ad, p):
    x, y, z = p.T
    W = {}
    y1 = np.ones(len(p))
    def ekle(k, w):
        W[k] = W.get(k, 0) + w
    if ad == 'kafa':
        g = gecis(.665, .60, y); ekle('govde', g); ekle('kafa', 1 - g)
    elif ad in ('kas_R', 'kas_L'):
        ekle('kas' + ad[-1], y1)
    elif ad.startswith('kirpik'):
        ekle('kirpik' + ad[-1], y1)
    elif ad == 'sapka':
        ekle('sapka', y1)
    elif ad.startswith('gozluk'):
        ekle('gozluk', y1)
    elif ad.startswith('goz'):
        ekle('goz' + ad[-1], y1)
    elif ad.startswith('tutam'):
        i = int(ad[-2:])
        kk = 'tepe' if i in TEPE else 'kakul' if i in KAKUL else None
        if kk:
            d = p - (V(0, 1.17, -.05) if kk == 'tepe' else V(0, 1.10, .10))
            g = (gecis(.14, .34, np.linalg.norm(d, axis=1)) * .2) if L.CESIT == 'c' else gecis(.03, .17, np.linalg.norm(d, axis=1)) * (1 if kk == 'tepe' else .8)
            ekle(kk, g); ekle('kafa', 1 - g)
        else:
            ekle('kafa', y1)
    elif ad in ('disler', 'dil', 'sac_taban', 'kalem', 'burun_bandi'):
        ekle('kafa', y1)
    elif ad.startswith(('defter', 'canta')) and ad != 'canta_aski':
        ekle('canta', y1)
    elif ad in ('kol', 'tisort'):
        for s, t in ((-1, 'R'), (1, 'L')):
            m = x * s > 0
            q = p * V(s, 1, 1) - L.OMUZ
            d = L.BILEK - L.OMUZ; u = np.linalg.norm(d); h = (q @ d / u) / u
            omuz = gecis(-.12, .16, h) * m
            dir_, bil = gecis(.40, .60, h), gecis(.93, 1.06, h)
            if ad == 'tisort':
                omuz *= gecis(.40, .47, y); dir_ = dir_ * 0; bil = bil * 0
            else:
                omuz = m * 1.
            ekle('ustKol' + t, omuz * (1 - dir_)); ekle('altKol' + t, omuz * dir_ * (1 - bil)); ekle('el' + t, omuz * dir_ * bil)
        top_ = sum(W.values())
        g = gecis(.33, .42, y)
        ekle('govde', (1 - top_) * g); ekle('kalca', (1 - top_) * (1 - g))
    elif ad in ('sort', 'bacak', 'corap', 'ayakkabi', 'yara_bandi'):
        for s, t in ((-1, 'R'), (1, 'L')):
            m = gecis(-.02, .02, x * s) if ad == 'sort' else (x * s > 0) * 1.
            bac = gecis(.275, .205, y) if ad == 'sort' else y1
            diz = gecis(.165, .125, y) if ad != 'sort' else 0 * y
            ay = gecis(.105, .075, y) if ad in ('corap', 'bacak') else y1 if ad == 'ayakkabi' else 0 * y
            ekle('ustBacak' + t, m * bac * (1 - diz) * (1 - ay)); ekle('altBacak' + t, m * bac * diz * (1 - ay)); ekle('ayak' + t, m * bac * ay)
        ekle('kalca', np.clip(1 - sum(W.values()), 0, 1))
    else:  # önlük, cep, torpil, askı, düğme
        g = gecis(.33, .42, y)
        et = gecis(.27, .17, y) * .42 * gecis(-.05, .08, z) if ad in ('onluk', 'cep') else 0 * y
        for s, t in ((-1, 'R'), (1, 'L')):
            ekle('ustBacak' + t, et * gecis(-.07, .07, x * s))
        top_ = sum(W.values())
        ekle('govde', (1 - top_) * g); ekle('kalca', (1 - top_) * (1 - g))
    return W


TEPE = [i for i, tt in enumerate(L.TUTAMLAR) if isinstance(tt[0][0], np.ndarray)]
KAKUL = [0, 1, 2] if L.CESIT == 'a' else []
def bagla(ad, o):
    v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
    p = np.c_[v[:, 0], v[:, 2], -v[:, 1]]
    for k, w in agirlik(ad, p).items():
        g = o.vertex_groups.new(name=k)
        w = np.asarray(w, float) * np.ones(len(p))
        for i in np.nonzero(w > .004)[0]:
            g.add([int(i)], float(w[i]), 'REPLACE')


for ad, o in az.items():
    bagla(ad, o)
for ad in ('kafa', 'disler', 'dil'):  # Yalnız bu parçalar ağızla birlikte oynar
    if ad in az:
        az[ad].vertex_groups.new(name='AGIZ').add(range(len(az[ad].data.vertices)), 1, 'REPLACE')
sec(*az.values(), etkin=az['kafa'])
bpy.ops.object.join()
govde = bpy.context.object; govde.name = govde.data.name = 'leblebi_govde'
govde.parent = isk
govde.modifiers.new('iskelet', 'ARMATURE').object = isk
for a in list(govde.data.color_attributes):
    govde.data.color_attributes.remove(a)

# Üzgün ağız: köşeler aşağı iner, ağız biraz kapanır
govde.shape_key_add(name='Temel')
uz = govde.shape_key_add(name='uzgun')
ag = govde.vertex_groups['AGIZ'].index
for i, q in enumerate(govde.data.vertices):
    if not any(g.group == ag for g in q.groups):
        continue
    x, y, z = q.co.x, q.co.z, -q.co.y
    u = (x - L.AGIZ_X) / L.AGIZ_W
    w = gecis(1.6, .95, abs(u)) * (gecis(.082, .040, y - L.AGIZ_Y) if y > L.AGIZ_Y else gecis(.12, .075, L.AGIZ_Y - y)) * gecis(.10, .17, z) * (y < .95)
    if w > 0:
        orta = L.AGIZ_Y - .010
        yy = orta + (y - orta) * (1 - .5 * w)
        uz.data[i].co = Vector((L.AGIZ_X + (x - L.AGIZ_X) * (1 - .16 * w), -z, yy + w * (.010 - (L.YUKSEL + .014) * min(u * u, 1.0) - L.EGIM * (x - L.AGIZ_X))))

# ---- 6. Hareketler: açı fonksiyonları karelere yazılır
FPS = 30
S.render.fps = FPS
for pb in isk.pose.bones:
    pb.rotation_mode = 'QUATERNION'
DUR = isk.data.bones


def poz(pb, rx=0, ry=0, rz=0, tx=0, ty=0, tz=0, olcek=None):
    """Oyun eksenlerinde (derece): rx öne eğ (+), ry sola dön, rz yana yat."""
    G = Quaternion((0, 0, 1), np.radians(ry)) @ Quaternion((1, 0, 0), np.radians(rx)) @ Quaternion((0, -1, 0), np.radians(rz))
    R = DUR[pb.name].matrix_local.to_quaternion()
    pb.rotation_quaternion = R.inverted() @ G @ R
    pb.location = R.inverted() @ Vector((tx, -tz, ty))
    pb.scale = olcek or (1, 1, 1)


sin, pi = np.sin, np.pi
# Dinlenme duruşu: sağ kol yanda, sol kol çantanın arkasında
TEMEL = dict(ustKolR=dict(rz=28, rx=8), altKolR=dict(rx=-22, rz=-8), elR=dict(rz=-6), ustKolL=dict(rz=-13, rx=20), altKolL=dict(rx=-20, rz=6), elL=dict(rz=6))


def kare(f, durum):
    for pb in isk.pose.bones:
        d = {**TEMEL.get(pb.name, {})}
        for k, v in durum.get(pb.name, {}).items():
            d[k] = v if k == 'olcek' else d.get(k, 0) + v
        poz(pb, **d)
        for y in ('rotation_quaternion', 'location', 'scale'):
            pb.keyframe_insert(y, frame=f)


def kirp(t, anlar):
    k = min((abs(t - a) for a in anlar), default=9)
    return max(.08, float(gecis(.02, .085, k)))


def goz(o):
    # goz kemiği öne bakar: yerel z yukarı
    return {'gozR': dict(olcek=(1, 1, o)), 'gozL': dict(olcek=(1, 1, o)), 'kirpikR': GIZLI, 'kirpikL': GIZLI}


GIZLI, GOZ_YOK, ACIK_ = dict(olcek=(.01, .01, .01)), dict(olcek=(.02, .02, .02)), dict(olcek=(1, 1, 1))


def yay(sag=True, sol=True):
    """Gözler mutlu yay olur."""
    d = goz(1)
    if sag:
        d |= {'gozR': GOZ_YOK, 'kirpikR': ACIK_}
    if sol:
        d |= {'gozL': GOZ_YOK, 'kirpikL': ACIK_}
    return d


def dur(t):
    n_ = sin(t / 3.2 * 2 * pi)
    b = sin(t / 3.2 * 2 * pi - .6)
    bak = gecis(1.1, 1.3, t) * gecis(2.5, 2.3, t)
    g = yay(sol=False) if L.CESIT == 'c' and 1.35 < t < 2.3 else goz(kirp(t, (.55, 1.12, 2.75)))
    return dict(govde=dict(rx=1.2 * n_, ty=.004 * n_), kalca=dict(ty=-.003 * n_, rz=1.2), kafa=dict(rx=-2 + 1.6 * b, ry=-4 + 16 * bak, rz=3 - 5 * bak), tepe=dict(rx=3 * b, rz=2 * n_ - 5 * bak), kakul=dict(rx=1.5 * b),
                ustKolR=dict(rz=-2.5 * n_), altKolR=dict(rx=3 * b), ustKolL=dict(rz=2.5 * n_), altKolL=dict(rx=3 * b), canta=dict(rz=.8 * n_), kasL=dict(ty=.010 * bak), kasR=dict(ty=-.003 * bak), ustBacakR=dict(rz=-1.2), ustBacakL=dict(rz=-1.2), **g)


def yuru(t, T=.56):
    a = t / T * 2 * pi
    s, c = sin(a), np.cos(a)
    b = abs(np.cos(a))
    d = dict(kalca=dict(ty=.028 * b - .006, ry=-7 * s, rz=3 * s), govde=dict(rx=9, ry=13 * s, rz=-3 * s), kafa=dict(rx=-7 + 2.5 * np.cos(2 * a), ry=-5 * s, rz=2 * s), sapka=dict(ty=.010 + .010 * np.cos(2 * a + 1.2), rx=2 * np.cos(2 * a)), tepe=dict(rx=-14 + 12 * np.cos(2 * a + .8)), kakul=dict(rx=5 * np.cos(2 * a + .5)),
             ustKolR=dict(rx=-46 * s), altKolR=dict(rx=-34 - 10 * s), ustKolL=dict(rx=30 * s + 4, rz=-3), altKolL=dict(rx=-18 + 10 * s), canta=dict(rx=-7 - 8 * s, rz=5 * np.cos(a - .7) - 3, ty=.006 * np.cos(2 * a + 1.4)), **goz(1))
    for y, f in (('L', 0), ('R', pi)):
        k, h = sin(a + f), np.cos(a + f)
        d['ustBacak' + y] = dict(rx=-44 * k)
        d['altBacak' + y] = dict(rx=max(0, h) * 58 + 6)
        d['ayak' + y] = dict(rx=-22 * max(0, k) + 24 * max(0, -k) - 6)
    return d


def sevin(t, T=.8):
    a = t / T
    z = max(0, sin((a - .22) / .62 * pi)) if .22 < a < .84 else 0
    e = float(gecis(.0, .13, a) * gecis(.30, .20, a) + gecis(.82, .88, a) * gecis(1.0, .9, a))  # çömelme
    s_ = sin(a * 2 * pi)
    d = dict(kalca=dict(ty=.23 * z - .035 * e, ry=0), govde=dict(rx=10 * e - 7 * z, rz=3 * s_), kafa=dict(rx=8 * e - 16 * z, rz=6 * s_), tepe=dict(rx=26 * e - 24 * z), kakul=dict(rx=8 * e - 10 * z),
             ustKolR=dict(rz=-80 - 14 * z + 30 * e, rx=-14), altKolR=dict(rx=10, rz=-16 - 20 * sin(a * 4 * pi)), ustKolL=dict(rz=65 + 14 * z - 30 * e, rx=-26), altKolL=dict(rx=8, rz=2 + 20 * sin(a * 4 * pi)), canta=dict(rx=-16 * z + 6 * e, rz=-9 * z + 5 * s_, ty=.022 * max(0, sin((a - .36) / .5 * pi)) if .36 < a < .86 else 0),
             kasR=dict(ty=.012), kasL=dict(ty=.012), gozluk=dict(ty=.016 * max(0, sin((a - .34) / .5 * pi)) if .34 < a < .84 else 0, rz=2.5 * s_), sapka=dict(ty=.085 * max(0, sin((a - .34) / .56 * pi)) if .34 < a < .90 else 0, rz=5 * s_), **(yay() if .16 < a < .92 else goz(1)))
    for y, i in (('L', 1), ('R', -1)):
        d['ustBacak' + y] = dict(rx=-26 * e - (34 if i > 0 else 6) * z, rz=10 * i * z)
        d['altBacak' + y] = dict(rx=46 * e + (58 if i > 0 else 34) * z)
        d['ayak' + y] = dict(rx=-20 * e + 20 * z)
    return d


def uzul(t, T=2.8):
    n_ = sin(t / T * 2 * pi)
    ic = max(0, sin(t / T * 4 * pi)) ** 6  # iç çekme
    return dict(kalca=dict(ty=-.012), govde=dict(rx=13 + 1.5 * n_ - 4 * ic, ty=.006 * ic), kafa=dict(rx=7 + 2 * n_, rz=5 + 2 * n_, ry=5 * n_), sapka=dict(rz=-2), tepe=dict(rx=22 + 3 * n_), kakul=dict(rx=6), ustKolR=dict(rz=8, rx=-14 + 2 * n_), altKolR=dict(rx=12),
                ustKolL=dict(rz=-5, rx=-26 + 2 * n_), altKolL=dict(rx=10), canta=dict(rx=-9), kasR=dict(rz=17, ty=.004), kasL=dict(rz=-17, ty=.006), ustBacakR=dict(rz=3, ry=10), ustBacakL=dict(rz=-3, ry=-10), **goz(min(.80, kirp(t, (.9, 1.05)))))


def bayil(t, T=1.1):
    a = float(gecis(.12, .62, t)); z = max(0, sin(min(t / .5, 1) * pi))
    son = max(0, sin((t - .62) / .3 * pi)) if .62 < t < .92 else 0
    return dict(kok=dict(rx=-84 * a + 7 * son, ty=.10 * z + .075 * a, tz=.12 * a), kafa=dict(rx=-10 * z + 10 * a, rz=10 * a), ustKolR=dict(rz=-66 * a), ustKolL=dict(rz=52 * a), canta=dict(rx=-14 * z, rz=-10 * a), ustBacakR=dict(rz=-14 * a, rx=-40 * z),
                ustBacakL=dict(rz=14 * a, rx=-26 * z), tepe=dict(rx=-20 * z), **goz(max(.08, 1 - a)))


govde.vertex_groups.remove(govde.vertex_groups['AGIZ'])
isk.animation_data_create()
for ad, f, T in (('dur', dur, 3.2), ('yuru', yuru, .56), ('sevin', sevin, .8), ('uzul', uzul, 2.8), ('bayil', bayil, 1.1)):
    ac = bpy.data.actions.new(ad); ac.use_fake_user = True
    isk.animation_data.action = ac
    adet = round(T * FPS)
    for i in range(adet + 1):
        t = i / adet * T
        kare(1 + t * FPS, f(t))
    sure('hareket ' + ad)
isk.animation_data.action = bpy.data.actions['dur']
S.frame_set(1)

# ---- 7. Çıkış
for g in (renkG, normG):
    g.pack()
# Tanıtım resimleri için: ayrıntılı model aynı iskelette, kendi malzemeleriyle
ust_ad = {e: k for k, v in EK.items() for e in v}
for ad, o in yuksek.items():
    o.hide_render = False
    o.data.materials.clear(); o.data.materials.append(asil[ad])
    bagla(ust_ad.get(ad, ad), o)
    o.parent = isk
    o.modifiers.new('iskelet', 'ARMATURE').object = isk
govde.hide_render = True
bpy.ops.wm.save_as_mainfile(filepath=klasor + f'/poster_{L.CESIT}.blend')
sure('poster')
sec(isk, govde, etkin=isk)
bpy.ops.export_scene.gltf(filepath=cikis, use_selection=True, export_yup=True, export_animation_mode='ACTIONS', export_image_format='WEBP', export_image_quality=84,
                          export_morph_normal=False, export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=False)
sure('bitti ' + str(os.path.getsize(cikis) // 1024) + ' KB')
