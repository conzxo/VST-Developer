# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# make_instrument.py: a whole 49-key keyboard instrument in 3D, rendered as plates a web page plays at once. Tall tapered
# knobs, a tall ribbed fader, faceted wheels in a raised plate, keys 20 mm below the panel that hang past the body,
# raised logos, a close camera. The names and artwork on it are placeholders: put your own there.
#
#   blender -b -noaudio -P make_instrument.py -- <out_dir> [up|w0|w1|b|btn]
#     up   everything at rest, and the control map (instrument.json)
#     w0   every even white key down   w1  every odd white key down: a pressed key then shows its neighbor's wall
#     b    every black key down        btn every button down
# Each pass writes <out_dir>/<pass>.png, all at the same size; the map is in that size's pixels.
# Env: KIT_PCT (render size, percent of 3840 x 1800), KIT_SAMPLES, KIT_CROP="x0,y0,x1,y1" (0..1 from the top left, for
# close-up tests), KIT_LOOK and KIT_EXP (the AgX look and exposure), KIT_MAP_ONLY (write the map, render nothing),
# KIT_FONT_DIR (where Arial, Arial Bold and Arial Black are read from at render time; never shipped).
# Knob bodies are round, so they are baked and the page paints their pointers. The page also draws the screen's content
# and the LEDs.
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT, PASS = os.path.abspath(ARGS[0]), (ARGS[1] if len(ARGS) > 1 else "up")
os.makedirs(OUT, exist_ok=True)
PCT, SAMPLES = int(os.environ.get("KIT_PCT", 100)), int(os.environ.get("KIT_SAMPLES", 128))
CROP = os.environ.get("KIT_CROP")
TILT = math.radians(13)
W, H = 760.0, 330.0
PW_PX, PH_PX = 3840, 1800
DIST, LENS = 100.0, 42.0   # close, so tall parts lean away from the center of the picture as they do in a photo
FD = os.environ.get("KIT_FONT_DIR", "/System/Library/Fonts/Supplemental/")


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def R(x, y, z=0.0):
    return Vector(((x - W / 2) / 10.0, (H / 2 - y) / 10.0, z))


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mesh_data(name, bm, smooth=True, sharp=35):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    if smooth:
        me.set_sharp_from_angle(angle=math.radians(sharp))
    return me


def mesh_obj(name, bm, smooth=True, sharp=35):
    return link(bpy.data.objects.new(name, mesh_data(name, bm, smooth, sharp)))


def loft_bm(rings):
    bm = bmesh.new()
    vs = [[bm.verts.new((x, y, z)) for x, y in pts] for pts, z in rings]
    n = len(rings[0][0])
    for a, b in zip(vs, vs[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(vs[0])))
    bm.faces.new(vs[-1])
    return bm


def loft(name, rings, smooth=True):
    return mesh_obj(name, loft_bm(rings), smooth)


def prism(name, pts, z0, z1, smooth=True):
    return loft(name, [(pts, z0), (pts, z1)], smooth)


def extrude_x(name, prof, x0, x1, smooth=True, sharp=35):
    # a (y mm, z) outline swept across x, for anything that is one section along its width
    bm = bmesh.new()
    a = [bm.verts.new((R(x0, y).x, R(0, y).y, z)) for y, z in prof]
    b = [bm.verts.new((R(x1, y).x, R(0, y).y, z)) for y, z in prof]
    n = len(prof)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    return mesh_obj(name, bm, smooth, sharp)


def rrect(x0, y0, x1, y1, r, n=8):
    out = []
    for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def bevel(ob, width, segs=3, harden=True, limit=50):
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width, m.segments, m.limit_method, m.angle_limit = width, segs, "ANGLE", math.radians(limit)
    m.harden_normals = harden
    return ob


def cut(ob, cutter):
    cutter.hide_render = True
    m = ob.modifiers.new("cut_" + cutter.name, "BOOLEAN")
    m.operation, m.solver, m.object = "DIFFERENCE", "EXACT", cutter


def aim(ob, target, up=(0, 1, 0)):
    z = (ob.location - Vector(target)).normalized()
    x = Vector(up).cross(z)
    if x.length < 1e-4:
        x = Vector((1, 0, 0))
    x.normalize()
    ob.rotation_euler = Matrix((x, z.cross(x), z)).transposed().to_euler()


def put(ob, m):
    ob.data.materials.append(m)
    return ob


