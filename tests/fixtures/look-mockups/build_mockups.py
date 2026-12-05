# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Builds the three test mockups as 3D models for the look workshop (kit/look/viewer/?look=<mockup>/look.json), built
like hardware: a deep chassis with chamfered edges (a wedge, thicker at the back), screens set into the panel behind a
bezel and clear glass with the trace lit underneath, knobs with a rounded fluted grip and a printed scale, and on the
instruments a keyboard body: angled end cheeks, a key well under the panel's lip with a felt strip, full-depth glossy
keys with gaps, white keys cut around the black ones, tapered black keys standing 11 mm proud, and a real key dip.
Every part is placed from the page's measured layout.json, so the model and the page agree. One CSS px is half a
millimeter; the window is the panel's face, and depth goes down from it.

  blender -b --factory-startup -noaudio -P build_mockups.py -- [tidewater-eq kiln-synth lattice-sampler juniper-synth meridian-synth alder-silver
  alder-black]

Writes <mockup>/out/model.glb and <mockup>/out/controls.json. Each movable part is its own node with its origin at its
pivot, resting at its page value's pose: a knob turns about its up axis, a fader slides along its slot, a toggle's bat
leans, a button sinks, a key tips down about a pivot behind the panel."""
import bmesh
import bpy
import json
import math
import os
import re
import sys
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "kit", "look"))
import blender_finish  # noqa: E402
import finishes  # noqa: E402
S = 0.0005            # meters per CSS px
WIN = (720, 420)      # the window, CSS px; each build reads its page's own size
FONTS = "/System/Library/Fonts/Supplemental"
CHEEK = 16            # end cheek width, px

# Heights in px, down from the panel's face (z = 0). From the owner's white keyboard study and real full-size keys: the
# whites 20 mm below the panel under a sloped hood and 18 mm tall at the front, the blacks 12 mm above them, about
# 9 mm of key front showing above the rail, and about 10 mm of dip at the front.
KEY = dict(hood=-28, white_top=-40, white_bottom=-76, black_top=-16, bed=-96, rail=-58, front_bottom=-116,
           back_bottom=-156, dip_deg=3.6)

SPECS = {
    "tidewater-eq": dict(
        title="Tidewater", font="Futura.ttc",
        colors=dict(panel=("#efeae0", 0.6), lcd=("#0f1716", 0.5), grid=("#2b3b38", 0.6), ink=("#1f2421", 0.6),
                    trace=("#3fbfae", 0.4, 0, 0, 1.4), knob=("#10302a", 0.22, 0, 0.8), top=("#10302a", 0.16, 0, 1.0),
                    line=("#f2efe8", 0.4), bezel=("#1b1d1c", 0.38)),
        knob="bakelite"),
    "kiln-synth": dict(
        title="Kiln", subtitle="Mono synth", font="Futura.ttc",
        colors=dict(panel=("#2a2624", 0.55), lcd=("#0e0d0c", 0.5), grid=("#3a342c", 0.6), ink=("#e9e3d7", 0.6),
                    trace=("#e2ad4a", 0.4, 0, 0, 1.4), knob=("#6e4c2c", 0.3, 1), cap=("#b8986a", 0.26, 1),
                    collar=("#2e2a27", 0.45, 1), line=("#1a1410", 0.4), bezel=("#141312", 0.38),
                    white=("#ece6d8", 0.16, 0, 1.0),
                    black=("#151413", 0.14, 0, 1.0), felt=("#5a1f1a", 1.0), bed=("#101010", 0.9),
                    cheek=("#4a2c1a", 0.42, 0, 0.35)),
        knob="bronze"),
    "lattice-sampler": dict(
        title="Lattice", subtitle="Granular sampler", font="HelveticaNeue.ttc",
        colors=dict(panel=("#c9ced4", 0.42, 1), lcd=("#0b111d", 0.5), grid=("#24304a", 0.6), ink=("#20252b", 0.6),
                    trace=("#5b86f2", 0.4, 0, 0, 1.4), cap=("#d0d4d8", 0.3, 1), capline=("#16191c", 0.5),
                    slot=("#1a1d21", 0.9), bezel=("#1d2126", 0.38),
                    white=("#f5f6f7", 0.16, 0, 1.0), black=("#1b1f24", 0.14, 0, 1.0),
                    felt=("#2a2e35", 1.0), bed=("#121417", 0.9), cheek=("#2b3036", 0.32, 1)),
        knob=None),
    "juniper-synth": dict(
        title="Juniper", subtitle="Poly synth", font="GillSans.ttc",
        colors=dict(panel=("#29372f", 0.36, 0, 0.35), lcd=("#0b0e0d", 0.5), grid=("#24332f", 0.6), ink=("#ebe5d6", 0.6),
                    trace=("#bfe3dc", 0.4, 0, 0, 1.3), heading=("#e09a6c", 0.5), rule=("#55645a", 0.6),
                    knob=("#e9e2d0", 0.52), top=("#ece6d5", 0.45), line=("#c97b4a", 0.32, 1), bezel=("#151a17", 0.38),
                    white=("#f2eee4", 0.16, 0, 1.0),
                    black=("#121513", 0.14, 0, 1.0), felt=("#3a2a22", 1.0), bed=("#0f1210", 0.9),
                    cheek=("#b7babc", 0.3, 1), plate=("#222d27", 0.45), rubber=("#1c1f1d", 0.78)),
        knob="softtouch"),
    # Held to the navy rack style doc (skills/look/reference/ui/navy-rack-crt.md): navy enamel with a soft sheen,
    # cream legends, cream caps on black knurled skirts, a green-black screen, black rails.
    "meridian-synth": dict(
        title="MERIDIAN", subtitle="Ensemble synth", font="DIN Alternate Bold.ttf",
        colors=dict(panel=("#30487f", 0.35, 0, 0.2), lcd=("#171b1b", 0.5), grid=("#22302a", 0.6), ink=("#f1eee6", 0.6),
                    trace=("#9fe3b0", 0.4, 0, 0, 1.3), heading=("#f1eee6", 0.55), rule=("#c9c3b3", 0.6),
                    knob=("#0e0f10", 0.42), collar=("#0e0f10", 0.38), cap=("#e6ddc9", 0.32),
                    line=("#0e0f10", 0.4), bezel=("#0d0e0f", 0.4),
                    white=("#f2eee4", 0.16, 0, 1.0),
                    black=("#121315", 0.14, 0, 1.0), felt=("#3a1f22", 1.0), bed=("#0f1011", 0.9),
                    cheek=("#1a1a1b", 0.45), plate=("#0e0f10", 0.5), rubber=("#1c1d1f", 0.78)),
        knob="knurled"),
    # Alder: one mono synth in two finishes, after the two references the owner liked in the first hunt. Chunky black
    # knobs with white pointer lines in both; an oscilloscope behind glass.
    "alder-silver": dict(
        title="ALDER", subtitle="Mono synth", font="Futura.ttc",
        colors=dict(panel={"finish": "bead-blasted-aluminum", "hex": "#dfe2e5"}, hood=("#3a3c40", 0.55, 1), plate_ink=("#e6e7e8", 0.6), lcd=("#08090a", 0.4), grid=("#1c1f22", 0.6), ink=("#1e2124", 0.6),
                    trace=("#e8f1ff", 0.4, 0, 0, 1.4), heading=("#1e2124", 0.55), rule=("#55595e", 0.6),
                    knob=("#151618", 0.45), collar=("#151618", 0.4), cap=("#1b1c1e", 0.35), line=("#f2f2ee", 0.5),
                    bezel=("#111214", 0.4), white=("#f2f1ec", 0.16, 0, 1.0), black=("#121315", 0.14, 0, 1.0),
                    felt=("#3a1f22", 1.0), bed=("#0f1011", 0.9), cheek=("#2a2b2e", 0.35, 1), plate=("#151618", 0.5),
                    rubber=("#1c1d1f", 0.78)),
        knob="knurled"),
    "alder-black": dict(
        title="ALDER", subtitle="Mono synth", font="Futura.ttc",
        colors=dict(panel=("#141517", 0.48, 0.5), lcd=("#08090a", 0.4), grid=("#2a2118", 0.6), ink=("#ecebe6", 0.6),
                    trace=("#ffb35c", 0.4, 0, 0, 1.3), heading=("#ecebe6", 0.55), rule=("#8a8c90", 0.6),
                    knob=("#151618", 0.45), collar=("#151618", 0.4), cap=("#1b1c1e", 0.35), line=("#f2f2ee", 0.5),
                    bezel=("#0b0c0d", 0.4), white=("#f2f1ec", 0.16, 0, 1.0), black=("#121315", 0.14, 0, 1.0),
                    felt=("#3a1f22", 1.0), bed=("#0f1011", 0.9), cheek=("#5b3a22", 0.42, 0, 0.35),
                    plate=("#0e0f10", 0.5), rubber=("#1c1d1f", 0.78)),
        knob="knurled"),
}


def lin(hexs):
    c = [int(hexs[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def material(name, spec):
    """spec: (hex, roughness, metallic, clear coat, emission strength), or a named finish:
    {"finish": <finishes.json name>, "hex": <the color>, "part": <the part, "face" if left out>}."""
    if isinstance(spec, dict):
        f = finishes.finish(spec["finish"], spec.get("part", "face"), spec.get("hex"))
        return blender_finish.make_material(name, f)
    hexs, rough, metal, coat, glow = (*spec, 0, 0, 0)[:5]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hexs), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.05
    if glow:
        b.inputs["Emission Color"].default_value = (*lin(hexs), 1)
        b.inputs["Emission Strength"].default_value = glow
    return m


def glass():
    """Clear screen glass: the viewer's transmission shows the lit trace through it and reflects the room on top."""
    m = bpy.data.materials.new("mat_glass")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (1, 1, 1, 1)
    b.inputs["Roughness"].default_value = 0.03
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["IOR"].default_value = 1.5
    return m


