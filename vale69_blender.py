"""Build four rolling assemblies and a chassis per Vale trim in Blender 4.3.

blender -b --factory-startup --python-exit-code 1 -P vale69_blender.py -- Vale66 Vale69 [--preview]

Inputs are the three original, unmerged JSON hierarchies saved by vale66.mjs.
RunningGear is for Unreal. Studio contains metric files with editable pivots.
"""
from array import array
import hashlib
import json
import math
from pathlib import Path
import re
import sys

import bpy
from mathutils import Matrix, Vector
import numpy as np


TRIMS = ("Cinder", "Patrol", "Meridian")
PARTS = ("Body", "FL", "FR", "RL", "RR")
RADIUS = .403
HUB = (1.659 * .987267, .842 * .992856, RADIUS)


def require(ok, message):
    if not ok:
        raise RuntimeError("Vale 69 | " + message)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.preferences.filepaths.save_version = 0


def label(name):
    return "VA_" + re.sub("[^A-Za-z0-9]", "_", name)


def material(name, spec):
    m = bpy.data.materials.new(label(name))
    m.use_nodes = True
    tree = m.node_tree
    paint = tree.nodes.new("ShaderNodeVertexColor")
    paint.layer_name = "Paint"
    paint.location = (-460, 275)
    bsdf = tree.nodes.get("Principled BSDF")
    tree.links.new(paint.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = spec["metal"]
    bsdf.inputs["Roughness"].default_value = spec["rough"]
    bsdf.inputs["Coat Weight"].default_value = spec["clear"]
    if spec["light"]:
        tree.links.new(paint.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 2.2
    return m


def point_cm(vector):
    """Blender X forward, Y left, Z up to Unreal X forward, Y right, Z up."""
    return [round(float(c) * s, 6) for c, s in zip(vector, [100, -100, 100])]


def bounds(points):
    return np.stack((points.min(axis=0), points.max(axis=0)))


def extents(points):
    return np.round(np.ptp(points.astype(np.float64), axis=0), 6).tolist()


def close(a, b, reason, tolerance=.00002):
    a, b = np.asarray(a), np.asarray(b)
    require(a.shape == b.shape and np.allclose(a, b, atol=tolerance, rtol=0),
            reason + f" ({a.shape} versus {b.shape})")


def separate(rows):
    """Follow the actual parents. The calipers sit above each rotating subtree."""
    world, membership = [], []
    pivots = {"Body": np.zeros(3)}
    batches = {key: [] for key in PARTS}
    calipers = []
    for i, r in enumerate(rows):
        parent = r["parent"]
        require(-1 <= parent < i, "Invalid parent index")
        previous = world[parent] if parent >= 0 else np.eye(4)
        mat = previous @ np.array(r["m"], dtype=float).reshape(4, 4)
        world.append(mat)
        part = membership[parent] if parent >= 0 else "Body"
        if r["name"] == "Rotating assembly":
            center = mat[:3, 3].copy()
            # Use the scaled offsets from the source, never a wheel's bounding
            # box centre. Bolt heads sit outboard of the tyre centre plane.
            part = ("F" if center[0] > 0 else "R") + ("L" if center[1] > 0 else "R")
            require(part not in pivots, "Duplicate hub " + part)
            close(np.abs(center), HUB, "Unexpected location for " + part)
            pivots[part] = center
        membership.append(part)
        if "mat" not in r:
            continue
        if "upright /" in r["name"]:
            require(part == "Body", "Brake caliper cannot roll")
            calipers.append(i)
        # The static source scales its entire silhouette in X. Cancel the
        # 1.273 percent longitudinal squeeze around each axle, leaving the
        # shell, track width, wheelbase and tyre width unchanged. Otherwise
        # rolling a rigid mesh would change ride height by over five mm.
        local = mat.copy()
        local[:3, 3] -= pivots[part]
        if part != "Body":
            local[0, :] /= world[0][0, 0]
        pos = np.asarray(r["xyz"]) @ local[:3, :3].T + local[:3, 3]
        normals = np.asarray(r["n"]) @ np.linalg.inv(local[:3, :3])
        normals /= np.maximum(1e-12, np.linalg.norm(normals, axis=1))[:, None]
        require(np.linalg.det(local[:3, :3]) > 0, "Reflected geometry")
        original = np.asarray(r["xyz"]) @ mat[:3, :3].T + mat[:3, 3]
        batches[part].append((r, pos, normals, original))
    require(set(pivots) == set(PARTS) and len(calipers) == 4, "Missing wheel or caliper")
    return pivots, batches, world[0][0, 0]


def build_mesh(name, group, palette):
    points, normals, rgb, faces, assignments = [], [], [], [], []
    slots = {}
    count = 0
    for row, pos, n, _ in group:
        slot = slots.setdefault(row["mat"], len(slots))
        ix = np.asarray(row["tri"], dtype=np.int32).reshape(-1, 3)
        points.append(pos)
        normals.append(n)
        rgb.extend(row["clr"])
        faces.append(ix + count)
        assignments.extend([slot] * len(ix))
        count += len(pos)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(np.concatenate(points).tolist(), [], np.concatenate(faces).tolist())
    mesh.update()
    for key in slots:
        mesh.materials.append(palette[key])
    mesh.polygons.foreach_set("material_index", array("i", assignments))
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    paint = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="POINT")
    paint.data.foreach_set("color", array("f", (value for c in rgb for value in (*c, 1.0))))
    mesh.normals_split_custom_set_from_vertices(np.concatenate(normals).tolist())
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def export_part(obj, part, car, folder, pivot):
    name = obj.name
    path = folder / (name + ".fbx")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    require(obj.matrix_world == Matrix.Identity(4), name + " must have a zero local pivot before FBX export")
    bpy.ops.export_scene.fbx(filepath=str(path), use_selection=True, object_types={"MESH"},
                             apply_unit_scale=True, apply_scale_options="FBX_SCALE_NONE",
                             axis_forward="-Y", axis_up="Z", mesh_smooth_type="FACE",
                             colors_type="SRGB", bake_anim=False, add_leaf_bones=False)
    xyz = vertices(obj)
    limits = bounds(xyz * [100, -100, 100])
    return dict(trim=car, part=part, dimensions_m=extents(xyz),
                bounds_ue_cm=np.round(limits, 5).tolist(), offset_ue_cm=point_cm(pivot),
                rolling_radius_cm=0 if part == "Body" else 40.3, triangles=len(obj.data.polygons),
                materials=[m.name for m in obj.data.materials],
                sha256=hashlib.sha256(path.read_bytes()).hexdigest())


def vertices(obj):
    xyz = np.empty(len(obj.data.vertices) * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", xyz)
    return xyz.reshape(-1, 3).astype(float)


def verify_controls(objects, pivots):
    """Ensure front steering turns the axle before the tread rolls around it."""
    for part, item in objects.items():
        if part == "Body":
            continue
        steer = .24 if part.startswith("F") else 0.
        item.rotation_euler = (0, math.pi / 2, steer)
        bpy.context.view_layer.update()
        local = item.matrix_world.to_3x3()
        close(item.matrix_world.translation, pivots[part], "Wheel centre shifted")
        close(local @ Vector((0, 0, 1)), [math.cos(steer), math.sin(steer), 0], "Wrong roll order")
        close(local @ Vector((0, 1, 0)), [-math.sin(steer), math.cos(steer), 0], "Axle tilted")
        item.rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()


def assemble(objects, pivots):
    # Explicit local origins let pitch and steering share the right axle in
    # Blender without a compensating translation or a negative object scale.
    for part, obj in objects.items():
        if part == "Body":
            continue
        obj.parent = objects["Body"]
        obj.location = Vector(pivots[part])
        obj.rotation_mode = "XYZ"
        obj["radius_m"] = RADIUS
        obj["steerable"] = part.startswith("F")
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.shading.color_type = "VERTEX"
                view.region_3d.view_distance = 7.6
                view.region_3d.view_location = (0, 0, .76)
                view.region_3d.view_rotation = Vector((-4, 5, -1.6)).to_track_quat("-Z", "Y")


def readback(folder, name, expected):
    reset()
    bpy.ops.import_scene.fbx(filepath=str(folder / (name + ".fbx")), use_anim=False, colors_type="SRGB")
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    require(len(meshes) == 1 and meshes[0].name == name, name + " FBX name or object count")
    obj = meshes[0]
    require(len(obj.data.polygons) == expected["triangles"], name + " changed triangle count")
    require(obj.data.color_attributes.get("Paint") is not None, name + " lost paint")
    require([m.name for m in obj.data.materials] == expected["materials"], name + " changed slots")
    matrix = np.array(obj.matrix_world)
    close(matrix, np.eye(4), name + " pivot is not identity")
    pts = vertices(obj) @ matrix[:3, :3].T + matrix[:3, 3]
    close(extents(pts), expected["dimensions_m"], name + " FBX dimensions")
    return pts


def spin_check(local, center, name):
    radial = np.linalg.norm(local[:, [0, 2]], axis=1)
    close(radial.max(), RADIUS, name + " tyre radius")
    # Roll on the imported geometry, including half a tread facet. An exact
    # circle sampled at 48 angles has less than 0.87 mm contact variation.
    for ang in np.arange(97) * (math.tau / 96):
        c, s = math.cos(ang), math.sin(ang)
        turned = local @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
        height = turned[:, 2].min() + center[2]
        require(-.00002 < height < .0009, f"{name} tyre bounce {height}")
        close(turned[:, 1], local[:, 1], name + " lateral drift")
    # A quarter-turn sends a top tread sample forward, on both sides.
    top = local[np.argmax(local[:, 2])]
    require(top[2] > .40299 and abs(top[0]) < .0001, name + " missing top tread")


def build(car, source, output, studio):
    reset()
    spec = json.loads((source / (car + ".json")).read_text())
    pivots, batches, squeeze = separate(spec["rows"])
    palette = {key: material(key, props) for key, props in spec["mats"].items()}
    report, objects = {}, {}
    for part in PARTS:
        name = f"SM_Vale_{car}_{part}"
        objects[part] = build_mesh(name, batches[part], palette)
        report[name] = export_part(objects[part], part, car, output, pivots[part])
    require({m for d in report.values() for m in d["materials"]} == {m.name for m in palette.values()},
            car + " material assignment incomplete")
    triangles = sum(d["triangles"] for d in report.values())
    require(triangles == sum(len(row.get("tri", [])) // 3 for row in spec["rows"]),
            car + " incomplete source geometry")
    assemble(objects, pivots)
    verify_controls(objects, pivots)
    bpy.ops.wm.save_as_mainfile(filepath=str(studio / (car + ".blend")), compress=True)
    assembled, original = [], []
    for part in PARTS:
        name = f"SM_Vale_{car}_{part}"
        pts = readback(output, name, report[name])
        if part != "Body":
            spin_check(pts, pivots[part], name)
        assembled.append(pts + pivots[part])
        original.append(np.concatenate([group[3] for group in batches[part]]))
        # Undo only the deliberate radius correction. Every original vertex,
        # including all static brake calipers, must then overlay the source.
        check = pts.copy()
        if part != "Body":
            check[:, 0] *= squeeze
        close(check + pivots[part], original[-1], name + " assembly mismatch")
    close(bounds(np.concatenate(assembled)), bounds(np.concatenate(original)), car + " chassis bounds changed")
    print(f"VALE 69 | {car} | {triangles} triangles | 5 FBX imports | 4 tyre sweeps passed")
    return report



def preview(base, proof=False):
    """Dress an editable inspection scene around the untouched Cinder rig."""
    import random
    rng = random.Random(6947)
    bpy.ops.wm.open_mainfile(filepath=str(base / "Studio" / "Cinder.blend"))
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Along the canal")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (.017, .049, .092, 1)
    bg.inputs["Strength"].default_value = .44
    cam = bpy.data.cameras.new("Canal road")
    cam.lens = 41
    camera = bpy.data.objects.new("01 • After the rain", cam)
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.location = (6.49, -5.02, 1.036)
    aim = Vector((.48, .05, .687))
    camera.rotation_euler = (aim - camera.location).to_track_quat("-Z", "Y").to_euler()
    cam.dof.use_dof = True
    cam.dof.focus_distance = (aim - camera.location).length - .68
    cam.dof.aperture_fstop = 2.2
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 44
    scene.cycles.max_bounces = 5
    scene.cycles.use_denoising = False
    scene.cycles.sample_clamp_indirect = 2.4
    scene.cycles.sample_clamp_direct = 18
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1032
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -.53
    scene.render.filepath = "//Cinder_After_Rain.png"

    def finish(title, color, rough=.43, metal=.16, power=0):
        m = bpy.data.materials.new(title)
        m.use_nodes = True
        p = m.node_tree.nodes.get("Principled BSDF")
        p.inputs["Base Color"].default_value = (*color, 1)
        p.inputs["Roughness"].default_value = rough
        p.inputs["Metallic"].default_value = metal
        if power:
            p.inputs["Emission Color"].default_value = (*color, 1)
            p.inputs["Emission Strength"].default_value = power
        return m

    def wet(m, size, scale, strength, depth):
        tree = m.node_tree
        links = tree.links.new
        p = tree.nodes.get("Principled BSDF")
        coord = tree.nodes.new("ShaderNodeTexCoord")
        coord.location = (-1150, 140)

        def noise(f, y):
            n = tree.nodes.new("ShaderNodeTexNoise")
            n.location = (-910, y)
            n.inputs["Scale"].default_value = f
            n.inputs["Detail"].default_value = 5
            n.inputs["Roughness"].default_value = .64
            links(coord.outputs["Object"], n.inputs["Vector"])
            return n.outputs["Fac"]

        puddle, grit = noise(size, 380), noise(scale, -40)
        remap = tree.nodes.new("ShaderNodeMapRange")
        remap.location = (-540, 420)
        for key, value in [("From Min", .36), ("From Max", .64), ("To Min", .052), ("To Max", .348)]:
            remap.inputs[key].default_value = value
        links(puddle, remap.inputs["Value"])
        links(remap.outputs[0], p.inputs["Roughness"])
        bump = tree.nodes.new("ShaderNodeBump")
        bump.location = (-430, -140)
        bump.inputs["Strength"].default_value = strength
        bump.inputs["Distance"].default_value = depth
        links(grit, bump.inputs["Height"])
        links(bump.outputs["Normal"], p.inputs["Normal"])
        return m

    road = wet(finish("Canal tar", (.022, .035, .047), .24, .42), 1.37, 194, .183, .0011)
    concrete = wet(finish("Pier concrete", (.082, .113, .147), .55, .14), .63, 37, .24, .008)
    steel = finish("Galvanised", (.145, .201, .221), .279, .61)
    iron = finish("Powder coat", (.018, .037, .043), .356, .4)
    black = finish("Shadow", (.003, .008, .015), .57, .07)
    green = finish("Channel green", (.017, .118, .134), .33, .52)
    faded = finish("Safety yellow", (.66, .31, .045), .295, .24)
    white = finish("Road salt", (.38, .44, .39), .36, .31)
    cold = finish("Frosted tube", (.21, .84, 1), power=3.5)
    flame = finish("Sodium lamp", (1, .29, .059), power=5.8)
    red = finish("Stop lamp", (.92, .017, .005), power=3.9)
    batches = {}
    # Repeated structural pieces are combined by material before rendering.
    def box(m, x, y, z, w, d, h):
        vertices, faces = batches.setdefault(m, ([], []))
        i = len(vertices)
        vertices.extend((x+a*w*.5, y+b*d*.5, z+c*h*.5) for a,b,c in
                        [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
                         (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)])
        faces.extend(tuple(i+j for j in side) for side in
                     [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])

    def text(title, x, y, z, size, mat, angle=0):
        curve = bpy.data.curves.new(title, "FONT")
        curve.body = title
        curve.align_x, curve.align_y = "CENTER", "CENTER"
        curve.offset, curve.extrude = .002, .006
        curve.size = size
        curve.materials.append(mat)
        obj = bpy.data.objects.new(title, curve)
        obj.rotation_euler = (math.pi/2, 0, angle)
        obj.location = (x, y, z)
        scene.collection.objects.link(obj)

    def area(title, at, to, w, h, power, rgb):
        data = bpy.data.lights.new(title, "AREA")
        data.shape, data.size, data.size_y = "RECTANGLE", w, h
        data.energy, data.color = power, rgb
        obj = bpy.data.objects.new(title, data)
        obj.location = at
        obj.rotation_euler = (Vector(to)-obj.location).to_track_quat("-Z","Y").to_euler()
        scene.collection.objects.link(obj)

    box(road, 0, 0, -.065, 85, 48, .13)
    for i in range(-16, 12):
        x = i*1.43
        box(concrete, x, 4.62, .08, 1.418, 3.48, .16)
        box(steel, x, 2.862, .132, 1.42, .036, .057)
        box(iron, x, 2.68, .004, 1.412, .228, .008)
        for k in range(17):
            box(steel, x-.679+k*.084, 2.68, .009, .035, .203, .007)
        for k in range(4):
            if (i+k) % 4:
                box(faded, x-.514+k*.344, 2.39, .002, .318, .108, .004)
        if i%3:
            box(white, x, -1.893, .0015, 1.426, .098, .003)
    for j in range(147):
        box(road, rng.uniform(-4.18,2.83), -1.893+rng.uniform(-.049,.049),
            .0031, rng.uniform(.009,.067), rng.uniform(.006,.027), .00028)
    for i in range(8):
        x = -8.31+i*.36
        box(faded, x, -.388, .001, .194, 5.329, .002)
    # A raised service arcade and its high-voltage tram shed run past the
    # road. Recesses between painted posts break up the reflections.
    box(black, -4, 7.05, 5.0, 60, .55, 10)
    for i in range(-6,4):
        x = 4.12*i
        box(concrete, x, 5.44, 3.1, .421, .894, 6.2)
        box(green, x, 4.978, 1.105, .495, .131, 1.87)
        box(steel, x, 4.899, 1.815, .501, .055, .154)
        box(iron, x, 4.954, 2.93, .271, .252, 1.237)
        box(cold if i%2 else flame, x, 4.805, 2.91, .093, .048, 1.113)
        box(iron, x+2.066, 5.78, 2.41, 3.691, .213, 4.517)
        for j in range(28):
            box(steel if j in (3,4) else (iron if i%2 else green), x+2.07, 5.644, .253+j*.105,
                3.601, .055, .081)
        for j in range(8):
            box(black, x+.489+j*.454, 5.595, 3.622, .431, .107, .897)
            if rng.random() < .64:
                box(cold if i%3 else flame, x+.489+j*.454, 5.524, 3.62, .359, .061, .81)
        box(iron, x+2.05, 4.89, 4.221, 4.12, 1.753, .36)
        for j in range(12):
            box(steel, x+.171+j*.339, 4.089, 4.934, .032, .032, 1.041)
        for h in [4.972, 5.46]:
            box(steel, x+2.05, 4.089, h, 4.12, .042, .044)
        box(black, x+2.05, 4.619, 3.982, 3.752, .323, .106)
        box(flame if i in (-3,0) else cold, x+2.06, 4.462, 3.926, 2.952, .073, .041)
        box(black, x+.68, 3.41, .63, .137, .137, 1.05)
        box(faded, x+.68, 3.41, 1.054, .151, .151, .19)
        box(red, x+.68, 3.41, 1.164, .067, .067, .052)
        if -4 <= i <= 0:
            text("0"+str(8+i), x-.008, 4.857, 1.486, .245, white)
    # Vanishing side of the terminal, including a readable station address.
    box(iron, -13.3, -3.6, 3.11, .921, 17.5, 6.32)
    box(black, -12.74, 0, 2.84, .241, 9.92, 1.578)
    text("VALE   /   08", -12.594, 2.627, 2.85, .582, flame, math.pi/2)
    for i in range(32):
        y = -8.52+.403*i
        box(steel, -12.73, y, 1.05, .154, .053, 1.831)
        if i%4:
            box(flame, -12.56, y, 1.765, .038, .321, .053)
    for i in range(-5, 2):
        x = i * 4.12
        box(black, x+2.04, 5.56, 2.41, 2.472, .154, .393)
        box(green, x+2.04, 5.481, 2.41, 2.437, .061, .362)
        text("CANAL   "+str(8+i)+"   /   VALVE", x+2.04, 5.427, 2.413, .165, white)
        for j in range(3):
            u = x+.31+j*.102
            box(iron, u, 4.964, 2.061, .079, .12, 3.82)
            for h in [.466, 1.249, 2.033, 3.632]:
                box(steel, u, 4.964, h, .093, .161, .049)
        for j in range(7):
            box(green, x+2.04, 4.028, 4.065+j*.049, 3.82, .043, .022)
        for j in range(37):
            if j % 3:
                box(faded, x+.424+j*.092, 5.561, .608, .087, .024, .044)
    for i in (-3, -1, 1):
        x = i*4.12
        area("Shed spill", (x+2.11, 4.33, 3.873), (x+2.11, 3.427, .11),
             2.61, .271, 154, (.16,.57,1) if i != -3 else (1,.31,.084))
    for mat, (verts, faces) in batches.items():
        geo = bpy.data.meshes.new(mat.name)
        geo.from_pydata(verts, [], faces)
        geo.update()
        geo.materials.append(mat)
        obj = bpy.data.objects.new(mat.name, geo)
        scene.collection.objects.link(obj)
    # Physical light cards reflect across the bonnet, tyre shoulders and glass.
    area("Arcade rim", (-2.26, 3.53, 3.14), (0, -.4, 1.04), 6.3, .41, 865, (.063,.52,1))
    area("Canal spill", (3.45, 1.92, 4.32), (1.2, 0, .63), 4.16, 1.8, 655, (.33,.77,1))
    area("Gantry", (1.2,-2.47,5.22), (-.52,-.4,.98), 5.8, .837, 593, (.67,.84,1))
    area("Sodium", (-3.49,-2.71,4.66), (-1.77,0,.42), .923, 1.391, 505, (1,.235,.053))
    area("Door edge", (-.87,-4.71,.712), (-1.36,0,.578), 3.9, .269, 91, (.24,.54,1))
    area("Sign bounce", (3.59,-3.37,1.61), (1.63,.09,.45), 1.68, .73, 128, (1,.69,.43))
    for y in (-.69,.69):
        area("Low beam", (2.692, y, .525), (4.42, y, 0), .34, .121, 37, (1,.722,.386))
        area("Rear lamp", (-2.746, y, .469), (-3.33, y, 0), .369, .117, 13, (1,.028,.009))
    for screen in bpy.data.screens:
        for area_ui in screen.areas:
            if area_ui.type == "VIEW_3D":
                area_ui.spaces.active.region_3d.view_perspective = "CAMERA"
    scene.use_nodes = True
    scene.view_layers[0].use_pass_diffuse_color = True
    tree = scene.node_tree
    a, b = tree.nodes["Render Layers"], tree.nodes["Composite"]
    b.location = (550, 240)
    smooth = tree.nodes.new("CompositorNodeBilateralblur")
    smooth.location = (10, 230)
    smooth.sigma_color, smooth.sigma_space = .015, 1.2
    tree.links.new(a.outputs["Image"], smooth.inputs["Image"])
    tree.links.new(a.outputs["DiffCol"], smooth.inputs["Determinator"])
    glare = tree.nodes.new("CompositorNodeGlare")
    glare.location = (280, 220)
    glare.glare_type = "FOG_GLOW"
    glare.quality = "HIGH"
    glare.threshold = 1.34
    glare.size = 7
    glare.mix = -.42
    tree.links.new(smooth.outputs[0], glare.inputs["Image"])
    tree.links.new(glare.outputs[0], b.inputs["Image"])
    output = base / "Preview"
    output.mkdir(exist_ok=True)
    if not proof:
        bpy.ops.wm.save_as_mainfile(filepath=str(base / "Studio" / "Cinder_After_Rain.blend"), compress=True)
    scene.render.resolution_percentage = 41 if proof else 100
    scene.cycles.samples = 6 if proof else 44
    scene.render.filepath = str(output / ("Proof.png" if proof else "Cinder_After_Rain.png"))
    bpy.ops.render.render(write_still=True)


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    source, base = (Path(a).resolve() for a in args[:2])
    if "--render" in args or "--proof" in args:
        preview(base, proof="--proof" in args)
        return
    folder, studio = base / "RunningGear", base / "Studio"
    for path in [folder, studio]:
        path.mkdir(parents=True, exist_ok=True)
    report = {}
    for car in TRIMS:
        report.update(build(car, source, folder, studio))
    (folder / "manifest.json").write_text(json.dumps(report, indent=2) + "\n")
    if "--preview" in args:
        preview(base)


if __name__ == "__main__":
    main()
