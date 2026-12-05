# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""A neutral pedal enclosure for trying the look: a painted box with two knobs, a toggle, a footswitch and an LED, so
the light, the metal and the shadows show at once. Its shape is nobody's pedal.

  blender -b --factory-startup -noaudio -P make_enclosure.py -- <out folder> [--color "#8a9aa8"]

Writes enclosure.glb and enclosure.controls.json. Blender axes: +X right, +Y toward the back, +Z up, 1 unit = 1 m; the
glTF export turns +Z up into +Y up. The origin is the box's center, so the top face is at +TOP. Each movable part is its
own object resting unturned with its origin at its pivot (the viewer turns a knob about its up axis, leans a toggle about
its front-to-back axis and presses a footswitch straight down); everything that doesn't move is part of `enclosure`.

Lessons built in from fixing real models: knobs small and machined (a diamond knurl, chamfered ends, a recessed top, a
black slot for the pointer), on the pot's nut and bushing, never a big smooth cup; a toggle's bat short and thin, as a
mini toggle's is; a footswitch's cap full size over a nut no wider than the washer under it; a sharp
panel edge (a soft one read as cheap plastic); thread crests and roots shaded sharp (smooth shading melts a thread into
a blur); a bushing top that slopes into its hole; weighted normals and bevels after the shape is made, so big flat faces
shade flat right up to their rounded edges.
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import bmesh
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))     # the look folder: constants.py, ViewConstants.h
from constants import read_constants  # noqa: E402

VIEW = read_constants()

W, D, H = 95.0, 120.0, 36.0          # mm: width (x), depth (y), height (z)
CORNER, EDGE = 6.0, 0.6              # the vertical edges' radius; the top and bottom rims' bevel (sharp, not soft)
TOP = H / 2
KNOBS = {"knob_1": (-24.0, 32.0), "knob_2": (24.0, 32.0)}
TOGGLE, LED, FOOTSWITCH = (0.0, 6.0), (0.0, -14.0), (0.0, -36.0)
# A machined aluminum knob (mm) on a pot's washer, hex nut and threaded bushing: a diamond knurl between a chamfer at
# each end, a flat rim round a shallow recessed top, a black slot from the top's center down the side (the pointer, at
# 12 o'clock) and a set-screw hole opposite it. Small and short, as real pedal knobs are; a big smooth cup reads as a toy.
KNOB = {"d": 15.0, "top": 19.0, "washer": 0.5, "washer_d": 11.0, "nut": 1.6, "nut_d": 11.0, "bushing": 1.6,
        "bushing_d": 7.0, "chamfer_bottom": 0.7, "chamfer_bottom_in": 0.55, "chamfer_top": 0.8, "recess_d": 10.4,
        "recess_floor_d": 9.8, "recess_depth": 0.4, "knurl_around": 48, "knurl_row": 1.45, "knurl_flat": 0.62,
        "knurl_depth": 0.16, "slot_w": 1.1, "slot_top_depth": 1.5, "slot_side_depth": 1.0, "hole_d": 2.5,
        "hole_depth": 1.2, "hole_height": 0.5}
DEFAULT_COLOR = "#8a9aa8"            # a quiet grey-blue
MATS = {}


def mm(v):
    return v / 1000.0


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
    # Powder coat with a sheen: the softbox's reflection brightens the top's far corner, as in product photos.
    material("mat_enclosure", linear(paint), 0.3)
    # Machined aluminum sides, a bead-blasted top: a smooth top mirrors the softbox and reads white.
    material("mat_knob_metal", (0.6, 0.6, 0.6), 0.45, metal=1.0)
    material("mat_knob_top", (0.728, 0.736, 0.736), 0.8, metal=1.0)
    # Polished nuts, bushings, the bat and the footswitch: at 0.2 the softbox blurred into every flat top and the
    # washers read white from above; 0.12 reads like the chrome in photos.
    material("mat_chrome", (0.95, 0.95, 0.95), 0.12, metal=1.0)
    # The LED bezel's funnel: dark polished metal, the black ring photos show, still streaking faintly at an angle.
    material("mat_led_funnel", (0.04, 0.04, 0.04), 0.15, metal=1.0)
    # The LED's dome: off at rest; the viewer and the plugin light it (kLedOnLinear) when the footswitch is on.
    material("mat_led", (0.9, 0.9, 0.9), 0.1)
    # The knob's pointer slot and set-screw hole: the dark of a cut into the metal.
    material("mat_black", (0.02, 0.02, 0.02), 0.5)