def P(x, y, z=0.0):
    return Vector(((x - WIN[0] / 2) * S, (WIN[1] / 2 - y) * S, z * S))


def smooth_bevel(o, width, segments):
    md = o.modifiers.new("bevel", "BEVEL")
    md.width, md.segments, md.limit_method = width * S, segments, "ANGLE"
    md.angle_limit, md.harden_normals = math.radians(30), True
    for p in o.data.polygons:
        p.use_smooth = True
    # Smooth shading over a boolean's long thin triangles streaks a flat face; weighting each corner's normal by its
    # face's area keeps flat faces flat and only the bevels round.
    wn = o.modifiers.new("weighted", "WEIGHTED_NORMAL")
    wn.mode, wn.keep_sharp = "FACE_AREA", True


def mesh_object(name, bm, mat):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    return o


def extrude_ring(bm, ring0, ring1):
    """Two matching loops of vertices: side quads between them and a cap on each."""
    n = len(ring0)
    for i in range(n):
        bm.faces.new((ring0[i], ring0[(i + 1) % n], ring1[(i + 1) % n], ring1[i]))
    bm.faces.new(ring0)
    bm.faces.new(list(reversed(ring1)))


def prism(name, profile, x0, x1, mat, bevel=0, segments=4):
    """A side profile [(y, z) px] run across from x0 to x1: a chassis, a cheek."""
    bm = bmesh.new()
    a = [bm.verts.new(P(x0, y, z)) for y, z in profile]
    b = [bm.verts.new(P(x1, y, z)) for y, z in profile]
    extrude_ring(bm, a, b)
    o = mesh_object(name, bm, mat)
    if bevel:
        smooth_bevel(o, bevel, segments)
    return o


