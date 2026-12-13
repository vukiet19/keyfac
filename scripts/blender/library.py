"""Generate the editable part library in Blender. Model in mm, export in meters.
The objects are independent templates, all centered on their mating datums.
The generated blend is a working file with a separate collection for each family.
"""
from pathlib import Path
import bpy
import bmesh
import math
import json
from math import sin, cos, pi, tan

ROOT = Path(__file__).resolve().parents[2]
DATA = json.loads((ROOT/'.audit/inputs.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'MILLIMETERS'


def collection(name):
    global folder
    folder = bpy.data.collections.new(name)
    scene.collection.children.link(folder)


def mesh(name, verts, faces, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    assert not data.validate(), name
    if smooth:
        for face in data.polygons:
            face.use_smooth = True
    obj = bpy.data.objects.new(name, data)
    folder.objects.link(obj)
    return obj


def outline(w, d, r, n=6, spans=1):
    # Consistent topology for lofting. Extra edge samples preserve the dish.
    r = min(w/2-.001, d/2-.001, r)
    out = []
    for j, (a, b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        cx, cy = a*(w/2-r), b*(d/2-r)
        for k in range(n+1):
            t = pi*(j+k/n)/2
            x, y = cx+r*cos(t), cy+r*sin(t)
            out.append((x,y))
        for k in range(1,spans):
            out.append((x if j%2 else x*(1-2*k/spans),y*(1-2*k/spans) if j%2 else y))
    return out


def loft(name, rings, smooth=False, loop=False):
    m = len(rings[0])
    assert all(len(r)==m for r in rings)
    faces = []
    for j in range(len(rings) if loop else len(rings)-1):
        a,b = j*m, ((j+1)%len(rings))*m
        for i in range(m):
            k = (i+1)%m
            faces.append((a+i,a+k,b+k,b+i))
    if not loop:
        faces += [tuple(reversed(range(m))),tuple(range(b,b+m))]
    return mesh(name, [v for r in rings for v in r], faces, smooth)


def ring(w,d,r,z,x=0,y=0,n=6):
    return [(x+u,y+v,z) for u,v in outline(w,d,r,n)]


def block(name, w,d,h,x=0,y=0,z=0,r=.1):
    return loft(name, [ring(w,d,r,z+a*h/2,x,y) for a in (-1,1)])


def apply(obj, mod):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def cut(obj, cutter):
    op = obj.modifiers.new('Machine opening','BOOLEAN')
    op.operation = 'DIFFERENCE'
    op.solver = 'EXACT'
    op.object = cutter
    apply(obj,op)
    bpy.data.objects.remove(cutter,do_unlink=True)
    assert len(obj.data.polygons)>0, obj.name


def finish(obj, size=.09):
    mod = obj.modifiers.new('Edge break','BEVEL')
    mod.width = size
    mod.segments = 3
    mod.limit_method = 'ANGLE'
    mod.angle_limit = .5
    mod.harden_normals = True
    apply(obj,mod)
    for face in obj.data.polygons:
        face.use_smooth = True
    normal = obj.modifiers.new('Face weighted normals','WEIGHTED_NORMAL')
    normal.keep_sharp = True
    apply(obj,normal)
    return obj


def port(name,w,h,depth,r,x,y,z):
    obj = block(name,w,h,depth,r=r)
    for v in obj.data.vertices:
        u,t,q = v.co
        v.co = (x+u,y-q,z+t)
    obj.data.update()
    return obj


def enclosure(kit, cfg):
    w,d,r = cfg['w'],cfg['d'],cfg['radius']
    a,b = cfg['inside']
    top = block('rim_'+kit,w,d,7.8,z=10.13,r=r)
    cut(top,block('pocket',a,b,14,z=10,r=min(1.8,r*.68)))
    low_port = kit.endswith('cu') or kit in ('nut','zen65','neo60core','sk71','aurora')
    if not low_port:
        cut(top,port('slot',12.5,5.15,54,2.42,cfg['port'],d/2,9.65))
    finish(top,.42 if kit not in ('tofu','neo65') else .21)
    # A shallow chamfer above the lower case seam. The rear is thicker.
    lower = loft('base_'+kit,[
        [(x,y,.28-(y+d/2)*tan(cfg['angle'])) for x,y in outline(w-5,d-5,max(r-1,.75))],
        ring(w-1.8,d-1.8,r,4.92),
        ring(w-1.8,d-1.8,r,5.68)
    ])
    if low_port:
        # Rear connector sits in the lower wedge below the case seam.
        cut(lower,port('slot',11.4,5,48,2.35,cfg['port'],d/2,.2))
    if kit == 'hollow':
        # Open truss with alternating joints along the spine. Leave the perimeter
        # continuous at both ends where the wall meets the base.
        for sign in (-1, 1):
            for i in range(5):
                x = (i-2)*53
                dx = 12 if i%2 == 0 else -12
                polygon = [(x-24,sign*43),(x+24,sign*43),
                           (x+24+dx,sign*2.5),(x-24-dx,sign*2.5)]
                if sign>0:
                    polygon.reverse()
                cut(lower,loft('bay',[[(a,b,z) for a,b in polygon] for z in (-25,10)]))
            for i in range(4):
                x = (i-1.5)*53
                cut(lower,block('slot',35,10,4,x,sign*(d/2-2),2,1))
    finish(lower,.28)


def cap(profile, row, height, space=False):
    # A rounded skirt, rolled rim, continuous dish and hollow underside.
    spherical = profile not in ('cherry','oem','aca')
    uniform = profile in ('dsa','xda','mog','mao')
    shoulder = {'cherry':2.35,'oem':2.48,'sa':2.24,'dsa':2.13,'xda':1.51,
                'aca':2.22,'asa':2.28,'asalow':1.91,'gk7':2.57,'mog':2.42,'mao':1.89,'mda':1.83}[profile]
    angles = [6,4,6,-3,-8,-8] if profile == 'aca' else [7,3,-1,-6,-6]
    slope = 0 if uniform or space else angles[row] * pi/180
    radius = {'mog':5.65,'mao':3.65,'gk7':1.22}.get(profile,2.55 if spherical else 1.36)
    def surf(x,y):
        if profile=='mog':
            return height-.84*((x/7)**2+(y/7)**2)
        if profile=='mao' and not space:
            ears=max(0,(abs(x)-2.7)/4)*max(0,y/6)
            return height+1.55*ears+.45*((x/7)**2+(y/7)**2-1)
        if space:
            return height-.63*(y/7)**2
        return height+y*tan(slope)+(.74 if spherical else .89)*((x/7)**2+((y/7)**2 if spherical else 0)-1)
    def rr(inset, rad, z, t=0):
        span = 18.05-inset*2
        return [(x,y,z+t*surf(x,y)) for x,y in outline(span,span,rad,5,6)]
    rings = [rr(shoulder+1.11,radius*.68,-1.55,1),
             rr(shoulder+.84,radius*.72,-1.84,1),
             rr(1.44,1.1,.24),rr(1.26,1.14,.04),
             rr(.23,1.19,.01),rr(.02,1.19,.19),rr(0,1.2,.43),
             rr(shoulder*.67,radius*.86,0,.74),rr(shoulder-.46,radius,-.59,1),
             rr(shoulder-.24,radius,-.21,1),rr(shoulder,radius,-.045,1),
             rr(shoulder+.23,radius,0,1)]
    if profile=='mog':
        rings[2:9]=[rr(1.6,5,.24),rr(1.3,5.2,.04),rr(.24,5.6,.01),rr(.03,5.8,.21),
                    rr(0,5.9,1),rr(.26,6,.0,.54),rr(1.15,6,-1,1)]
    # Close the crown with a regular fan to avoid a dense, near-zero-radius
    # ring at the center of each cap.
    for i in range(1,6):
        rings.append(rr(shoulder+.23+(8.94-shoulder-.23)*i/6,radius*(1-i/7),0,1))
    name = 'cap_'+profile+'_'+('space' if space else str(row))
    obj = loft(name,rings,True)
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    bm.faces[-2].smooth=False
    result=bmesh.ops.poke(bm, faces=[bm.faces[-1]], center_mode='MEAN')
    result['verts'][0].co = (0,0,surf(0,0))
    for f in result['faces']:
        f.smooth=True
    bm.to_mesh(obj.data)
    bm.free()
    if profile == 'aca':
        # Use the overall skirt-to-highest-point dimension on the product chart.
        low = min(v.co.z for v in obj.data.vertices)
        high = max(v.co.z for v in obj.data.vertices)
        for vertex in obj.data.vertices:
            vertex.co.z = (vertex.co.z-low)*height/(high-low)
        obj.data.update()


def cross(name,z,h,arm=4.05,bar=1.18):
    pts=[]
    for j in range(4):
        t=pi*j/2
        for u,v in [(arm/2,-bar/2),(arm/2,bar/2),(bar/2,bar/2)]:
            pts.append((u*cos(t)-v*sin(t),u*sin(t)+v*cos(t)))
    return loft(name,[[(x,y,z+s*h/2) for x,y in pts] for s in (-1,1)])


def switch():
    # Coordinate zero at the plate. Core MX dimensions come from the archived drawing.
    cover=loft('mx_cover',[ring(15.6,15.6,.46,.38),ring(15.6,15.6,.46,1.17),
                           ring(13.66,13.66,.64,1.27),ring(10.64,10.64,.7,5.15)])
    cut(cover,block('bottom_void',11.65,11.65,5,z=.31,r=.38))
    cut(cover,block('guide',7.22,6.36,12,z=4,r=.34))
    cut(cover,block('led',5.74,2.72,4.04,y=-6.56,z=1.61,r=.32))
    for x in [-5,5]:
        for y in [-4.5,4.5]:
            cut(cover,block('clip',2.18,1.6,4,x,y,1.41,.21))
    finish(cover,.09)
    chassis=loft('mx_lower',[ring(12.64,12.64,.44,-5),ring(13.86,13.86,.34,-3.62),
                             ring(13.86,13.86,.34,-.14),ring(15.54,15.54,.38,0),
                             ring(15.54,15.54,.38,.41)])
    cut(chassis,block('hollow',11.58,11.58,7,z=-.41,r=.75))
    for s in [-1,1]:
        cut(chassis,block('notch',3.4,1.24,3.28,x=5.9*s,z=-1.45,r=.15))
    finish(chassis,.108)
    finish(cross('mx_stem',6.95,3.6),.106)
    finish(block('mx_slider',6.63,5.81,4.1,z=3.14,r=.34),.14)
    guard=block('box_guard',6.05,5.72,3.44,z=6.92,r=1.12)
    cut(guard,block('inner',5.12,4.82,5,z=6.92,r=.7))
    finish(guard,.085)
    socket=block('socket',5.61,5.61,4.4,z=2.36,r=2.65)
    cut(socket,cross('mount',2.22,6,4.18,1.28))
    finish(socket,.08)
    bezel=port('usb_shell',9.36,3.55,2.2,1.76,0,0,0)
    cut(bezel,port('seat',8.74,2.93,3,1.46,0,0,0))
    finish(bezel,.052)


for key,cfg in DATA['cases'].items():
    collection('Kit '+key)
    enclosure(key,cfg)
for key,v in DATA['profileHeights'].items():
    collection('Profile '+key)
    for row in ([2] if key in ('dsa','xda','mog','mao') else range(5)):
        cap(key,row,DATA['acaHeights'][row] if key=='aca' else v*19.05+[1.08,.36,0,.29,.29][row])
    if key == 'aca':
        cap(key,5,DATA['acaHeights'][5])
    cap(key,4,DATA['acaHeights'][5] if key=='aca' else v*19.05+.36,True)
collection('Mechanical parts')
switch()
for obj in scene.objects:
    # Resolve concave faces and interior loops at full millimeter precision.
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4],ngon_method='EAR_CLIP')
    bm.to_mesh(obj.data)
    bm.free()
    for vertex in obj.data.vertices:
        vertex.co *= .001
    obj.data.update()
scene.render.engine='CYCLES'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'.audit/Keyfac.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/library.glb'),export_format='GLB',
    export_yup=True, export_materials='NONE', export_normals=True,export_texcoords=False,
    export_animations=False,export_cameras=False,export_lights=False)
print('Model count',len(scene.objects))
