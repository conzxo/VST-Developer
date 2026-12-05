# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Reads a binary glTF (.glb) with the standard library and numpy: its JSON, each node's world matrix, and the points of
a node's meshes or of a material's triangles, in world space (meters, glTF axes: +Y up)."""
import json
import struct

import numpy as np

COMPONENTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
TYPES = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}


def read_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    if len(data) < 20:
        raise ValueError(f"{path} is too short to be a .glb")
    magic, version, _ = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2:
        raise ValueError(f"{path} is not a glTF 2.0 binary (.glb)")
    jlen, jtype = struct.unpack_from("<I4s", data, 12)
    if jtype != b"JSON":
        raise ValueError(f"{path}: the first chunk is not JSON")
    doc = json.loads(data[20:20 + jlen])
    binary = b""
    if len(data) >= 28 + jlen:
        blen, btype = struct.unpack_from("<I4s", data, 20 + jlen)
        if btype == b"BIN\0":
            binary = data[28 + jlen:28 + jlen + blen]
    return doc, binary


def local_matrix(node):
    if "matrix" in node:
        return np.array(node["matrix"], dtype=float).reshape(4, 4).T   # glTF stores it column by column
    tx, ty, tz = node.get("translation", (0.0, 0.0, 0.0))
    qx, qy, qz, qw = node.get("rotation", (0.0, 0.0, 0.0, 1.0))
    sx, sy, sz = node.get("scale", (1.0, 1.0, 1.0))
    r = np.array([[1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw)],
                  [2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw)],
                  [2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)]])
    m = np.eye(4)
    m[:3, :3] = r * np.array([sx, sy, sz])
    m[:3, 3] = (tx, ty, tz)
    return m


def world_matrices(doc):
    """{node name: (node index, 4x4 world matrix)}"""
    out = {}

    def visit(i, parent):
        m = parent @ local_matrix(doc["nodes"][i])
        out[doc["nodes"][i].get("name", f"node {i}")] = (i, m)
        for c in doc["nodes"][i].get("children", []):
            visit(c, m)

    for root in doc["scenes"][doc.get("scene", 0)]["nodes"]:
        visit(root, np.eye(4))
    return out


def accessor(doc, binary, index):
    acc = doc["accessors"][index]
    view = doc["bufferViews"][acc["bufferView"]]
    n, dtype = COMPONENTS[acc["type"]], np.dtype(TYPES[acc["componentType"]])
    stride = view.get("byteStride", dtype.itemsize * n)
    base = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
    raw = np.frombuffer(binary, dtype=np.uint8, count=stride * (acc["count"] - 1) + dtype.itemsize * n, offset=base)
    rows = np.lib.stride_tricks.as_strided(raw, shape=(acc["count"], dtype.itemsize * n), strides=(stride, 1))
    return np.ascontiguousarray(rows).view(dtype).reshape(acc["count"], n)


def _world(points, m):
    return points @ m[:3, :3].T + m[:3, 3]


def node_points(doc, binary, name):
    """Every vertex of a node's mesh, in world space; None if there's no such node."""
    found = world_matrices(doc).get(name)
    if found is None:
        return None
    i, m = found
    mesh = doc["nodes"][i].get("mesh")
    if mesh is None:
        return np.zeros((0, 3))
    parts = [accessor(doc, binary, p["attributes"]["POSITION"]) for p in doc["meshes"][mesh]["primitives"]]
    return _world(np.concatenate(parts).astype(float), m)


def material_points(doc, binary, name):
    """Every vertex of every primitive using the material, in world space; None if no material has that name."""
    index = next((i for i, mat in enumerate(doc.get("materials", [])) if mat.get("name") == name), None)
    if index is None:
        return None
    parts = []
    for node_name, (i, m) in world_matrices(doc).items():
        mesh = doc["nodes"][i].get("mesh")
        if mesh is None:
            continue
        for p in doc["meshes"][mesh]["primitives"]:
            if p.get("material") == index:
                parts.append(_world(accessor(doc, binary, p["attributes"]["POSITION"]).astype(float), m))
    return np.concatenate(parts) if parts else np.zeros((0, 3))