def extrude(name, outline, z0, z1, mat, bevel=0, segments=3):
    """A top outline [(x, y) px] run down from z1 to z0: a white key."""
    bm = bmesh.new()
    a = [bm.verts.new(P(x, y, z0)) for x, y in outline]
    b = [bm.verts.new(P(x, y, z1)) for x, y in outline]
    extrude_ring(bm, a, b)
    o = mesh_object(name, bm, mat)
    if bevel:
        smooth_bevel(o, bevel, segments)
    return o


def hull(name, pts, mat, bevel=0, segments=3):
    bm = bmesh.new()
    for x, y, z in pts:
        bm.verts.new(P(x, y, z))
    bmesh.ops.convex_hull(bm, input=bm.verts)
    o = mesh_object(name, bm, mat)
    if bevel:
        smooth_bevel(o, bevel, segments)
    return o


def fluted(name, cx, cy, r, z0, z1, flutes, depth, mat, taper=0.9):
    """A knob's grip, tall and tapering toward the top: rounded grooves with wide lands between, soft to the touch
    rather than sharply ridged."""
    n = flutes * 12
    bm = bmesh.new()
    rings = []
    for z, scale in ((z0, 1.0), (z1, taper)):
        ring = []
        for i in range(n):
            t = 2 * math.pi * i / n
            rr = (r - depth * ((1 + math.cos(flutes * t)) / 2) ** 4) * scale
            ring.append(bm.verts.new(P(cx + rr * math.cos(t), cy + rr * math.sin(t), z)))
        rings.append(ring)
    extrude_ring(bm, *rings)
    o = mesh_object(name, bm, mat)
    smooth_bevel(o, 0.8, 3)
    return o


def box(name, x0, y0, x1, y1, z0, z1, mat, bevel=0, segments=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object
    o.name = name
    o.scale = ((x1 - x0) * S, (y1 - y0) * S, (z1 - z0) * S)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bevel:
        smooth_bevel(o, bevel, segments)
    return o


def cylinder(name, x, y, r, z0, z1, mat, bevel=0, segments=4, vertices=128):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=r * S, depth=(z1 - z0) * S, location=P(x, y, (z0 + z1) / 2))
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    if bevel:
        smooth_bevel(o, bevel, segments)
    return o


def cut(target, cutter):
    md = target.modifiers.new("cut", "BOOLEAN")
    md.operation, md.solver, md.object, md.material_mode = "DIFFERENCE", "EXACT", cutter, "TRANSFER"
    cutter.hide_set(True)
    cutter.hide_render = True
    CUTTERS.append(cutter)


def pivot(name, at, parts, turn=0.0):
    """A node at its pivot, holding its parts: what the viewer moves. turn: a turn about up, in radians, so the axis the
    viewer leans a toggle about (its node's Z in the viewer) runs where the switch throws."""
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = at
    e.rotation_euler = (0, 0, turn)
    bpy.context.view_layer.update()
    for p in parts:
        p.parent = e
        p.matrix_parent_inverse = e.matrix_world.inverted()
    return e


def text(body, x, y, size, mat, font, align="CENTER", z=0.12, raised=0.0):
    """Printed legend, or with raised (px) a moulded logo standing off the panel with bevelled edges."""
    bpy.ops.object.text_add(location=P(x, y, z + raised / 2))
    o = bpy.context.object
    o.data.body, o.data.size, o.data.align_x, o.data.align_y = body, size * S, align, "CENTER"
    if raised:
        o.data.extrude, o.data.bevel_depth, o.data.bevel_resolution = raised / 2 * S, 0.3 * S, 2
    if font:
        o.data.font = font
    bpy.ops.object.convert(target="MESH")
    o.data.materials.append(mat)
    return o


def polyline(name, pts, radius, mat):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", radius * S, 3
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, (x, y, z) in zip(sp.points, pts):
        p.co = (*P(x, y, z), 1)
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    return o


