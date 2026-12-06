# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The wedge pedal: a wide face that slopes up from the footswitches to a tall back wall, thin matte black cheeks
flush with it, nine knobs in three rows, a 3-way switch under each knob of the lower two rows, two footswitches with an
LED each, and the back wall carrying two DIP banks, four jacks and a power jack.

  blender -b --factory-startup -noaudio -P make_wedge.py -- <out folder> [--color "#ECEDED"]

Writes wedge.glb and wedge.controls.json. Blender axes: +X right, +Y toward the back, +Z up; sizes below in mm, written
out in meters; the glTF export turns +Z up into +Y up. The origin is the middle of the body's bounding box. Each movable
part is its own object, its origin at its pivot, resting at the face's tilt (a turn about X and nothing else): the viewer
turns a knob, leans a switch and presses a footswitch about that resting turn, so they move across the sloped face.
Everything that doesn't move is the `enclosure` object.

The parts are this kit's own designs:
- knob: matte black, fine vertical ribs, a recessed brushed-aluminum cap with an engraved line at 12 o'clock;
- switch: a short black lever that flattens into a paddle, on a black nut and bushing;
- footswitch: a low rubber cap inside a thin chrome ring, on a chrome nut;
- LED: a light pipe nearly flush with the face, in a thin black ring.
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))     # the look folder: constants.py, ViewConstants.h
from constants import read_constants  # noqa: E402

VIEW = read_constants()

# --- the body -------------------------------------------------------------------------------------------------------
W, D = 184.0, 164.0                  # the face's width (x) and the body's depth (y)
H_FRONT, RISE = 36.0, 30.0           # the front's height; how much taller the back is
H_BACK = H_FRONT + RISE
TILT = math.atan2(RISE, D)           # the face's slope
CORNER = 5.0                         # the side profile's corners, body and cheeks alike
CHEEK_T, CHEEK_EDGE = 2.5, 0.6       # a thin plate, its outer edges just broken
Z0, Y0 = -H_BACK / 2, -D / 2         # the bottom and the front
DEFAULT_COLOR = "#ECEDED"            # a glossy off-white

# --- the face, in (x, s): s is mm up the slope from the front edge ----------------------------------------------------
COLS = (-60.0, 0.0, 60.0)
ROWS = (148.0, 115.0, 71.0)          # back row first
SWITCH_BELOW = 21.5                  # a switch's distance down the slope from its knob
FOOTSWITCH_S, LED_S = 15.0, 30.0

# --- the parts --------------------------------------------------------------------------------------------------------
KNOB_R, KNOB_TOP = 8.0, 17.0         # 16 mm across, its rim 17 mm above the face
KNOB_HW = (0.5, 1.6, 1.2)            # the pot under it: washer, nut, bushing heights
RIBS, RIB_DEPTH = 40, 0.3            # fine vertical ribs, as a ribbed knob's grip
CAP_R, RECESS_R = 5.9, 6.2           # the metal cap in its recess
GROOVE_W, GROOVE_DEPTH = 0.7, 0.3    # the engraved pointer line

SWITCH_TOP = 0.5 + 1.8 + 4.0         # the switch's bushing top above the face (washer, nut, thread)
SWITCH_BORE, SWITCH_STEM = 1.8, 1.0  # the bushing's bore and the lever's stem radii
SWITCH_HEIGHT = 10.8                 # the paddle's top above the face: short, a tall lever reads as a toy
PADDLE = (1.7, 0.65)                 # the paddle's half-width (across the throw) and half-thickness

FS_RING = (6.5, 7.4, 13.1)           # the chrome ring's inner and outer radius and its top
FS_RUBBER = (6.3, 13.8)              # the rubber cap's radius and its top: just proud of the ring

MATS = {}
ENC = ["mat_enclosure", "mat_cheek", "mat_chrome", "mat_lever", "mat_dip", "mat_dip_slider", "mat_black"]
E_PAINT, E_CHEEK, E_CHROME, E_LEVER, E_DIP, E_SLIDER, E_BLACK = range(len(ENC))


