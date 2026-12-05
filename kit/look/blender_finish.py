# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""A named finish (finishes.json) as a Blender material that exports to glTF as it reads in Blender.

    import blender_finish, finishes
    m = blender_finish.make_material("mat_panel", finishes.finish("brushed-aluminum", "face", "#dfe2e5"))

Principled BSDF: base color, roughness, metallic, coat, sheen (KHR_materials_sheen) and anisotropy
(KHR_materials_anisotropy, the grain along the part's U). A finish's map (maps/, make_maps.py) goes in as a normal
map, or for wood as color under the finish's color, through the mesh's first UV map; prepare() gives a part one.
Export with export_tangents=True so the anisotropy and the normal map have their tangents.
"""
from pathlib import Path

import bpy

MAPS = Path(__file__).resolve().parent / "maps"
COLOR_MAPS = {"wood": "wood_n"}   # a color map, and the normal map that goes with it
TILE_M = 0.06                     # one map tile, in meters on the part


def _lin(hexs):
    c = [int(hexs[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def _image(nodes, name, color):
    img = bpy.data.images.load(str(MAPS / f"{name}.png"), check_existing=True)
    img.colorspace_settings.name = "sRGB" if color else "Non-Color"
    t = nodes.new("ShaderNodeTexImage")
    t.image = img
    return t


def make_material(name, f):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes["Principled BSDF"]
    color = (*_lin(f["color"]), 1)
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = f["roughness"]
    b.inputs["Metallic"].default_value = f["metallic"]
    if f.get("coat"):
        b.inputs["Coat Weight"].default_value = f["coat"]
        b.inputs["Coat Roughness"].default_value = f["coat_roughness"]
    if f.get("sheen"):
        b.inputs["Sheen Weight"].default_value = f["sheen"]
        b.inputs["Sheen Roughness"].default_value = f["sheen_roughness"]
    if f.get("anisotropy"):
        b.inputs["Anisotropic"].default_value = f["anisotropy"]
        b.inputs["Anisotropic Rotation"].default_value = 0.0
    if f.get("map"):
        normal = COLOR_MAPS.get(f["map"], f["map"])
        if normal != f["map"]:
            tex = _image(nodes, f["map"], color=True)
            mix = nodes.new("ShaderNodeMix")
            mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs["A"].default_value = color
            links.new(tex.outputs["Color"], mix.inputs["B"])
            links.new(mix.outputs["Result"], b.inputs["Base Color"])
        tex = _image(nodes, normal, color=False)
        nm = nodes.new("ShaderNodeNormalMap")
        links.new(tex.outputs["Color"], nm.inputs["Color"])
        links.new(nm.outputs["Normal"], b.inputs["Normal"])
    m["finish_map"] = f.get("map") or ""
    return m


def uv_planar(o, tile=TILE_M):
    """A UV map along the part's width (world X), projected per face from its main axis, one map tile per `tile` m."""
    mesh = o.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv = mesh.uv_layers.active.data
    w = o.matrix_world
    nmat = w.to_3x3().inverted_safe().transposed()
    for p in mesh.polygons:
        n = nmat @ p.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = w @ mesh.vertices[mesh.loops[li].vertex_index].co
            u, v = (c.y, c.z) if ax == 0 else ((c.x, c.z) if ax == 1 else (c.x, c.y))
            uv[li].uv = (u / tile, v / tile)


def prepare(o, tile=TILE_M):
    """Ready a part that wears a mapped finish for export: planar UVs, and triangles (glTF tangents need tris or
    quads, and a prism's end caps are n-gons). Triangulate runs last, after the bevel."""
    uv_planar(o, tile)
    tris = o.modifiers.new("finish_tris", "TRIANGULATE")
    tris.keep_custom_normals = True   # else the bevel's hardened normals are lost and flat faces shade in seams