def scale_ticks(knobs, mat):
    """A printed scale round each knob: eleven ticks over its 270 degrees, as on hardware panels."""
    bm = bmesh.new()
    for cx, cy, r in knobs:
        for i in range(11):
            a = math.radians(-135 + 27 * i)
            mid = r + 5.5
            c = P(cx + mid * math.sin(a), cy - mid * math.cos(a), 0.12)
            rot = Matrix.Rotation(-a, 4, "Z")
            size = Matrix.Diagonal(((1.6 if i in (0, 5, 10) else 1.1) * S, 5 * S, 0.24 * S, 1))
            bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ rot @ size)
    return mesh_object("scale_ticks", bm, mat)


def page_values(html):
    return {m[0]: float(m[1]) for m in re.findall(r'id="([^"]+)"[^>]*?data-value="([0-9.]+)"', html)}


def chassis(layout, M, parts):
    """The body: a wedge, thicker at the back, with chamfered edges. An instrument's has a key well under the panel's
    lip, a front rail, and end cheeks that slope down toward the player."""
    kb = next((e for e in layout["elements"] if e["kind"] == "keyboard"), None)
    W, H = WIN
    if not kb:
        prof = [(0, -6), (6, 0), (H - 6, 0), (H, -6), (H, -56), (H - 6, -64), (10, -90), (0, -80)]
        feet(parts, M, 0, W, (10, -90), (H - 6, -64))
        return prism("chassis", prof, 0, W, M["panel"]), None
    k, top = KEY, kb["y"]
    prof = [(0, -8), (8, 0), (top - 28, 0), (top - 28, k["hood"]), (top - 20, k["hood"]), (top - 20, k["bed"]),
            (H, k["bed"]), (H, k["rail"] + 3), (H + 3, k["rail"]), (H + 10, k["rail"]), (H + 13, k["rail"] - 3),
            (H + 13, k["rail"] - 8), (H + 7, k["front_bottom"]), (10, k["back_bottom"]), (0, k["back_bottom"] + 10)]
    body = prism("chassis", prof, CHEEK, W - CHEEK, M["panel"])
    feet(parts, M, 0, W, (10, k["back_bottom"]), (H + 7, k["front_bottom"]))
    x0 = max(CHEEK, kb["x"] - 8)       # what's left of the keys is a raised block (the wheels') at panel height
    if x0 > CHEEK:
        block = box("wheel_block", CHEEK, top - 28, x0, H + 2, k["bed"], 0, M["panel"])
        parts.append(block)
        body = (body, block)
    cheek = [(0, 6), (8, 14), (top - 30, 14), (H + 6, k["rail"] + 6), (H + 13, k["rail"] - 2),
             (H + 13, k["rail"] - 8), (H + 7, k["front_bottom"]), (10, k["back_bottom"]), (0, k["back_bottom"] + 10)]
    parts.append(prism("cheek_l", cheek, 0, CHEEK, M["cheek"], 2.0))
    parts.append(prism("cheek_r", cheek, W - CHEEK, W, M["cheek"], 2.0))
    # The hood: the panel's front edge sloping down over the key backs, as on a real keyboard; its shadow falls on the
    # keys and the felt under it hides where they end.
    hood = [(top - 28, 0), (top - 24, 0), (top + 3, k["hood"] + 6), (top + 6, k["hood"] + 3), (top + 6, k["hood"]),
            (top - 28, k["hood"])]
    parts.append(prism("hood", hood, x0, W - CHEEK, M.get("hood", M["panel"]), 1.6))
    parts.append(box("keybed", x0, top - 20, W - CHEEK, H, k["bed"], k["bed"] + 1, M["bed"]))
    parts.append(box("felt", kb["x"], top - 20, kb["x"] + kb["w"], top + 2, k["white_top"] + 1, k["hood"] - 0.5,
                     M["felt"]))
    return body, kb


def feet(parts, M, x0, x1, back, front):
    """Four rubber feet under the body, standing on the floor the wedge's underside slopes to."""
    rubber = M.get("rubber") or M.get("bed") or M["ink"]
    (yb, zb), (yf, zf) = back, front
    for i, (x, y) in enumerate(((x0 + 40, yb + 24), (x1 - 40, yb + 24), (x0 + 40, yf - 24), (x1 - 40, yf - 24))):
        z = zb + (zf - zb) * (y - yb) / (yf - yb)
        parts.append(cylinder(f"foot_{i}", x, y, 14, z - 7, z + 1, rubber, 2.0))


