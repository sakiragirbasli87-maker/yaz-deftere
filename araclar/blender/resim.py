"""Duruş verilmiş ayrıntılı modelden tanıtım resmi. CESIT=d python resim.py <klasör> <çıkış.png> <hareket> <saniye> <açı> <uzaklık> <bakış y> <en> <boy> <fon> [kürsü]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import leblebi as L
k, cik, har, sn, aci, uz, by, en, boy, fon = sys.argv[1:11]
bpy.ops.wm.open_mainfile(filepath=f'{k}/poster_{L.CESIT}.blend')
S = bpy.context.scene
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA'):
        bpy.data.objects.remove(o)
L.studyo(int(en), int(boy), int(os.environ.get('SPP', 96)), fon)
if len(sys.argv) > 11:
    L.zemin_yap()
ac = bpy.data.actions[har]
i = bpy.data.objects['leblebi']
i.animation_data.action = ac
if hasattr(ac, 'slots') and len(ac.slots):
    i.animation_data.action_slot = ac.slots[0]
S.frame_set(round(1 + float(sn) * 30))
L.cek(cik, float(aci), .05, float(uz), (0, 0, float(by)))