def rect_w(x0, y0, x1, y1):
    a, b = R(x0, y1), R(x1, y0)
    return a.x, a.y, b.x, b.y


def strip_text(path):
    # Cycles writes its render times into the PNG's text chunks even with every stamp off: drop them, so a plate is
    # pixels only and the same render gives the same file
    import struct
    data = open(path, "rb").read()
    out, at = [data[:8]], 8
    while at < len(data):
        n = struct.unpack(">I", data[at:at + 4])[0]
        if data[at + 4:at + 8] not in (b"tEXt", b"zTXt", b"iTXt"):
            out.append(data[at:at + 12 + n])
        at += 12 + n
    open(path, "wb").write(b"".join(out))


# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
cy = sc.cycles
cy.device, cy.samples, cy.use_denoising = "CPU", SAMPLES, True
cy.denoiser, cy.denoising_input_passes, cy.denoising_prefilter = "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL", "ACCURATE"
cy.use_adaptive_sampling, cy.adaptive_threshold = True, 0.015
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transparent_max_bounces = 8, 4, 4, 2
cy.caustics_reflective, cy.caustics_refractive = False, False
cy.sample_clamp_indirect, cy.seed = 6.0, 11
sc.render.film_transparent = False
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = os.environ.get("KIT_LOOK", "AgX - Medium High Contrast")
sc.view_settings.exposure = float(os.environ.get("KIT_EXP", 0.0))
sc.render.image_settings.file_format, sc.render.image_settings.color_mode = "PNG", "RGB"
sc.render.resolution_percentage = PCT
sc.render.resolution_x, sc.render.resolution_y = PW_PX, PH_PX
# the plates carry pixels only: no render metadata (file names, dates, scene names) in their text chunks
for attr in dir(sc.render):
    if attr.startswith("use_stamp"):
        setattr(sc.render, attr, False)