def wheel(e, block, M, controls, spring):
    """A pitch or mod wheel: a ridged rubber drum rolling in a slot, its top standing 5 mm proud. The pitch wheel has a
    center stripe and springs back."""
    x, y, w, h, i = e["x"], e["y"], e["w"], e["h"], e["id"]
    cx, cy = x + w / 2, y + h / 2
    R, proud = h * 0.46, 10
    zc = proud - R
    cut(block, box(f"cut_{i}", x - 2, y, x + w + 2, y + h, zc - 6, 5, M["plate"], 1.0))
    bm = bmesh.new()
    rings = []
    for xx in (x + 1, x + w - 1):
        ring = []
        for j in range(48 * 8):
            t = 2 * math.pi * j / (48 * 8)
            r = R - 1.6 * ((1 + math.cos(48 * t)) / 2) ** 4
            ring.append(bm.verts.new(P(xx, cy + r * math.cos(t), zc + r * math.sin(t))))
        rings.append(ring)
    extrude_ring(bm, *rings)
    drum = mesh_object(f"{i}_drum", bm, M["rubber"])
    smooth_bevel(drum, 0.8, 3)
    ps = [drum]
    if spring:
        ps.append(box(f"{i}_stripe", x + 1.5, cy - 1.6, x + w - 1.5, cy + 1.6, proud - 0.6, proud + 0.4, M["ink"]))
    pivot(i, P(cx, cy, zc), ps)
    controls.append(dict(id=i, node=i, kind="wheel", param=len(controls), value=0.5 if spring else 0.2, rangeDeg=60,
                         spring=spring))


def screen(e, body, M, parts, mats):
    """A screen set into the panel: a raised bezel, a recess, the dark screen, clear glass over what it shows."""
    x, y, w, h, i = e["x"], e["y"], e["w"], e["h"], e["id"]
    cut(body, box(f"cut_{i}", x, y, x + w, y + h, -10, 5, M["lcd"], bevel=1.0))
    bezel = box(f"{i}_bezel", x - 6, y - 6, x + w + 6, y + h + 6, 0, 2.5, M["bezel"])
    cut(bezel, box(f"cut_{i}_bezel", x, y, x + w, y + h, -1, 4, M["bezel"]))
    smooth_bevel(bezel, 1.2, 3)
    parts += [bezel, box(f"{i}_lcd", x, y, x + w, y + h, -10, -9, M["lcd"]),
              box(f"{i}_glass", x + 0.5, y + 0.5, x + w - 0.5, y + h - 0.5, -3, -2.2, mats["glass"])]