def linear(hex_color):
    def one(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(one(int(hex_color[i:i + 2], 16)) for i in (1, 3, 5))


def material(name, rgb, rough, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    MATS[name] = mat


def make_materials(paint):
    material("mat_enclosure", linear(paint), 0.3)                    # gloss paint: the softbox shows in the face
    material("mat_cheek", linear("#1C1C1C"), 0.85)                    # matte black plates: no shine against the gloss
    material("mat_chrome", (0.95, 0.95, 0.95), 0.12, metal=1.0)
    material("mat_lever", (0.04, 0.04, 0.04), 0.4, metal=1.0)         # black anodized lever, nut and bushing
    material("mat_knob_body", (0.018, 0.018, 0.018), 0.55)            # matte black, a soft sheen on the ribs
    material("mat_knob_cap", (0.72, 0.73, 0.73), 0.35, metal=1.0)     # brushed aluminum
    material("mat_black", (0.015, 0.015, 0.015), 0.5)                 # cuts: the groove, the jacks' holes
    material("mat_rubber", (0.022, 0.022, 0.022), 0.95)
    material("mat_led", (0.9, 0.9, 0.9), 0.1)                         # the viewer lights it (kLedOnLinear)
    material("mat_led_ring", (0.02, 0.02, 0.02), 0.4)
    material("mat_dip", (0.03, 0.03, 0.03), 0.45)
    material("mat_dip_slider", (0.85, 0.85, 0.84), 0.3)


# --- mesh helpers: everything in mm until new_object --------------------------------------------------------------------

def circle(r, n, phase=0.0):
    return [(r * math.cos(phase + 2 * math.pi * i / n), r * math.sin(phase + 2 * math.pi * i / n)) for i in range(n)]


def lathe(bm, profile, n=64, mat=0, smooth=True, radius=None):
    """Revolves [(r, z), ...] about the local Z axis; r = 0 is a pole. mat: one index or one per segment. radius(r, a)
    may reshape a ring (the knob's ribs)."""
    rings = []
    for r, z in profile:
        if abs(r) < 1e-9:
            rings.append([bm.verts.new((0.0, 0.0, z))])
            continue
        ring = []
        for i in range(n):
            a = 2 * math.pi * i / n
            rr = radius(r, a) if radius else r
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    for s, (lo, hi) in enumerate(zip(rings, rings[1:])):
        for i in range(n):
            j = (i + 1) % n
            quad = [lo[i % len(lo)], lo[j % len(lo)], hi[j % len(hi)], hi[i % len(hi)]]
            quad = [v for k, v in enumerate(quad) if v not in quad[:k]]
            f = bm.faces.new(quad)
            f.smooth, f.material_index = smooth, mat[s] if isinstance(mat, (list, tuple)) else mat


def hex_nut(bm, r_corner, r_hole, z0, z1, mat, n=48, chamfer_deg=30.0):
    a = r_corner * math.cos(math.pi / 6)
    r_top = a * 0.92
    tan = math.tan(math.radians(chamfer_deg))
    rows = [[] for _ in range(6)]
    for i in range(n):
        t = 2.0 * math.pi * i / n
        d = a / math.cos(t % (math.pi / 3) - math.pi / 6)
        z = z1 - (d - r_top) * tan
        for row, (rr, zz) in zip(rows, ((d, z0), (d, z), (d, z), (r_top, z1), (r_top, z1), (r_hole, z1))):
            row.append(bm.verts.new((rr * math.cos(t), rr * math.sin(t), zz)))
    foot, side, outer, inner, top, hole = rows
    for i in range(n):
        j = (i + 1) % n
        for quad, smooth in (((foot[i], foot[j], side[j], side[i]), False),
                             ((outer[i], outer[j], inner[j], inner[i]), True),
                             ((top[i], top[j], hole[j], hole[i]), False)):
            f = bm.faces.new(quad)
            f.smooth, f.material_index = smooth, mat


def thread(r_crest, depth, pitch, z0, z1):
    pts, z, crest = [(r_crest - depth, z0)], z0 + pitch / 4, True
    while z < z1 - pitch / 4:
        pts.append((r_crest if crest else r_crest - depth, z))
        z, crest = z + pitch / 2, not crest
    return pts + [(r_crest - depth, z1)]


def arc(r, z_top, rho, steps=6):
    """A rounded top edge from the side (r, z_top - rho) over to the top (r - rho, z_top)."""
    return [(r - rho + rho * math.cos(a), z_top - rho + rho * math.sin(a))
            for a in (math.pi / 2 * i / steps for i in range(steps + 1))]


def box(bm, x0, x1, y0, y1, z0, z1, mat):
    v = [bm.verts.new(p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                   (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
    for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        bm.faces.new([v[i] for i in q]).material_index = mat


def loft(bm, rings, mat):
    """Joins rings of equal length bottom to top and closes both ends: a solid."""
    vs = [[bm.verts.new(p) for p in ring] for ring in rings]
    n = len(rings[0])
    for lo, hi in zip(vs, vs[1:]):
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
            f.smooth, f.material_index = True, mat
    bm.faces.new(vs[0][::-1]).material_index = mat
    bm.faces.new(vs[-1]).material_index = mat


def fillet(poly, r, seg=10):
    """Rounds every corner of a closed polygon [(y, z), ...] with radius r."""
    out = []
    for k, p in enumerate(poly):
        p = Vector(p)
        u1 = (Vector(poly[k - 1]) - p).normalized()
        u2 = (Vector(poly[(k + 1) % len(poly)]) - p).normalized()
        theta = math.acos(max(-1.0, min(1.0, u1.dot(u2))))
        c = p + (u1 + u2).normalized() * (r / math.sin(theta / 2))
        t1, t2 = p + u1 * (r / math.tan(theta / 2)), p + u2 * (r / math.tan(theta / 2))
        a1, a2 = math.atan2((t1 - c).y, (t1 - c).x), math.atan2((t2 - c).y, (t2 - c).x)
        da = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        out += [(c.x + r * math.cos(a1 + da * i / seg), c.y + r * math.sin(a1 + da * i / seg)) for i in range(seg + 1)]
    return out


def extrude_x(bm, profile, x0, x1, mat):
    """The side profile [(y, z), ...] swept along X: a closed solid. Returns the cap at x1."""
    lo = [bm.verts.new((x0, y, z)) for y, z in profile]
    hi = [bm.verts.new((x1, y, z)) for y, z in profile]
    n = len(profile)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        f.smooth, f.material_index = True, mat
    bm.faces.new(lo).material_index = mat
    cap = bm.faces.new(hi)
    cap.material_index = mat
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return cap


def merge(dst, src, matrix):
    """Moves src by matrix and adds it to dst (src is freed). Material indices carry over as they are."""
    bmesh.ops.transform(src, matrix=matrix, verts=src.verts[:])
    me = bpy.data.meshes.new("merge")
    src.to_mesh(me)
    src.free()
    dst.from_mesh(me)
    bpy.data.meshes.remove(me)


def new_object(name, bm, mats, location=(0.0, 0.0, 0.0), weighted=True):
    bmesh.ops.scale(bm, vec=(0.001, 0.001, 0.001), verts=bm.verts[:])
    for f in bm.faces:
        f.normal_update()
    me = bpy.data.meshes.new(name + "_mesh")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(MATS[m])
    ob = bpy.data.objects.new(name, me)
    ob.location = tuple(v / 1000.0 for v in location)
    ob.rotation_euler = (TILT, 0.0, 0.0) if name != "enclosure" else (0.0, 0.0, 0.0)
    bpy.context.scene.collection.objects.link(ob)
    if weighted:
        ob.modifiers.new("weighted", "WEIGHTED_NORMAL").keep_sharp = True
    return ob


# --- where things sit ---------------------------------------------------------------------------------------------------

def on_face(x, s, up=0.0):
    """The point s mm up the slope from the front edge, up mm off the face along its normal."""
    return Vector((x, Y0 + s * math.cos(TILT), Z0 + H_FRONT + s * math.sin(TILT))) + face_normal() * up


def face_normal():
    return Vector((0.0, -math.sin(TILT), math.cos(TILT)))


def face_matrix(x, s, up=0.0):
    return Matrix.Translation(on_face(x, s, up)) @ Matrix.Rotation(TILT, 4, 'X')


def back_matrix(x, z):
    """Local +Z points straight out of the back wall (+Y)."""
    return Matrix.Translation((x, -Y0, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')


KNOBS = [(f"knob_{3 * r + c + 1}", COLS[c], ROWS[r]) for r in range(3) for c in range(3)]
SWITCHES = [(f"switch_{i + 1}", x, s - SWITCH_BELOW) for i, (_, x, s) in enumerate(KNOBS[3:])]
FOOTSWITCHES = [("footswitch_1", COLS[0]), ("footswitch_2", COLS[2])]


# --- the enclosure: body, cheeks, the still hardware, the back wall -----------------------------------------------------

def side_profile():
    return fillet([(Y0, Z0), (-Y0, Z0), (-Y0, Z0 + H_BACK), (Y0, Z0 + H_FRONT)], CORNER)


def build_enclosure():
    bm = bmesh.new()
    extrude_x(bm, side_profile(), -W / 2, W / 2, E_PAINT)
    for sign in (-1, 1):                                  # the cheeks: the body's profile, flush top and all
        cheek = bmesh.new()
        cap = extrude_x(cheek, side_profile(), 0.0, CHEEK_T, E_CHEEK)
        bmesh.ops.bevel(cheek, geom=cap.edges[:], offset=CHEEK_EDGE, offset_type='OFFSET', segments=3, profile=0.5,
                        affect='EDGES', material=E_CHEEK)
        mirror = Matrix.Scale(sign, 4, (1, 0, 0)) if sign < 0 else Matrix.Identity(4)
        if sign < 0:                                      # a mirror flips the faces: turn them back out
            bmesh.ops.reverse_faces(cheek, faces=cheek.faces[:])
        merge(bm, cheek, Matrix.Translation((sign * W / 2, 0, 0)) @ mirror)
    for _, x, s in KNOBS:                                  # each pot: washer, chrome nut, threaded bushing
        hw = bmesh.new()
        w, nut, bush = KNOB_HW
        lathe(hw, [(5.5, 0.0), (5.5, w), (3.5, w)], mat=E_CHROME, smooth=False)
        hex_nut(hw, 5.5, 3.4, w, w + nut, E_CHROME)
        lathe(hw, thread(3.5, 0.25, 0.5, w + nut, w + nut + bush), mat=E_CHROME)
        merge(bm, hw, face_matrix(x, s))
    for _, x, s in SWITCHES:                               # each switch: black washer, nut and bushing
        hw = bmesh.new()
        lathe(hw, [(4.0, 0.0), (4.0, 0.5), (3.0, 0.5)], mat=E_LEVER, smooth=False)
        hex_nut(hw, 4.6, 2.9, 0.5, 2.3, E_LEVER)
        lathe(hw, thread(3.0, 0.3, 0.6, 2.3, SWITCH_TOP) + [(2.4, SWITCH_TOP + 0.3), (SWITCH_BORE, SWITCH_TOP + 0.3),
                                                          (SWITCH_BORE, SWITCH_TOP - 1.5), (0.0, SWITCH_TOP - 1.5)],
              mat=E_LEVER)
        merge(bm, hw, face_matrix(x, s))
    for _, x in FOOTSWITCHES:                              # each footswitch: chrome washer, nut, bushing
        hw = bmesh.new()
        lathe(hw, [(8.0, 0.0), (8.0, 0.5), (6.2, 0.5)], mat=E_CHROME, smooth=False)
        hex_nut(hw, 7.5, 5.9, 0.5, 2.9, E_CHROME)
        lathe(hw, thread(6.0, 0.3, 0.6, 2.9, 8.9) + [(5.4, 9.3), (3.8, 9.3), (3.8, 8.0), (0.0, 8.0)], mat=E_CHROME)
        merge(bm, hw, face_matrix(x, FOOTSWITCH_S))
    build_back(bm)
    return new_object("enclosure", bm, ENC)


DIP_ON = (1, 0, 0, 1, 0, 1, 0, 0, 0)       # the sliders' resting pattern


def build_back(bm):
    """Two big DIP banks above, four jacks and a power jack below, all standing out of the back wall."""
    for bx in (-30.0, 30.0):                              # big enough to read and to reach: 46 by 16 mm
        dip = bmesh.new()
        box(dip, -23.0, 23.0, -8.0, 8.0, 0.0, 3.0, E_DIP)                   # x across, y up the wall, z out of it
        for i, on in enumerate(DIP_ON):
            sx = -17.6 + 4.4 * i
            box(dip, sx - 1.3, sx + 1.3, -6.2, 6.2, 3.0, 3.2, E_BLACK)       # the slot
            y = 2.2 if on else -2.2
            box(dip, sx - 1.15, sx + 1.15, y - 1.9, y + 1.9, 3.2, 4.2, E_SLIDER)
        merge(bm, dip, back_matrix(bx, 12.0))
    for jx in (-72.0, -52.0, 52.0, 72.0):
        jack = bmesh.new()
        lathe(jack, [(7.0, 0.0), (7.0, 0.6), (4.8, 0.6)], mat=E_CHROME, smooth=False)
        hex_nut(jack, 6.4, 4.5, 0.6, 2.8, E_CHROME)
        lathe(jack, thread(4.7, 0.3, 0.7, 2.8, 6.0) + [(4.1, 6.4), (3.2, 6.4), (3.2, 4.0)], mat=E_CHROME)
        lathe(jack, [(3.2, 4.0), (0.0, 4.0)], mat=E_BLACK, smooth=False)
        merge(bm, jack, back_matrix(jx, -13.0))
    dc = bmesh.new()
    lathe(dc, [(5.0, 0.0), (5.0, 5.5)] + arc(5.0, 6.0, 0.5)[1:] + [(2.9, 6.0), (2.9, 2.0), (0.0, 2.0)], mat=E_BLACK)
    lathe(dc, [(0.8, 2.0), (0.8, 5.0), (0.0, 5.0)], mat=E_CHROME)                      # the pin
    merge(bm, dc, back_matrix(0.0, -13.0))


# --- the moving parts ---------------------------------------------------------------------------------------------------

def build_knob(name, x, s):
    """A ribbed matte black knob, a recessed metal cap with an engraved line toward the back (12 o'clock)."""
    zb = sum(KNOB_HW)
    side = [(KNOB_R, z) for z in [zb + 0.6 + i * (KNOB_TOP - 1.6 - zb) / 4 for i in range(5)]]
    profile = ([(0.0, zb), (KNOB_R - 0.6, zb)] + side
               + [(KNOB_R - 0.25, KNOB_TOP - 0.3), (KNOB_R - 0.7, KNOB_TOP), (RECESS_R, KNOB_TOP),
                  (RECESS_R, KNOB_TOP - 0.45), (CAP_R, KNOB_TOP - 0.45), (CAP_R, KNOB_TOP - 0.3),
                  (CAP_R - 0.3, KNOB_TOP - 0.15), (0.0, KNOB_TOP - 0.15)])
    body_segments = len(profile) - 1 - 3
    mats = [0] * body_segments + [1, 1, 1]

    def ribs(r, a):
        return r - RIB_DEPTH * (0.5 - 0.5 * math.cos(RIBS * a)) if r > KNOB_R - 0.3 else r
    bm = bmesh.new()
    lathe(bm, profile, n=4 * RIBS, mat=mats, radius=ribs)
    for f in bm.faces:                                     # flat where flat: the bottom, rim, recess and cap
        f.normal_update()
        if abs(f.normal.z) > 0.999:
            f.smooth = False
    ob = new_object(name, bm, ["mat_knob_body", "mat_knob_cap"], location=on_face(x, s), weighted=False)
    groove = bmesh.new()
    top = KNOB_TOP - 0.15
    box(groove, -GROOVE_W / 2, GROOVE_W / 2, 0.0, CAP_R + 0.5, top - GROOVE_DEPTH, top + 1.0, 0)
    cut(ob, groove, "mat_black")
    ob.modifiers.new("weighted", "WEIGHTED_NORMAL").keep_sharp = True
    return ob


def cut(ob, bm, mat):
    """Cuts the closed volume bm (mm, in ob's own frame) out of ob; the new faces take mat."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.scale(bm, vec=(0.001, 0.001, 0.001), verts=bm.verts[:])
    me = bpy.data.meshes.new(f"{ob.name}_cut")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(MATS[mat])
    tool = bpy.data.objects.new(me.name, me)
    bpy.context.view_layer.update()                       # ob's matrix_world is stale until the scene updates
    tool.matrix_world = ob.matrix_world.copy()
    bpy.context.scene.collection.objects.link(tool)
    mod = ob.modifiers.new("cut", 'BOOLEAN')
    mod.operation, mod.solver, mod.object, mod.material_mode = 'DIFFERENCE', 'EXACT', tool, 'TRANSFER'
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    new = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear()
    old, ob.data = ob.data, new
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(tool)
    bpy.data.meshes.remove(me)


def switch_pivot():
    """Deep in the switch, as a real one pivots: thrown kToggleTiltDeg, the stem just meets the bore's rim."""
    tilt = math.radians(VIEW["kToggleTiltDeg"])
    return SWITCH_TOP - (SWITCH_BORE - SWITCH_STEM / math.cos(tilt)) / math.tan(tilt)


def superellipse(a, b, e, z, n=32):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        pts.append((a * math.copysign(abs(c) ** (2 / e), c), b * math.copysign(abs(s) ** (2 / e), s), z))
    return pts


def build_switch(name, x, s):
    """A short black lever: a round stem rising out of the bushing, flattening into a paddle across the throw."""
    p = switch_pivot()
    st, (pa, pb) = SWITCH_STEM, PADDLE
    rings = [(st, st, 2.0, -1.0), (st, st, 2.0, 7.0), (pa * 0.8, pb * 1.1, 3.0, 8.0), (pa, pb, 4.0, 8.9),
             (pa, pb, 4.0, 10.2), (pa * 0.93, pb * 0.9, 4.0, 10.6), (pa * 0.8, pb * 0.75, 4.0, SWITCH_HEIGHT)]
    bm = bmesh.new()
    loft(bm, [superellipse(a, b, e, z - p) for a, b, e, z in rings], 0)
    return new_object(name, bm, ["mat_lever"], location=on_face(x, s, p))


def build_footswitch(name, x):
    """A low rubber cap in a thin chrome ring: the ring's rounded lip just below the rubber's dome."""
    ri, ro, top = FS_RING
    rr, rtop = FS_RUBBER
    bm = bmesh.new()
    lathe(bm, [(0.0, 9.0), (ro, 9.0)] + arc(ro, top, 0.5) + [(ri, top), (ri, top - 0.8), (0.0, top - 0.8)], mat=0)
    dome = [(rr * (1 - i / 8), rtop - 0.5 + 0.5 * math.sin(math.pi / 2 * (i / 8) ** 0.5)) for i in range(1, 9)]
    lathe(bm, [(0.0, top - 0.8), (rr, top - 0.8), (rr, rtop - 0.5)] + dome, mat=1)
    return new_object(name, bm, ["mat_chrome", "mat_rubber"], location=on_face(x, FOOTSWITCH_S))


def build_led(name, x):
    """A light pipe nearly flush with the face, in a thin black ring."""
    bm = bmesh.new()
    lathe(bm, [(0.0, -0.3), (2.6, -0.3), (2.6, 0.2), (2.3, 0.45), (1.8, 0.45)], mat=0, smooth=False)
    lathe(bm, [(1.8, 0.45)] + [(1.8 * math.cos(a), 0.45 + 0.25 * math.sin(a))
                               for a in (math.pi / 2 * i / 6 for i in range(1, 7))], n=48, mat=1)
    return new_object(name, bm, ["mat_led_ring", "mat_led"], location=on_face(x, LED_S))


def controls():
    c = [{"id": n, "node": n, "kind": "knob", "param": i} for i, (n, _, _) in enumerate(KNOBS)]
    c += [{"id": f"toggle_{i + 1}", "node": f"toggle_{i + 1}", "kind": "toggle", "positions": 3, "param": 9 + i}
          for i in range(len(SWITCHES))]
    c += [{"id": n, "node": n, "kind": "footswitch", "param": 15 + i} for i, (n, _) in enumerate(FOOTSWITCHES)]
    c += [{"id": f"led_{i + 1}", "node": f"led_{i + 1}", "kind": "led", "follows": n}
          for i, (n, _) in enumerate(FOOTSWITCHES)]
    return c


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="make_wedge.py", description="Builds the wedge pedal.")
    ap.add_argument("out", help="the folder to write wedge.glb and wedge.controls.json into")
    ap.add_argument("--color", default=DEFAULT_COLOR, help="the face's paint, as #rrggbb (default %(default)s)")
    args = ap.parse_args(argv)
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", args.color):
        ap.error(f'the color is #rrggbb, like {DEFAULT_COLOR}, not "{args.color}"')
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    make_materials(args.color)
    parts = [build_enclosure()]
    parts += [build_knob(n, x, s) for n, x, s in KNOBS]
    parts += [build_switch(f"toggle_{i + 1}", x, s) for i, (_, x, s) in enumerate(SWITCHES)]
    parts += [build_footswitch(n, x) for n, x in FOOTSWITCHES]
    parts += [build_led(f"led_{i + 1}", x) for i, (_, x) in enumerate(FOOTSWITCHES)]

    for ob in bpy.context.scene.objects:
        ob.select_set(ob in parts)
    bpy.ops.export_scene.gltf(filepath=str(out / "wedge.glb"), export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False,
                              export_animations=False)
    (out / "wedge.controls.json").write_text(json.dumps({"controls": controls()}, indent=2) + "\n")
    print(f"wrote {out / 'wedge.glb'} and {out / 'wedge.controls.json'}")


main()
