# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Close-ups of a model's parts, one picture each, in the studio's light, rendered headless.

    blender -b --factory-startup -noaudio -P closeup.py -- <model.glb> <out folder> [--parts knob_1,toggle_1]
                                                            [--size 800] [--samples 32]

The viewer zooms only toward the model's center, so a part's finish (its grip, cap, edge, the nut under it) can't be
judged there. This frames each part on its own, from the front left and above its own face, close enough that it fills
most of the frame, lit by the same numbers as the viewer (ViewConstants.h: the fill, the room metal mirrors, the key)
and toned like it (Khronos PBR Neutral). By default it renders one part of each kind: the first node of each name
before its number (knob_1, toggle_1, footswitch_1, led_1), never the still body. Writes <out folder>/<part>.png.
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))                     # the look folder: constants.py, ViewConstants.h
from constants import read_constants  # noqa: E402

VIEW = read_constants()
STUDIO = HERE.parent / "studio"
STILL = "enclosure"
MARGIN = 1.3                                             # the part's bounding sphere times this fills the frame


def fail(message):
    print(f"closeup.py: {message}", file=sys.stderr)
    sys.exit(2)


def args_after_dashes():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="closeup.py", description="Close-ups of a model's parts.")
    ap.add_argument("model")
    ap.add_argument("out")
    ap.add_argument("--parts", help="the parts to render, by node name, comma-separated (default: one of each kind)")
    ap.add_argument("--size", type=int, default=800, help="each picture's width and height in pixels (default 800)")
    ap.add_argument("--samples", type=int, default=32, help="Cycles samples per pixel (default 32)")
    return ap.parse_args(argv)


def kind(name):
    head, _, tail = name.rpartition("_")
    return head if head and tail.isdigit() else name


def pick(parts, names):
    if parts:
        wanted = [p.strip() for p in parts.split(",") if p.strip()]
        for p in wanted:
            if p not in names:
                fail(f'the model has no part named "{p}"')
        return wanted
    first = {}
    for n in sorted(names, key=lambda n: (kind(n), int(n.rpartition("_")[2]) if kind(n) != n else 0)):
        if n != STILL:
            first.setdefault(kind(n), n)
    return sorted(first.values())


def bounds(objects):
    pts = [o.matrix_world @ Vector(c) for o in objects for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return (lo + hi) / 2, (hi - lo).length / 2


def gltf_to_blender(v):
    x, y, z = v
    return Vector((x, -z, y))


def studio(scene, center):
    """The viewer's light: the fill lights the diffuse, metal mirrors the room, and one soft key."""
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    mix = nt.nodes.new("ShaderNodeMixShader")
    path = nt.nodes.new("ShaderNodeLightPath")
    for slot, name in ((1, "studio_fill.hdr"), (2, "studio_room.hdr")):
        tex = nt.nodes.new("ShaderNodeTexEnvironment")
        tex.image = bpy.data.images.load(str(STUDIO / name))
        bg = nt.nodes.new("ShaderNodeBackground")
        bg.inputs["Strength"].default_value = VIEW["kIblStrength"]
        nt.links.new(tex.outputs["Color"], bg.inputs["Color"])
        nt.links.new(bg.outputs["Background"], mix.inputs[slot])
    nt.links.new(path.outputs["Is Glossy Ray"], mix.inputs["Fac"])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    key = bpy.data.lights.new("Key", "POINT")
    key.energy = VIEW["kKeyIntensity"] * 4 * math.pi
    key.shadow_soft_size = VIEW["kKeyDistanceM"] * math.tan(math.radians(VIEW["kKeySizeDeg"]) / 2)
    ob = bpy.data.objects.new("Key", key)
    ob.location = center - gltf_to_blender(VIEW["kKeyLightDir"]).normalized() * VIEW["kKeyDistanceM"]
    scene.collection.objects.link(ob)


def main():
    args = args_after_dashes()
    model = Path(args.model)
    if not model.is_file():
        fail(f"no model at {model}")
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    bpy.ops.import_scene.gltf(filepath=str(model))
    meshes = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
    parts = pick(args.parts, set(meshes))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = args.size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    try:
        scene.view_settings.view_transform = "Khronos PBR Neutral"
    except TypeError:
        scene.view_settings.view_transform = "Standard"
    center, _ = bounds(meshes.values())
    studio(scene, center)

    cam_data = bpy.data.cameras.new("Closeup")
    cam_data.angle = math.radians(VIEW["kFovYDeg"])
    cam_data.clip_start = 0.001
    cam = bpy.data.objects.new("Closeup", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for name in parts:
        ob = meshes[name]
        c, r = bounds([ob])
        up = (ob.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()     # the part's own face normal
        toward = (0.8 * up + Vector((-0.3, -0.55, 0))).normalized()          # front left, above its face
        cam.location = c + toward * (r * MARGIN / math.sin(cam_data.angle / 2))
        cam.rotation_euler = (-toward).to_track_quat("-Z", "Y").to_euler()
        cam_data.clip_end = (cam.location - center).length * 4
        scene.render.filepath = str(out / f"{name}.png")
        bpy.ops.render.render(write_still=True)
        print(f"wrote {out / (name + '.png')}")


main()