def build(name):
    global WIN
    spec = SPECS[name]
    layout = json.load(open(os.path.join(HERE, name, "layout.json")))
    html = open(os.path.join(HERE, name, "index.html")).read()
    size = re.search(r"\.window \{[^}]*?width: (\d+)px; height: (\d+)px", html)
    WIN = (int(size[1]), int(size[2]))
    values = page_values(html)
    labels = {m[0]: m[1] for m in re.findall(r'id="(n_[^"]+)"[^>]*>([^<]+)<', html)}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    CUTTERS.clear()
    M = {k: material(f"mat_{k}", v) for k, v in spec["colors"].items()}
    M.setdefault("chrome", material("mat_chrome", ("#dcdddf", 0.14, 1)))
    M.setdefault("led", material("mat_led", ("#4a0d08", 0.12, 0, 1.0)))
    mats = {"glass": glass()}
    path = os.path.join(FONTS, spec["font"])
    font = bpy.data.fonts.load(path) if os.path.exists(path) else None
    parts, controls, ticks = [], [], []

    body, kb = chassis(layout, M, parts)
    body, block = body if isinstance(body, tuple) else (body, None)
    parts.append(body)
    parts.append(text(spec["title"], 24, 28, 20, M["ink"], font, align="LEFT", z=0, raised=1.6))
    if spec.get("subtitle"):
        parts.append(text(spec["subtitle"], 24 + 14 * len(spec["title"]), 30, 13, M["ink"], font, align="LEFT"))

    plates = [e for e in layout["elements"] if e["kind"] == "plate"]
    for e in layout["elements"]:
        k, x, y, w, h = e["kind"], e["x"], e["y"], e["w"], e["h"]
        cx, cy = x + w / 2, y + h / 2
        if k == "display":
            screen(e, body, M, parts, mats)
        elif k == "heading":
            words = re.search(rf'id="{e["id"]}"[^>]*>([^<]+)<', html)[1].upper()
            parts.append(text(words, x + 0.5, y + 7, 11, M["heading"], font, align="LEFT"))
            parts.append(box(f"{e['id']}_rule", x, y + h - 1, x + w, y + h, 0, 0.12, M["rule"]))
        elif k == "plate" and block:
            cut(block, box(f"cut_{e['id']}", x, y, x + w, y + h, -2, 5, M["plate"], 1.2))
            parts.append(box(f"{e['id']}_floor", x, y, x + w, y + h, -2.2, -1.9, M["plate"]))
        elif k == "wheel" and block:
            wheel(e, block, M, controls, "data-spring" in re.search(rf'<[^>]*id="{e["id"]}"[^>]*>', html)[0])
        elif k == "label" and e["id"] in labels:
            on_plate = any(p["x"] <= cx <= p["x"] + p["w"] and p["y"] <= cy <= p["y"] + p["h"] for p in plates)
            parts.append(text(labels[e["id"]], cx, cy, 13, M.get("plate_ink", M["ink"]) if on_plate else M["ink"], font))
        elif k == "knob":
            r = w / 2
            ticks.append((cx, cy, r))
            if spec["knob"] == "softtouch":
                # Soft-touch ivory: a tall tapered grip with rounded flutes, a domed top, a copper pointer over the
                # top and down the side.
                ps = [fluted(f"{e['id']}_grip", cx, cy, r * 0.92, 0, 30, 28, 1.3, M["knob"], 0.88),
                      cylinder(f"{e['id']}_top", cx, cy, r * 0.8, 29, 34, M["top"], 2.6, 6),
                      box(f"{e['id']}_line", cx - 1.3, cy - r * 0.76, cx + 1.3, cy - 4, 33.8, 34.4, M["line"]),
                      box(f"{e['id']}_side", cx - 1.3, cy - r * 0.81 - 0.3, cx + 1.3, cy - r * 0.81 + 0.9, 18, 33.6,
                          M["line"])]
            elif spec["knob"] == "bakelite":
                ps = [cylinder(f"{e['id']}_skirt", cx, cy, r, 0, 5, M["knob"], 1.6),
                      fluted(f"{e['id']}_grip", cx, cy, r * 0.68, 4, 28, 24, 1.4, M["knob"]),
                      cylinder(f"{e['id']}_top", cx, cy, r * 0.58, 27, 32, M["top"], 2.4, 6),
                      box(f"{e['id']}_line", cx - 1.1, cy - r * 0.5, cx + 1.1, cy - 3, 31.6, 32.25, M["line"]),
                      box(f"{e['id']}_mark", cx - 1, cy - r + 1.8, cx + 1, cy - r * 0.72, 4.6, 5.25, M["line"])]
            else:
                ps = [cylinder(f"{e['id']}_collar", cx, cy, r, 0, 3.5, M["collar"], 1.2),
                      fluted(f"{e['id']}_grip", cx, cy, r * 0.86, 3, 32, 30, 1.4, M["knob"], 0.9),
                      cylinder(f"{e['id']}_cap", cx, cy, r * 0.72, 31, 37, M["cap"], 1.4, 4),
                      box(f"{e['id']}_line", cx - 1.2, cy - r * 0.66, cx + 1.2, cy - 4, 36.8, 37.4, M["line"]),
                      # the pointer carries on down the cap's side, so it reads from any angle
                      box(f"{e['id']}_side", cx - 1.2, cy - r * 0.72 - 0.4, cx + 1.2, cy - r * 0.72 + 0.8, 31.5,
                          37.2, M["line"])]
            pivot(e["id"], P(cx, cy, 0), ps)
            controls.append(dict(id=e["id"], node=e["id"], kind="knob", param=len(controls), value=values.get(e["id"], 0.5)))
        elif k == "fader":
            cut(body, box(f"cut_{e['id']}", cx - 3, y + 6, cx + 3, y + h - 6, -12, 5, M["slot"], bevel=1.5))
            travel = h - 12
            ps = [box(f"{e['id']}_cap", cx - 14, cy - 6, cx + 14, cy + 6, 2, 15, M["cap"], 2.4),
                  box(f"{e['id']}_capline", cx - 13, cy - 0.7, cx + 13, cy + 0.7, 14.7, 15.2, M["capline"])]
            pivot(e["id"], P(cx, cy, 0), ps)   # built at mid travel: the viewer's 0.5, as a knob's pointer
            v = values.get(e["id"], 0.5)
            controls.append(dict(id=e["id"], node=e["id"], kind="fader", param=len(controls), value=v,
                                 travel=round(travel * S, 6)))
        elif k == "switch":
            n = int(re.search(rf'id="{e["id"]}"[^>]*data-positions="(\d)"', html)[1])
            pos = int(re.search(rf'id="{e["id"]}"[^>]*data-pos="(\d)"', html)[1])
            # A bat toggle: a hex nut and washer on a threaded bushing, and a slim chrome lever with a ball tip, thrown
            # toward or away from the player. It pivots deep in the switch body, under the panel.
            parts += [cylinder(f"{e['id']}_washer", cx, cy, 8.5, 0, 0.8, M["chrome"], 0.3),
                      cylinder(f"{e['id']}_nut", cx, cy, 6.4, 0.8, 4.2, M["chrome"], 0.5, vertices=6),
                      cylinder(f"{e['id']}_bushing", cx, cy, 3.8, 4.2, 9, M["chrome"], 0.4)]
            bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=1.7 * S, radius2=2.5 * S, depth=19 * S,
                                            location=P(cx, cy, 18.5))
            bat = bpy.context.object
            bat.name = f"{e['id']}_bat"
            bat.data.materials.append(M["chrome"])
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=2.9 * S, location=P(cx, cy, 28))
            tip = bpy.context.object
            tip.name = f"{e['id']}_tip"
            tip.data.materials.append(M["chrome"])
            for o in (bat, tip):
                bpy.ops.object.select_all(action="DESELECT")
                o.select_set(True)
                bpy.context.view_layer.objects.active = o
                bpy.ops.object.shade_smooth()
            pivot(e["id"], P(cx, cy, -10), [bat, tip], turn=math.pi / 2)
            controls.append(dict(id=e["id"], node=e["id"], kind="toggle", param=len(controls), positions=n,
                                 value=pos / (n - 1)))
        elif k == "button":
            # A square cap in a black bezel, sinking when pressed; a step button carries a raised arrow.
            parts.append(box(f"{e['id']}_bezel", x - 3, y - 3, x + w + 3, y + h + 3, 0, 2.5, M["bezel"], 1.0))
            ps = [box(f"{e['id']}_cap", x + 0.5, y + 0.5, x + w - 0.5, y + h - 0.5, 1, 8, M["cap"], 1.8)]
            tag = re.search(rf'<[^>]*id="{e["id"]}"[^>]*>', html)[0]
            steps, by = re.search(r'data-steps="([^"]+)"', tag), re.search(r'data-by="(-?\d)"', tag)
            if steps:
                d = int(by[1])   # down points toward the player, up away
                tri = [(cx - 5, cy + 3.5 * d), (cx + 5, cy + 3.5 * d), (cx, cy - 4 * d)]   # page y runs toward the player
                ps.append(hull(f"{e['id']}_arrow", [(px, py, z) for px, py in tri for z in (7.6, 8.5)], M["line"]))
            pivot(e["id"], P(cx, cy, 0), ps)
            c = dict(id=e["id"], node=e["id"], kind="button" if steps else "footswitch")
            if steps:
                c.update(steps=steps[1], by=int(by[1]))
            else:
                c.update(param=len(controls), value=values.get(e["id"], 0))
            controls.append(c)
        elif k == "stepper":
            tag = re.search(rf'<[^>]*id="{e["id"]}"[^>]*>', html)[0]
            controls.append(dict(id=e["id"], kind="stepper", param=len(controls),
                                 positions=int(re.search(r'data-positions="(\d+)"', tag)[1]),
                                 value=values.get(e["id"], 0.5)))
        elif k == "led":
            # A small red lens, domed, in a black bezel; the viewer lights it.
            tag = re.search(rf'<[^>]*id="{e["id"]}"[^>]*>', html)[0]
            ps = [cylinder(f"{e['id']}_bezel", cx, cy, 5.0, 0, 1.8, M["bezel"], 0.5),
                  cylinder(f"{e['id']}_lens", cx, cy, 3.2, 0.4, 3.4, M["led"], 1.3)]
            pivot(e["id"], P(cx, cy, 0), ps)
            c = dict(id=e["id"], node=e["id"], kind="led", follows=re.search(r'data-follows="([^"]+)"', tag)[1],
                     color=[3.2, 0.1, 0.02])
            lit = re.search(r'data-lit="([^"]+)"', tag)
            if lit:
                c["lit"] = lit[1]
            controls.append(c)
        elif k == "menu":
            # On hardware a choice is shown on a small screen, lit, not printed in a box.
            screen(e, body, M, parts, mats)
            parts.append(text(re.search(r'class="menu-value">([^<]+)<', html)[1], x + 10, cy, 13, M["trace"], font,
                              align="LEFT", z=-8.6))
            parts.append(hull(f"{e['id']}_arrow", [(x + w - 14, cy - 2.5, -8.8), (x + w - 6, cy - 2.5, -8.8),
                                                   (x + w - 10, cy + 2.5, -8.8), (x + w - 10, cy, -8.4)], M["trace"]))
        elif k == "keyboard":
            build_keys(e, M, parts, controls, int(re.search(r'data-octaves="(\d)"', html)[1]))

    smooth_bevel(body, 2.5, 4)   # after every cut, so the cuts' faces are shaded with the rest
    if block:
        smooth_bevel(block, 2.0, 4)
    if ticks:
        parts.append(scale_ticks(ticks, M["ink"]))
    for d in [e for e in layout["elements"] if e["kind"] == "display"]:
        parts += draw_display(d, values, M)

    out = os.path.join(HERE, name, "out")
    os.makedirs(out, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for o in bpy.context.scene.objects:
        if o not in CUTTERS:
            o.select_set(True)
            # A finish with a map (brushing, grain, wood) needs UVs along the part, and tangents in the export.
            if o.type == "MESH" and any(s.material and s.material.get("finish_map") for s in o.material_slots):
                blender_finish.prepare(o)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, "model.glb"), export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False,
                              export_tangents=True)
    with open(os.path.join(out, "controls.json"), "w") as f:
        json.dump({"controls": controls}, f, indent=1)
        f.write("\n")
    print(f"{name}: {len(controls)} controls")