PLATE = [PW_PX * PCT // 100, PH_PX * PCT // 100]   # the size every pass renders at, and the map's pixels
world = bpy.data.worlds.new("World")
sc.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.91, 0.93, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.04
cam = link(bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")))
cam.data.lens, cam.data.sensor_width, cam.data.clip_end = LENS, 36.0, 1000.0
sc.camera = cam
AIM = Vector((0, 0.2, -1.0))
cam.location = AIM + Vector((0, -math.sin(TILT), math.cos(TILT))) * DIST
aim(cam, AIM)
bpy.context.view_layer.update()


def to_px(pt):
    c = world_to_camera_view(sc, cam, Vector(pt))
    return [round(c.x * PLATE[0], 2), round((1 - c.y) * PLATE[1], 2)]


# ------------------------------------------------------------------ materials
def mat(name, rgb, rough, metal=0.0, coat=0.0, coat_rough=0.1, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = coat_rough
    b.inputs["Specular IOR Level"].default_value = spec
    return m


def molded(m, rough_lo, rough_hi):
    # the broad, uneven sheen of molded plastic: a large soft drift in roughness and a very fine grain
    t, b = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    co = t.nodes.new("ShaderNodeTexCoord")
    big, mp = t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeMapRange")
    big.inputs["Scale"].default_value = 0.22
    big.inputs["Detail"].default_value = 3.0
    mp.inputs["From Min"].default_value, mp.inputs["From Max"].default_value = 0.3, 0.7
    mp.inputs["To Min"].default_value, mp.inputs["To Max"].default_value = rough_lo, rough_hi
    fine, bp = t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeBump")
    fine.inputs["Scale"].default_value = 420.0
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.1, 0.004
    t.links.new(co.outputs["Object"], big.inputs["Vector"])
    t.links.new(big.outputs["Fac"], mp.inputs["Value"])
    t.links.new(mp.outputs["Result"], b.inputs["Roughness"])
    t.links.new(co.outputs["Object"], fine.inputs["Vector"])
    t.links.new(fine.outputs["Fac"], bp.inputs["Height"])
    t.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


body_m = molded(mat("body", srgb("#7f807f"), 0.42, coat=0.35, coat_rough=0.2), 0.36, 0.5)
cap_m = mat("cap", srgb("#8d8e8d"), 0.36, coat=0.4, coat_rough=0.16)
knob_m = mat("knob", srgb("#858685"), 0.36, coat=0.45, coat_rough=0.14)
strip_m = molded(mat("strip", srgb("#2c2d2f"), 0.5, coat=0.25, coat_rough=0.22), 0.44, 0.58)
gap_m = mat("gap", (0.004, 0.004, 0.005), 0.85)
bezel_m = mat("bezel", srgb("#1a1a1c"), 0.3, coat=0.8, coat_rough=0.08)
lcd_m = mat("lcd", srgb("#b1ba6f"), 0.12, coat=1.0, coat_rough=0.03)
lcd_b = lcd_m.node_tree.nodes["Principled BSDF"]
lcd_b.inputs["Emission Color"].default_value = (*srgb("#c2cb7c"), 1)
lcd_b.inputs["Emission Strength"].default_value = 0.2
led_m = mat("led", srgb("#3a0f0a"), 0.08, coat=1.0, coat_rough=0.02)
white_key = mat("wkey", srgb("#d9d8d1"), 0.22, coat=1.0, coat_rough=0.05)
black_key = mat("bkey", srgb("#0c0c0e"), 0.2, coat=1.0, coat_rough=0.07)
ink_m = mat("ink", srgb("#101112"), 0.45)
paper_m = mat("paper", srgb("#ecebe5"), 0.45)
tag_m = mat("tag", srgb("#2c5fc9"), 0.35)
logo_m = mat("logo", srgb("#09090b"), 0.2, coat=1.0, coat_rough=0.06)
floor_m = mat("floor", srgb("#020203"), 0.5, spec=0.2)


# ------------------------------------------------------------------ studio. The key comes from the lower right:
# shadows fall up and to the left of everything that stands proud of the panel.
def softbox(name, cx, cy_, z, w, h, strength, facing=None):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    ob = mesh_obj(name, bm, False)
    ob.location, ob.scale = (cx, cy_, z), (w, h, 1)
    if facing:
        aim(ob, facing)
    ob.visible_camera, ob.visible_shadow = False, False
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o, e = t.nodes.new("ShaderNodeOutputMaterial"), t.nodes.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = strength
    t.links.new(e.outputs[0], o.inputs[0])
    ob.data.materials.append(m)
    return ob


softbox("sheen", 30, 40, 60, 150, 44, 0.32)
# mirrors only in the front of the white keys, past the end of the black ones
softbox("key_gloss", 0, -6.5, 60, 240, 5, 4.5)
softbox("strip_front", 0, -60, 60, 260, 7, 3.5)
softbox("strip_back", 0, 70, 30, 260, 7, 4.5, facing=(0, 0, 0))
softbox("side_l", -90, 0, 26, 8, 120, 3, facing=(0, 0, 0))
softbox("side_r", 90, 0, 26, 8, 120, 3, facing=(0, 0, 0))
sun = bpy.data.lights.new("Key", "SUN")
sun.energy, sun.angle = 3.3, math.radians(9)
sob = link(bpy.data.objects.new("Key", sun))
sob.location = -Vector((-0.62, 0.42, -0.66)).normalized() * 30
aim(sob, (0, 0, 0))
fl = bmesh.new()
bmesh.ops.create_grid(fl, x_segments=1, y_segments=1, size=500)
put(mesh_obj("floor", fl, False), floor_m).location = (0, 0, -7.2)

# ------------------------------------------------------------------ the body: a raised panel with a hood falling to the keys
BODY_Z = -7.0
KX0, KX1 = 72.0, 752.0
HOOD0, HOOD1 = 174.0, 194.0
HOOD_Z, KB_FLOOR, LEDGE_Z = -0.5, -3.9, -3.4
KEY_BACK, KEY_FRONT, LEDGE_Y = 188.0, 310.0, 312.0
body = put(prism("body", rrect(-W / 20, -H / 20, W / 20, H / 20, 1.2), BODY_Z, 0.0), body_m)
bevel(body, 0.55, 10, harden=False)
cut(body, extrude_x("key_well", [(HOOD0, 1.0), (HOOD0, 0.0), (HOOD1, HOOD_Z), (HOOD1, KB_FLOOR), (LEDGE_Y, KB_FLOOR), (LEDGE_Y, LEDGE_Z), (H + 6, LEDGE_Z), (H + 6, 1.0)], KX0, KX1, False))
put(prism("key_floor", rrect(*rect_w(KX0 + 0.5, HOOD1 - 1, KX1 - 0.5, LEDGE_Y - 0.2), 0.02), KB_FLOOR - 0.03, KB_FLOOR + 0.03), gap_m)
# the end rails, two fine grooves that catch the light along each end of the body
for gx in (7.0, 755.0):
    a, b, c, d = rect_w(gx, -6, gx + 1.3, H + 6)
    cut(body, prism("rail_%g" % gx, rrect(a, b, c, d, 0.02), -0.28, 1.0, False))


def pocket(name, x0, y0, x1, y1, floor, m, cham=0.05, depth=-1.2, r=0.05):
    a, b, c, d = rect_w(x0, y0, x1, y1)
    ring = lambda g: rrect(a - g, b - g, c + g, d + g, r + g)
    cut(body, loft(name, [(ring(0), depth), (ring(0), floor), (ring(cham), 0.0), (ring(cham * 2), 0.2)]))
    return put(prism(name + "_in", rrect(a, b, c, d, r), depth + 0.05, floor, smooth=False), m)


# ---- printing, as real geometry on the surface, so the light and the gloss treat it as print
INK_Z = 0.004
print_bm = {"ink": bmesh.new(), "paper": bmesh.new(), "tag": bmesh.new()}
F_HEAD, F_LABEL, F_LOGO = [bpy.data.fonts.load(os.path.join(FD, f)) for f in ("Arial Bold.ttf", "Arial.ttf", "Arial Black.ttf")]


def line(x0, y0, x1, y1, th, ink, z=0.0):
    p0, p1 = R(x0, y0, z + INK_Z), R(x1, y1, z + INK_Z)
    d = p1 - p0
    n = Vector((-d.y, d.x, 0)).normalized() * (th / 20.0)
    b = print_bm[ink]
    b.faces.new([b.verts.new(v) for v in (p0 + n, p1 + n, p1 - n, p0 - n)])


def box(x0, y0, x1, y1, ink, z=0.0):
    p0, p1 = R(x0, y0, z + INK_Z), R(x1, y1, z + INK_Z)
    b = print_bm[ink]
    b.faces.new([b.verts.new(v) for v in (p0, Vector((p1.x, p0.y, p0.z)), p1, Vector((p0.x, p1.y, p0.z)))])


def label(s, x, y, cap, m, z=0.0, align="CENTER", track=0.05, wide=1.12, font=None):
    c = bpy.data.curves.new("t", "FONT")
    c.body, c.font, c.size = s, font or F_LABEL, cap / 10.0 / 0.72
    c.align_x, c.align_y, c.space_character, c.resolution_u = align, "CENTER", 1.0 + track, 6
    ob = link(bpy.data.objects.new("t_" + s, c))
    ob.location, ob.scale = R(x, y, z + INK_Z * 1.6), (wide, 1, 1)
    c.materials.append(m)
    return ob


def header(s, x0, x1, y, tag=None, ink="ink", z=0.0, cap=5.4):
    m = ink_m if ink == "ink" else paper_m
    x = x0
    if tag:
        box(x0, y - 2.9, x0 + 6, y + 2.9, "tag", z)
        label(tag, x0 + 3, y, 3.5, paper_m, z, wide=1.0, font=F_HEAD)
        x += 8.5
    w = label(s, x, y, cap, m, z, "LEFT", wide=1.42, track=0.08, font=F_HEAD)
    return w


# ---- controls, in mm from the body's top left. The map for the page collects as they are made.
MAP = {"plate": PLATE, "knobs": [], "buttons": {}}
knob_meshes = {}
# radius, height, in units of the knob's base radius; the third column takes the fine knurl
PROF = [(1.2, 0.0, 0), (1.2, 0.05, 0), (1.16, 0.09, 0), (1.03, 0.14, 0), (1.0, 0.2, 0), (0.97, 0.27, 1), (0.93, 0.7, 1), (0.9, 0.98, 1), (0.885, 1.04, 0), (0.87, 1.2, 0),
        (0.79, 2.02, 0), (0.77, 2.14, 0), (0.75, 2.19, 0), (0.725, 2.21, 0), (0.7, 2.2, 0), (0.67, 2.17, 0), (0.2, 2.16, 0), (0.01, 2.16, 0)]
KNOB_TOP, KNOB_RT, KNOB_RB = 2.21, 0.74, 0.95


def knob_mesh(r):
    if r not in knob_meshes:
        rb, n, ribs = r / 10.0, 360, 60
        rings = []
        for a, b, f in PROF:
            pts = []
            for i in range(n):
                t = 2 * math.pi * i / n
                rr = rb * a * (1 + (0.008 * math.cos(ribs * t) if f else 0))
                pts.append((rr * math.cos(t), rr * math.sin(t)))
            rings.append((pts, rb * b))
        me = mesh_data("knobm_%g" % r, loft_bm(rings), True, 32)
        me.materials.append(knob_m)
        knob_meshes[r] = me
    return knob_meshes[r]


def knob(key, x, y, r, z0=0.0, tick="ink", labelled=None):
    link(bpy.data.objects.new("knob_" + key, knob_mesh(r))).location = R(x, y, z0)
    rb = r / 10.0
    top, low = z0 + rb * KNOB_TOP, z0 + rb * 0.2
    cx, cy_ = R(x, y).x, R(x, y).y
    for i in range(11):
        t = math.radians(-135 + 27 * i)
        r0, r1 = r * 1.3, r * (1.5 if i % 5 == 0 else 1.42)
        line(x + math.sin(t) * r0, y - math.cos(t) * r0, x + math.sin(t) * r1, y - math.cos(t) * r1, 0.6 if i % 5 == 0 else 0.45, tick, z0)
    if labelled:
        label(labelled, x, y + r * 1.5 + 4.0, 4.2, ink_m if tick == "ink" else paper_m, z0, font=F_LABEL if tick == "ink" else F_HEAD)
    c, b = to_px((cx, cy_, top)), to_px((cx, cy_, low))
    rt, rl = rb * KNOB_RT, rb * KNOB_RB
    MAP["knobs"].append({"key": key, "c": c, "rx": round(abs(to_px((cx + rt, cy_, top))[0] - c[0]), 2), "ry": round(abs(to_px((cx, cy_ + rt, top))[1] - c[1]), 2),
                         "b": b, "bx": round(abs(to_px((cx + rl, cy_, low))[0] - b[0]), 2), "by": round(abs(to_px((cx, cy_ + rl, low))[1] - b[1]), 2)})


BTN_DZ = -0.16 if PASS == "btn" else 0.0
cutters = []


def button(key, x0, y0, x1, y1, rise=0.55, led=True, text=None, cap=4.4):
    a, b, c, d = rect_w(x0, y0, x1, y1)
    top = rise + BTN_DZ
    ob = put(prism("btn_" + key, rrect(a, b, c, d, 0.22), -0.3 + BTN_DZ, top), cap_m)
    bevel(ob, 0.14, 8)
    g = 0.07
    cutters.append(prism("gap_" + key, rrect(a - g, b - g, c + g, d + g, 0.27), -0.42, 0.3))
    put(prism("gask_" + key, rrect(a - g, b - g, c + g, d + g, 0.27), -0.42, -0.3, False), gap_m)
    corners = [to_px(R(x, y, rise)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))] + [to_px(R(x, y, 0)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    xs, ys = [p[0] for p in corners], [p[1] for p in corners]
    MAP["buttons"][key] = {"tl": [min(xs), min(ys)], "br": [max(xs), max(ys)]}
    if text:
        label(text, (x0 + x1) / 2, (y0 + y1) / 2 + (1.2 if led else 0), cap, ink_m, top - INK_Z, wide=1.2, font=F_HEAD)
    if led:
        lx, ly = x1 - 6.0, y0 + 4.2
        s = bmesh.new()
        bmesh.ops.create_uvsphere(s, u_segments=24, v_segments=12, radius=0.1)
        o = put(mesh_obj("led_" + key, s), led_m)
        o.location, o.scale = R(lx, ly, top), (1.6, 0.8, 0.3)
        MAP["buttons"][key]["led"] = to_px(R(lx, ly, top))


# ---- OUTPUT: a fader in a sloped channel, and two knobs
header("OUTPUT", 22, 122, 14, tag="1")
fa, fb, fc, fd = rect_w(28, 26, 46, 92)
ga, gb, gc, gd = rect_w(35.6, 34, 38.4, 84)
cut(body, loft("fader_v", [(rrect(ga, gb, gc, gd, 0.03), -1.05), (rrect(fa, fb, fc, fd, 0.12), 0.0), (rrect(fa - 0.1, fb - 0.1, fc + 0.1, fd + 0.1, 0.2), 0.2)]))
put(prism("fader_slot", rrect(ga, gb, gc, gd, 0.03), -1.1, -1.0), gap_m)
ribs = []
for i in range(9):
    yy = 37 + i * 1.8
    ribs += [(yy, 1.72 - abs(i - 4) * 0.03), (yy + 0.9, 1.62 - abs(i - 4) * 0.03)]
cap_f = put(extrude_x("fader_cap", [(36.0, -0.9), (36.0, 1.4)] + ribs + [(53.0, 1.4), (53.0, -0.9)], 27.0, 47.0), cap_m)
bevel(cap_f, 0.05, 3, limit=60)
label("VOLUME", 37, 99, 4.2, ink_m)
knob("tune", 76, 54, 11, labelled="TUNE")
knob("glide", 108, 54, 11, labelled="GLIDE")
# ---- EXPRESSION: six knobs
header("EXPRESSION", 134, 252, 14, tag="2")
for i, (k, t) in enumerate((("express", "EXPRESS"), ("vibrate", "VIB RATE"), ("vibdepth", "VIB DEPTH"), ("vibdelay", "VIB DELAY"), ("tremrate", "TREM RATE"), ("tremdepth", "TREM DEPTH"))):
    knob(k, 152 + 40 * (i % 3), 37 + 39 * (i // 3), 10.5, labelled=t)
# ---- the LCD, deep in a two-step surround
lc = (272, 18, 488, 94)
INS = 5.0
pocket("lcd_pocket", lc[0] - INS, lc[1] - INS, lc[2] + INS, lc[3] + INS, -0.28, bezel_m, cham=0.14, r=0.2)
a, b, c, d = rect_w(*lc)
put(prism("lcd", rrect(a, b, c, d, 0.04), -0.45, -0.27, smooth=False), lcd_m)
MAP["lcd"] = [to_px(R(x, y, -0.27)) for x, y in ((lc[0], lc[1]), (lc[2], lc[1]), (lc[2], lc[3]), (lc[0], lc[3]))]
# ---- PATCH and PLAY: tall rounded buttons
header("PATCH", 508, 612, 14, tag="3")
button("browse", 508, 26, 612, 56, led=False, text="BROWSE", cap=5.6)
button("prev", 508, 62, 556, 92, led=False, text="PREV", cap=4.4)
button("next", 564, 62, 612, 92, led=False, text="NEXT", cap=4.4)
header("PLAY", 628, 738, 14, tag="4")
for i, (k, t) in enumerate((("poly", "POLY"), ("mono", "MONO"), ("legato", "LEGATO"), ("unison", "UNISON"))):
    px, py = 628 + 58 * (i % 2), 26 + 36 * (i // 2)
    button("m_" + k, px, py, px + 52, py + 30, text=t, cap=4.0)
# ---- the five section strips
SECTIONS = (("osc1", "OSC ONE", ("WAVE", "OCT", "DETUNE", "LEVEL")), ("osc2", "OSC TWO", ("WAVE", "OCT", "DETUNE", "LEVEL")), ("filter", "FILTER", ("CUTOFF", "RESO", "ENV", "DRIVE")),
            ("amp", "AMP", ("ATTACK", "DECAY", "SUSTAIN", "RELEASE")), ("lfo", "LFO", ("RATE", "DEPTH", "SHAPE", "SYNC")))
STRIP_Z, SW = -0.2, (W - 36 - 16) / 5
Y0S, Y1S = 106.0, 170.0
for i, (k, t, names) in enumerate(SECTIONS):
    x0 = 18 + (SW + 4) * i
    pocket("strip_" + k, x0, Y0S, x0 + SW, Y1S, STRIP_Z, strip_m, cham=0.07, r=0.16)
    header(t, x0 + 4, x0 + SW - 5, Y0S + 7.5, tag=str(i + 5), ink="paper", z=STRIP_Z, cap=5.0)
    line(x0 + 4, Y0S + 13, x0 + SW - 4, Y0S + 13, 0.4, "paper", STRIP_Z)
    for j, n in enumerate(names):
        knob("%s_%d" % (k, j), x0 + 23 + 32 * j, Y0S + 34, 9.6, STRIP_Z, "paper", labelled=n)
for c_ in cutters:
    cut(body, c_)
# ---- the raised bar that ends the keybed on the left
bar = put(prism("end_bar", rrect(*rect_w(68.2, HOOD0 - 6, 71.2, KEY_FRONT - 2), 0.1), -3.0, 0.22), body_m)
bevel(bar, 0.09, 5, limit=40)
# ---- the wheels: chunky faceted paddles rising out of a raised, framed plate
PL = rect_w(11, 214, 65, 296)
plate = put(prism("wheel_plate", rrect(*PL, 0.3), -0.2, 0.14), body_m)
bevel(plate, 0.05, 4, limit=40)
for i, (k, t, prof) in enumerate((("pitch", "PITCH", [(223.5, 0.14), (229.0, 1.2), (241.0, 1.62), (257.0, 1.62), (269.0, 1.2), (274.5, 0.14)]),
                                  ("mod", "MOD", [(223.5, 0.14), (227.0, 1.25), (235.0, 1.62), (243.0, 1.72), (251.0, 1.6), (260.0, 1.32), (268.0, 1.2), (272.5, 0.9), (274.5, 0.14)]))):
    x0, x1 = 17.0 + 22 * i, 37.0 + 22 * i
    a, b, c, d = rect_w(x0 - 0.6, 220, x1 + 0.6, 278)
    slot = prism("slot_" + k, rrect(a, b, c, d, 0.06), -1.5, 1.0, False)
    cut(body, slot)
    cut(plate, slot)
    put(prism("slot_in_" + k, rrect(a, b, c, d, 0.06), -1.5, -1.35, False), gap_m)
    pad = put(extrude_x("paddle_" + k, [(223.5, -1.3)] + prof + [(274.5, -1.3)], x0, x1, True, 12), cap_m)
    bevel(pad, 0.07, 5, limit=10)
    label(t, (x0 + x1) / 2, 286.5, 4.2, ink_m, 0.14, wide=1.1)
# ---- the marks stand proud of the body and throw a shadow. Placeholder names: put your own here.
pill = rect_w(11, 186, 65, 208)
cut(body, loft("pill", [(rrect(*pill, 0.5), -0.3), (rrect(*pill, 0.5), -0.1), (rrect(pill[0] - 0.08, pill[1] - 0.08, pill[2] + 0.08, pill[3] + 0.08, 0.58), 0.0), (rrect(pill[0] - 0.2, pill[1] - 0.2, pill[2] + 0.2, pill[3] + 0.2, 0.7), 0.2)]))
put(prism("pill_in", rrect(*pill, 0.5), -0.3, -0.1), body_m)
badge = label("MODEL 1", 38, 197, 8.6, logo_m, -0.1, "CENTER", track=0.02, wide=1.0, font=F_LOGO)
badge.data.extrude, badge.data.bevel_depth, badge.data.bevel_resolution = 0.07, 0.005, 2
badge.location.z = 0.0
maker = label("PROTOTYPE", 17, 309, 6.0, logo_m, 0, "LEFT", track=0.02, wide=1.0, font=F_LOGO)
maker.data.extrude, maker.data.bevel_depth, maker.data.bevel_resolution = 0.07, 0.005, 2
maker.location.z = 0.075

# ---- the keys. 49 notes from C, each its own mesh, hinged at the back like the real thing.
WN = 29
xb = KX0 + 1.0
KW = (KX1 - KX0 - 2) / WN
KL, BW = KEY_FRONT - KEY_BACK, 13.2
BL = KL * 0.62
GAP = 0.36
BLACKS = {0, 1, 3, 4, 5}     # within an octave of white keys: a black follows C D F G A
MAP["keys"] = []
TOP, BOT = -2.0, -3.25
PIVOT_Y = R(0, KEY_BACK).y
DOWN = math.radians(4.0)
order, white_tops = [], []
for i in range(WN):
    deg = i % 7
    x0, x1 = xb + KW * i + GAP / 2, xb + KW * (i + 1) - GAP / 2
    has_r = deg in BLACKS and i < WN - 1
    has_l = (i % 7 - 1) % 7 in BLACKS and i > 0
    nl = x0 + (BW / 2 + 0.3 - GAP / 2) if has_l else x0
    nr = x1 - (BW / 2 + 0.3 - GAP / 2) if has_r else x1
    yn = KEY_BACK + BL + 1
    white_tops.append([(nl, KEY_BACK), (nr, KEY_BACK), (nr, yn), (x1, yn), (x1, KEY_FRONT), (x0, KEY_FRONT), (x0, yn), (nl, yn)])
    order.append(("w", i))
    if has_r:
        order.append(("b", i))
midi = 48


def hull(pts):
    pts = sorted(set(map(tuple, pts)))

    def half(ps):
        o = []
        for p in ps:
            while len(o) > 1 and (o[-1][0] - o[-2][0]) * (p[1] - o[-2][1]) - (o[-1][1] - o[-2][1]) * (p[0] - o[-2][0]) <= 0:
                o.pop()
            o.append(p)
        return o[:-1]

    return [list(p) for p in half(pts) + half(pts[::-1])]


for kind, i in order:
    rng = random.Random(midi * 31 + 7)      # no two real keys sit exactly level, and on a sheen it shows
    wob_x, wob_z = math.radians(rng.uniform(-0.06, 0.06)), math.radians(rng.uniform(-0.03, 0.03))
    if kind == "w":
        pressed = (PASS == "w0" and i % 2 == 0) or (PASS == "w1" and i % 2 == 1)
        o = white_tops[i]
        pts = [(R(x, y).x, R(x, y).y - PIVOT_Y) for x, y in reversed(o)]
        ob = put(prism("wk%d" % midi, pts, BOT, TOP), white_key)
        bevel(ob, 0.09, 7, limit=40)
        ob.location, ob.rotation_euler = (0, PIVOT_Y, 0), (wob_x + (DOWN if pressed else 0), 0, wob_z)
        poly = [to_px(R(x, y, TOP)) for x, y in o[:5]] + [to_px(R(o[4][0], o[4][1], BOT - 0.9)), to_px(R(o[5][0], o[5][1], BOT - 0.9))] + [to_px(R(x, y, TOP)) for x, y in o[5:]]
        MAP["keys"].append({"midi": midi, "kind": "w%d" % (i % 2), "poly": poly})
    else:
        pressed = PASS == "b"
        cx = xb + KW * (i + 1)
        x0, x1 = cx - BW / 2, cx + BW / 2
        y0, y1 = KEY_BACK, KEY_BACK + BL
        a, b, c, d = rect_w(x0, y0, x1, y1)
        ztop = TOP + 1.25
        lo = rrect(a, b - PIVOT_Y, c, d - PIVOT_Y, 0.05, 3)
        hi = rrect(a + 0.2, b + 1.05 - PIVOT_Y, c - 0.2, d - PIVOT_Y, 0.08, 3)
        ob = put(loft("bk%d" % midi, [(lo, -3.0), (lo, TOP + 0.05), (hi, ztop)]), black_key)
        bevel(ob, 0.06, 6, limit=18)
        ob.location, ob.rotation_euler = (0, PIVOT_Y, 0), (wob_x + (DOWN if pressed else 0), 0, wob_z)
        v = [(x, y, z) for x, y in ((x0, y0), (x1, y0), (x1, y1 + 8), (x0, y1 + 8)) for z in (TOP - 0.6, ztop)]
        MAP["keys"].append({"midi": midi, "kind": "b", "poly": hull([to_px(R(*p)) for p in v])})
    midi += 1

for name, m in (("ink", ink_m), ("paper", paper_m), ("tag", tag_m)):
    put(mesh_obj("print_" + name, print_bm[name], False), m)

# after every cut: crisp rims, and flat faces that stay flat (no streaks across the boolean's triangles)
bevel(body, 0.06, 3)
wn = body.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
wn.mode, wn.keep_sharp = "FACE_AREA", True
bpy.context.view_layer.update()

corners = [to_px(R(x, y, z)) for x in (0, W) for y in (0, H) for z in (0, BODY_Z)]
print("BOUNDS x %.0f..%.0f y %.0f..%.0f" % (min(p[0] for p in corners), max(p[0] for p in corners), min(p[1] for p in corners), max(p[1] for p in corners)))
if CROP:
    x0, y0, x1, y1 = [float(v) for v in CROP.split(",")]
    sc.render.use_border, sc.render.use_crop_to_border = True, True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, 1 - y1, 1 - y0
elif PASS in ("w0", "w1", "b"):
    # the key passes only need the keybed
    ky = to_px(R(0, HOOD0, 0))[1] / PLATE[1]
    sc.render.use_border, sc.render.use_crop_to_border = True, False
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = 0, 1, 0.0, 1 - ky
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
if not os.environ.get("KIT_MAP_ONLY"):
    sc.render.filepath = os.path.join(OUT, "%s.png" % PASS)
    bpy.ops.render.render(write_still=True)
    strip_text(sc.render.filepath)
if PASS == "up":
    with open(os.path.join(OUT, "instrument.json"), "w") as f:
        json.dump(MAP, f)
print("DONE", PASS)