# --- mesh helpers: sizes in mm, outlines counterclockwise seen from +Z ---------------------------------------------------

def circle(r, n=64, phase=0.0):
    return [(r * math.cos(phase + 2 * math.pi * i / n), r * math.sin(phase + 2 * math.pi * i / n)) for i in range(n)]


def rounded_rect(w, d, r, seg=12):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180),
                       (w / 2 - r, -d / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def add_prism(bm, pts, z0, z1, mat=0, top=True, bottom=False, smooth=False):
    lo = [bm.verts.new((mm(x), mm(y), mm(z0))) for x, y in pts]
    hi = [bm.verts.new((mm(x), mm(y), mm(z1))) for x, y in pts]
    faces = []
    if top:
        faces.append(bm.faces.new(hi))
    if bottom:
        faces.append(bm.faces.new(list(reversed(lo))))
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        wall = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        wall.smooth = smooth
        faces.append(wall)
    for f in faces:
        f.material_index = mat
    return lo, hi


def add_lathe(bm, profile, n=64, mat=0, smooth=True, sharp_rings=False, at=(0.0, 0.0)):
    """Revolves a profile [(r, z), ...] (mm, bottom to top) about a vertical axis at `at`. r = 0 is a pole. mat is one
    material index or one per segment. sharp_rings: smooth around each band, sharp where two bands meet (a thread)."""
    rings = [[bm.verts.new((mm(at[0]), mm(at[1]), mm(z)))] if abs(r) < 1e-9 else
             [bm.verts.new((mm(at[0] + x), mm(at[1] + y), mm(z))) for x, y in circle(r, n)] for r, z in profile]
    for s, (lo, hi) in enumerate(zip(rings, rings[1:])):
        for i in range(n):
            j = (i + 1) % n
            quad = [lo[i % len(lo)], lo[j % len(lo)], hi[j % len(hi)], hi[i % len(hi)]]
            quad = [v for k, v in enumerate(quad) if v not in quad[:k]]
            f = bm.faces.new(quad)
            f.smooth, f.material_index = smooth, mat[s] if isinstance(mat, (list, tuple)) else mat
    if sharp_rings:
        for ring in (r for r in rings[1:-1] if len(r) > 1):
            for i, v in enumerate(ring):
                e = bm.edges.get((v, ring[(i + 1) % n]))
                if e is not None:
                    e.smooth = False


def thread_profile(r_crest, depth, pitch, z0, z1):
    pts, z, crest = [(r_crest - depth, z0)], z0 + pitch / 4, True
    while z < z1 - pitch / 4:
        pts.append((r_crest if crest else r_crest - depth, z))
        z, crest = z + pitch / 2, not crest
    return pts + [(r_crest - depth, z1)]


def hex_nut(bm, r_corner, r_hole, z0, z1, at, mat=0, n=96, chamfer_deg=30.0):
    """A hex nut: six flat sides, a chamfer cone cutting its corners, a flat top round the hole."""
    a = r_corner * math.cos(math.pi / 6)
    r_top = a * 0.92
    tan = math.tan(math.radians(chamfer_deg))
    rows = [[] for _ in range(6)]
    for i in range(n):
        t = 2.0 * math.pi * i / n
        d = a / math.cos((2.0 * math.pi * i / n) % (math.pi / 3) - math.pi / 6)
        z = z1 - (d - r_top) * tan
        for row, (rr, zz) in zip(rows, ((d, z0), (d, z), (d, z), (r_top, z1), (r_top, z1), (r_hole, z1))):
            row.append(bm.verts.new((mm(at[0] + rr * math.cos(t)), mm(at[1] + rr * math.sin(t)), mm(zz))))
    foot, side, outer, inner, top, hole = rows
    for i in range(n):
        j = (i + 1) % n
        for quad, smooth in (((foot[i], foot[j], side[j], side[i]), False),
                             ((outer[i], outer[j], inner[j], inner[i]), True),
                             ((top[i], top[j], hole[j], hole[i]), False)):
            f = bm.faces.new(quad)
            f.smooth, f.material_index = smooth, mat


def rounded_top(r, z_top, rho, steps=6):
    return [(r - rho + rho * math.cos(a), z_top - rho + rho * math.sin(a))
            for a in (math.pi / 2 * i / steps for i in range(steps + 1))]


def new_object(name, bm, mats, location=(0.0, 0.0, 0.0), weighted=True):
    for f in bm.faces:
        f.normal_update()
    me = bpy.data.meshes.new(name + "_mesh")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(MATS[m])
    ob = bpy.data.objects.new(name, me)
    ob.location = tuple(mm(v) for v in location)
    bpy.context.scene.collection.objects.link(ob)
    if weighted:
        add_weighted_normals(ob)
    return ob


def add_weighted_normals(ob):
    wn = ob.modifiers.new("weighted", "WEIGHTED_NORMAL")
    wn.keep_sharp = True


# --- the parts ---------------------------------------------------------------------------------------------------------

def bushing(bm, at, r_crest, z0, z1, r_hole, mat):
    """A threaded bushing whose top slopes into its hole, as real ones are turned."""
    lip = r_crest - 0.35
    add_lathe(bm, thread_profile(r_crest, 0.3, 0.6, z0, z1) + [(lip - 0.4, z1 + 0.35), (r_hole, z1 + 0.35),
                                                              (r_hole, z1 - 1.5), (0.0, z1 - 1.5)],
              mat=mat, sharp_rings=True, at=at)


def build_enclosure():
    bm = bmesh.new()
    outline = rounded_rect(W, D, CORNER)
    lo, hi = add_prism(bm, outline, -TOP, TOP, mat=0, top=True, bottom=True, smooth=True)
    rims = [e for e in bm.edges if len(e.verts) == 2 and all(v in hi for v in e.verts) or all(v in lo for v in e.verts)]
    bmesh.ops.bevel(bm, geom=rims, offset=mm(EDGE), offset_type='OFFSET', segments=3, profile=0.5, affect='EDGES')
    # the toggle's and the footswitch's hardware, which doesn't move: washer, nut, threaded bushing
    # (washer: inner, outer radius; nut: corner radius, height; thread: crest radius, length), in mm: a mini toggle's
    # M6 bushing under an 8 mm nut; a footswitch's M12 bushing under a 13 mm nut
    for (x, y), washer, nut, thread in ((TOGGLE, (3.3, 5.25), (4.5, 1.8), (3.0, 4.5)),
                                        (FOOTSWITCH, (6.2, 8.0), (7.5, 2.4), (6.0, 6.4))):
        z = TOP
        add_lathe(bm, [(washer[1], z), (washer[1], z + 0.5), (washer[0], z + 0.5)], mat=1, smooth=False, at=(x, y))
        hex_nut(bm, nut[0], thread[0] - 0.1, z + 0.5, z + 0.5 + nut[1], (x, y), mat=1)
        bushing(bm, (x, y), thread[0], z + 0.5 + nut[1], z + 0.5 + nut[1] + thread[1], thread[0] - 1.2, 1)
    k = KNOB    # each knob's pot: washer, nut and threaded bushing, mostly under the knob, seen from the side
    for x, y in KNOBS.values():
        z = TOP + k["washer"]
        add_lathe(bm, [(k["washer_d"] / 2, TOP), (k["washer_d"] / 2, z), (k["bushing_d"] / 2, z)], mat=1, smooth=False,
                  at=(x, y))
        hex_nut(bm, k["nut_d"] / 2, k["bushing_d"] / 2 - 0.1, z, z + k["nut"], (x, y), mat=1)
        z += k["nut"]
        add_lathe(bm, thread_profile(k["bushing_d"] / 2, 0.25, 0.5, z, z + k["bushing"]), mat=1, sharp_rings=True,
                  at=(x, y))
    return new_object("enclosure", bm, ["mat_enclosure", "mat_chrome"])


def knurl_tube(k, z_lo, z_hi):
    """The diamond knurl as a closed tube (meters) from below z_lo to above z_hi; the knob's turned outline trims it.
    k["knurl_around"] diamonds around, k["knurl_row"] tall, each a flat-topped pyramid: its flat k["knurl_flat"] of the
    diamond across, between grooves k["knurl_depth"] deep. A grid in half-diamond steps: a diamond's center where
    column + row is odd, a groove crossing where it's even."""
    r, dk, f, n_d = mm(k["d"]) / 2, mm(k["knurl_depth"]), k["knurl_flat"], k["knurl_around"]
    cols, dz = 2 * n_d, mm(k["knurl_row"]) / 2
    z_start = z_lo - dz * (math.ceil(mm(0.5) / dz) + 1)
    rows = math.ceil((z_hi - z_start) / dz) + 2
    bm = bmesh.new()

    def vert(radius, a, z):
        th = math.pi * a / n_d
        return bm.verts.new((radius * math.cos(th), radius * math.sin(th), z))
    groove = {(a, b): vert(r - dk, a, z_start + b * dz) for b in range(rows + 1) for a in range(cols) if (a + b) % 2 == 0}
    for b in range(1, rows):
        for a in range(cols):
            if (a + b) % 2 == 0:
                continue
            z = z_start + b * dz
            vl, vr = groove[(a - 1) % cols, b], groove[(a + 1) % cols, b]
            vd, vu = groove[a, b - 1], groove[a, b + 1]
            pl, pr, pd, pu = vert(r, a - f, z), vert(r, a + f, z), vert(r, a, z - f * dz), vert(r, a, z + f * dz)
            for quad in ((pd, pr, pu, pl), (vd, vr, pr, pd), (vr, vu, pu, pr), (vu, vl, pl, pu), (vl, vd, pd, pl)):
                bm.faces.new(quad)
    for end, (row_a, row_b), z in ((0, (0, 1), z_start - dz), (1, (rows, rows - 1), z_start + (rows + 1) * dz)):
        zig = [groove[a, row_a] if (a + row_a) % 2 == 0 else groove[a, row_b] for a in range(cols)]
        ring = [vert(r - dk, a, z) for a in range(cols)]
        for a in range(cols):
            j = (a + 1) % cols
            bm.faces.new((ring[a], ring[j], zig[j], zig[a]) if end == 0 else (zig[a], zig[j], ring[j], ring[a]))
        bm.faces.new(ring[::-1] if end == 0 else ring)
    if any(len(e.link_faces) != 2 for e in bm.edges):
        raise RuntimeError("the knurl's tube isn't closed: the cuts need a solid")
    return bm


def knob_envelope(k, z_body, top):
    """The knob's turned outline as a closed solid (mm in, meters out): the flat bottom, its chamfer, a side just past
    the knurl's flats (so only the chamfers trim the knurl), the 45-degree top chamfer, the flat rim, and the recess."""
    r, cb, cbi, ct, out = k["d"] / 2, k["chamfer_bottom"], k["chamfer_bottom_in"], k["chamfer_top"], 0.3
    rr, rf, rd = k["recess_d"] / 2, k["recess_floor_d"] / 2, k["recess_depth"]
    bm = bmesh.new()
    add_lathe(bm, [(0.0, z_body), (r - cbi, z_body), (r + out, z_body + cb * (cbi + out) / cbi),
                   (r + out, top - ct - out), (r - ct, top), (rr, top), (rf, top - rd), (0.0, top - rd)][::-1], n=96)
    bm.normal_update()
    for f in bm.faces:
        f.smooth = abs(f.normal.z) < 0.999                    # the bottom, rim and floor flat; the turned sides smooth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def slot_cutter(k, z_body, top):
    """The pointer slot's volume (meters), toward the back (+Y, 12 o'clock from above): k["slot_w"] wide, from the top's
    center out across the top k["slot_top_depth"] deep, then down the side k["slot_side_depth"] deep past the bottom."""
    r, w, out = mm(k["d"]) / 2, mm(k["slot_w"]) / 2, mm(1.0)
    zf, ys = top - mm(k["slot_top_depth"]), r - mm(k["slot_side_depth"])
    outline = [(0.0, zf), (ys, zf), (ys, z_body - out), (r + out, z_body - out), (r + out, top + out), (0.0, top + out)]
    bm = bmesh.new()
    sides = [[bm.verts.new((x, y, z)) for y, z in outline] for x in (-w, w)]
    bm.faces.new(sides[0])
    bm.faces.new(sides[1][::-1])
    for i in range(len(outline)):
        j = (i + 1) % len(outline)
        bm.faces.new((sides[0][i], sides[0][j], sides[1][j], sides[1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def hole_cutter(k, z_body, n=24):
    """The set-screw hole's volume (meters), opposite the slot: k["hole_d"] across, at k["hole_height"] of the body."""
    r, rh = mm(k["d"]) / 2, mm(k["hole_d"]) / 2
    zc = z_body + mm(k["hole_height"] * (k["top"] - k["washer"] - k["nut"] - k["bushing"]))
    bm = bmesh.new()
    ends = [[bm.verts.new((x, y, zc + z)) for x, z in circle(rh, n)]
            for y in (-(r - mm(k["knurl_depth"] + k["hole_depth"])), -(r + mm(1.0)))]
    bm.faces.new(ends[0])
    bm.faces.new(ends[1][::-1])
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ends[0][i], ends[0][j], ends[1][j], ends[1][i])).smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def cut(ob, cutters):
    """Shapes ob with closed volumes, in order, with Blender's exact Boolean: (bmesh, 'INTERSECT' or 'DIFFERENCE',
    material). The faces a volume leaves take its material; the result replaces ob's mesh."""
    tools = []
    for i, (bm, operation, mat) in enumerate(cutters):
        me = bpy.data.meshes.new(f"{ob.name}_cut{i}")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(MATS[mat])
        tool = bpy.data.objects.new(me.name, me)
        tool.location = ob.location
        bpy.context.scene.collection.objects.link(tool)
        mod = ob.modifiers.new(me.name, 'BOOLEAN')
        mod.operation, mod.solver, mod.object, mod.material_mode = operation, 'EXACT', tool, 'TRANSFER'
        tools.append(tool)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear()
    old, ob.data = ob.data, me
    bpy.data.meshes.remove(old)
    for tool in tools:
        tm = tool.data
        bpy.data.objects.remove(tool)
        bpy.data.meshes.remove(tm)


def facing_up_to(ob, old, new, min_nz=0.5):
    """Gives material new to ob's faces of material old that face up: the rim, the recess and the top chamfer."""
    me = ob.data
    if MATS[new].name not in me.materials:
        me.materials.append(MATS[new])
    i_old, i_new = me.materials.find(MATS[old].name), me.materials.find(MATS[new].name)
    for p in me.polygons:
        if p.material_index == i_old and p.normal.z > min_nz:
            p.material_index = i_new


def build_knob(name, at):
    k = KNOB
    z_body, top = mm(k["washer"] + k["nut"] + k["bushing"]), mm(k["top"])
    ob = new_object(name, knurl_tube(k, z_body + mm(k["chamfer_bottom"]), top), ["mat_knob_metal"],
                    location=(at[0], at[1], TOP), weighted=False)
    cut(ob, [(knob_envelope(k, k["washer"] + k["nut"] + k["bushing"], k["top"]), 'INTERSECT', "mat_knob_metal"),
             (slot_cutter(k, z_body, top), 'DIFFERENCE', "mat_black"),
             (hole_cutter(k, z_body), 'DIFFERENCE', "mat_black")])
    facing_up_to(ob, "mat_knob_metal", "mat_knob_top")
    add_weighted_normals(ob)
    return ob


TOGGLE_TOP = 0.5 + 1.8 + 4.5          # mm: the toggle's bushing top above the panel (washer, nut, thread)
TOGGLE_BORE = 3.0 - 1.2               # its bore's radius
TOGGLE_STEM, TOGGLE_BALL = 1.1, 1.3   # the bat's stem and ball radii: a mini toggle's bat is a thin rod with a small ball
TOGGLE_HEIGHT = 11.0                  # the ball's top above the panel; a tall bat reads as a toy


def toggle_pivot():
    """How far above the panel the bat pivots: deep in the switch, as a real one does, so thrown by kToggleTiltDeg the
    stem just reaches the bore's rim at the bushing's top. The viewer leans the bat about its origin there."""
    tilt = math.radians(VIEW["kToggleTiltDeg"])
    return TOGGLE_TOP - (TOGGLE_BORE - TOGGLE_STEM / math.cos(tilt)) / math.tan(tilt)


def build_toggle():
    bm = bmesh.new()
    pivot = toggle_pivot()
    c = TOGGLE_HEIGHT - TOGGLE_BALL - pivot                     # the ball's center above the pivot
    low = -math.acos(TOGGLE_STEM / TOGGLE_BALL)                 # where the ball meets the stem
    ball = [(TOGGLE_BALL * math.cos(a), c + TOGGLE_BALL * math.sin(a)) for a in (low * (1 - i / 6) for i in range(7))]
    ball += [(TOGGLE_BALL * math.cos(a), c + TOGGLE_BALL * math.sin(a)) for a in (math.pi / 2 * i / 8 for i in range(1, 8))]
    add_lathe(bm, [(0.0, -1.0), (TOGGLE_STEM, -1.0)] + ball + [(0.0, c + TOGGLE_BALL)], n=48, mat=0)
    return new_object("toggle_1", bm, ["mat_chrome"], location=(TOGGLE[0], TOGGLE[1], TOP + pivot))


def build_footswitch():
    bm = bmesh.new()
    # the plunger above the bushing (which ends 9.3 mm up): a neck, then the cap, its top edge rounded
    z0, neck, cap_r, cap_top = 9.0, 11.9, 5.2, 16.6
    add_lathe(bm, [(0.0, z0), (3.7, z0), (3.7, neck), (cap_r, neck)] + rounded_top(cap_r, cap_top, 0.8)[1:]
              + [(0.0, cap_top)], n=64, mat=0)
    return new_object("footswitch_1", bm, ["mat_chrome"], location=(FOOTSWITCH[0], FOOTSWITCH[1], TOP))


def build_led():
    bm = bmesh.new()
    bezel = [(4.4, 0.0)] + rounded_top(4.4, 2.0, 0.6)[:-1] + [(3.4, 2.0)]
    add_lathe(bm, bezel, mat=0)
    add_lathe(bm, [(3.4, 2.0), (2.1, 0.9)], mat=1)                                   # the funnel
    dome = [(2.1 * math.cos(a), 0.9 + 1.4 * math.sin(a)) for a in (math.pi / 2 * i / 6 for i in range(7))]
    add_lathe(bm, dome, n=48, mat=2)
    return new_object("led_1", bm, ["mat_chrome", "mat_led_funnel", "mat_led"], location=(LED[0], LED[1], TOP))


CONTROLS = [
    {"id": "knob_1", "node": "knob_1", "kind": "knob", "param": 0},
    {"id": "knob_2", "node": "knob_2", "kind": "knob", "param": 1},
    {"id": "toggle_1", "node": "toggle_1", "kind": "toggle", "positions": 2, "param": 2},
    {"id": "footswitch_1", "node": "footswitch_1", "kind": "footswitch", "param": 3},
    {"id": "led_1", "node": "led_1", "kind": "led", "follows": "footswitch_1"},
]


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="make_enclosure.py", description="Builds the neutral pedal enclosure.")
    ap.add_argument("out", help="the folder to write enclosure.glb and enclosure.controls.json into")
    ap.add_argument("--color", default=DEFAULT_COLOR, help="the paint, as #rrggbb (default %(default)s)")
    args = ap.parse_args(argv)
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", args.color):
        ap.error(f'the color is #rrggbb, like {DEFAULT_COLOR}, not "{args.color}"')
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    make_materials(args.color)
    parts = [build_enclosure(), build_toggle(), build_footswitch(), build_led()]
    parts += [build_knob(name, at) for name, at in KNOBS.items()]

    for ob in bpy.context.scene.objects:
        ob.select_set(ob in parts)
    bpy.ops.export_scene.gltf(filepath=str(out / "enclosure.glb"), export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False,
                              export_animations=False)
    (out / "enclosure.controls.json").write_text(json.dumps({"controls": CONTROLS}, indent=2) + "\n")
    print(f"wrote {out / 'enclosure.glb'} and {out / 'enclosure.controls.json'}")


main()