def build_keys(e, M, parts, controls, octaves=2):
    """Two octaves and a C, full size: the keys run back under the panel's lip and felt, white keys cut around the
    black ones with a 1 mm gap all round, black keys tapered and standing proud. Each tips about a pivot well behind
    the lip, as a real key's balance point is."""
    k = KEY
    x, top, w = e["x"], e["y"], e["w"]
    whites, gap = 7 * octaves + 1, 2.0
    pitch = w / whites
    front, back = WIN[1], top - 14
    notch = top + 0.62 * (WIN[1] - top)          # where the black keys end
    bw, tw = 0.6 * pitch, 0.46 * pitch           # a black key's width at its foot and at its top
    has_black = lambda i: 0 <= i < whites - 1 and i % 7 in (0, 1, 3, 4, 5)
    pivot_y, pivot_z = top - 80, (k["white_top"] + k["white_bottom"]) / 2
    for i in range(whites):
        L, R = x + i * pitch + gap / 2, x + (i + 1) * pitch - gap / 2
        nl = x + i * pitch + bw / 2 + gap / 2 if has_black(i - 1) else L
        nr = x + (i + 1) * pitch - bw / 2 - gap / 2 if has_black(i) else R
        nb = notch + gap
        outline = [(L, front)]
        outline += [(L, nb), (nl, nb), (nl, back)] if nl != L else [(L, back)]
        outline += [(nr, back), (nr, nb), (R, nb)] if nr != R else [(R, back)]
        outline.append((R, front))
        key = extrude(f"key_w{i}_mesh", outline, k["white_bottom"], k["white_top"], M["white"], 1.2)
        pivot(f"key_w{i}", P((L + R) / 2, pivot_y, pivot_z), [key])
        controls.append(dict(id=f"key_w{i}", node=f"key_w{i}", kind="key", pressDeg=k["dip_deg"]))
    for i in range(whites - 1):
        if not has_black(i):
            continue
        cx = x + (i + 1) * pitch
        foot, z0, z1 = k["white_top"] - 10, k["white_top"] - 10, k["black_top"]
        pts = [(cx - bw / 2, back, z0), (cx + bw / 2, back, z0), (cx - bw / 2, notch, z0), (cx + bw / 2, notch, z0),
               (cx - tw / 2, back, z1), (cx + tw / 2, back, z1), (cx - tw / 2, notch - 14, z1),
               (cx + tw / 2, notch - 14, z1)]
        key = hull(f"key_b{i}_mesh", pts, M["black"], 1.5)
        pivot(f"key_b{i}", P(cx, pivot_y, foot), [key])
        controls.append(dict(id=f"key_b{i}", node=f"key_b{i}", kind="key", pressDeg=k["dip_deg"]))


def draw_display(d, values, M):
    """What the page draws on each screen, lit on the screen's floor under the glass."""
    x, y, w, h = d["x"], d["y"], d["w"], d["h"]
    z = -8.6
    if d["id"] == "d_curve":
        bands = [("k_low", 40, 90), ("k_lowmid", 140, 60), ("k_mid", 330, 60), ("k_highmid", 500, 60), ("k_high", 625, 90)]
        gain = lambda px: sum((-12 + 24 * values[k]) * math.exp(-((px - bx) / bw) ** 2) for k, bx, bw in bands)
        pts = [(x + px, y + 100 - gain(px) * 80 / 12, z) for px in range(0, int(w) + 1, 4)]
        grid = [box(f"grid_{i}", x, y + gy - 0.4, x + w, y + gy + 0.4, z - 0.3, z - 0.1, M["grid"])
                for i, gy in enumerate((20, 100, 180))]
        return [polyline("trace", pts, 1.0, M["trace"])] + grid
    if d["id"] == "d_env":
        a, dd, r = (8 + values[k] * 50 for k in ("k_att", "k_dec", "k_rel"))
        s = 76 - values["k_sus"] * 72
        xs = [0, a, a + dd, w - r, w]
        ys = [80, 4, s, s, 80]
        grid = [box("grid_base", x, y + 79.6, x + w, y + 80.4, z - 0.3, z - 0.1, M["grid"])]
        return [polyline("envelope", [(x + px, y + py, z) for px, py in zip(xs, ys)], 1.0, M["trace"])] + grid
    if d["id"] == "d_filter":
        fc, q = 10 + values["k_cutoff"] * 164, values["k_res"]
        pts = []
        for px in range(10, 175, 2):
            rr = (px - fc) / 22
            py = 38 - q * 26 * math.exp(-rr * rr * 4) + (30 * rr * rr / (1 + rr) if px >= fc else 0)
            pts.append((x + px, y + min(90, py), z))
        return [polyline("response", pts, 1.0, M["trace"]),
                box("grid_base", x + 10, y + 69.6, x + 174, y + 70.4, z - 0.3, z - 0.1, M["grid"]),
                text("Low-pass 24 dB".upper(), x + 10, y + 12, 10, M["trace"], None, align="LEFT", z=z)]
    if d["id"] == "d_scope":
        # two cycles of the oscillator: a saw at Shape 0 that turns into a square at 1, as the page draws it
        k = values["k_shape"]
        pts = []
        for px in range(4, 181, 2):
            f = ((px - 4) / 88) % 1
            pts.append((x + px, y + 44 - 30 * ((1 - k) * (1 - 2 * f) + k * (1 if f < 0.5 else -1)), z))
        return [polyline("wave", pts, 1.0, M["trace"]),
                box("grid_base", x, y + 43.6, x + w, y + 44.4, z - 0.3, z - 0.1, M["grid"]),
                text("Oscillator".upper(), x + 8, y + 84, 10, M["trace"], None, align="LEFT", z=z)]
    if d["id"] == "d_wave":
        bm = bmesh.new()
        for i in range(168):
            t = i / 168
            bh = 6 + 86 * abs(math.sin(i * 0.37) * math.sin(i * 0.053 + 0.4)) * (1 - 0.6 * t)
            c = P(x + i * 4 + 1, y + h / 2, z)
            bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((2 * S, bh * S, 0.4 * S, 1)))
        return [mesh_object("bars", bm, M["trace"])]
    return []


CUTTERS = []
if __name__ == "__main__":
    names = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for n in names or list(SPECS):
        build(n)
