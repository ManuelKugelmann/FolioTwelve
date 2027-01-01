# Bakes a few moves of an open animation library into src/data/moves.js.
#
#   python -I scripts/anim/bake.py <the library's .glb>
#
# The library is the Universal Animation Library by Quaternius (CC0), see CREDITS.md. It is not in this repo: it is
# fetched into the git-ignored devlog/anim/. Our figures have their own joints and their own lengths (src/form/pose.js),
# so nothing of the rig is shipped: only, for every frame, where each bone points, as a direction in the figure's own
# space (x: where it looks, y: up, z: its right side). Worked out from where the joints are in the world, which does not
# depend on how the rig's bones are turned at rest.
import json
import struct
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / 'src' / 'data' / 'moves.js'
# our name: (the library's clip, frames a second to keep, is it a walk)
MOVES = {
    'idle': ('Idle_Loop', 10, False),
    'talk': ('Idle_Talking_Loop', 10, False),
    'walk': ('Walk_Loop', 24, True),
    'stride': ('Walk_Formal_Loop', 24, True),
    'search': ('Interact', 12, False),
    'cast': ('Spell_Simple_Idle_Loop', 10, False),
}
SIDES = {'Far': 'L', 'Near': 'R'}  # our near side is the figure's right
# our bone: (from joint, to joint) of the rig
BONES = {'body': ('DEF-hips', 'DEF-neck'), 'head': ('DEF-neck', 'DEF-head')}
for ours, theirs in SIDES.items():
    BONES[f'arm{ours}'] = (f'DEF-upper_arm.{theirs}', f'DEF-forearm.{theirs}')
    BONES[f'fore{ours}'] = (f'DEF-forearm.{theirs}', f'DEF-hand.{theirs}')
    BONES[f'leg{ours}'] = (f'DEF-thigh.{theirs}', f'DEF-shin.{theirs}')
    BONES[f'shin{ours}'] = (f'DEF-shin.{theirs}', f'DEF-foot.{theirs}')


def read(path):
    data = Path(path).read_bytes()
    assert data[:4] == b'glTF'
    at, doc, blob = 12, None, None
    while at < len(data):
        size, kind = struct.unpack_from('<II', data, at)
        chunk = data[at + 8:at + 8 + size]
        if kind == 0x4E4F534A:
            doc = json.loads(chunk)
        elif kind == 0x004E4942:
            blob = chunk
        at += 8 + size
    return doc, blob


def values(doc, blob, index):
    accessor = doc['accessors'][index]
    view = doc['bufferViews'][accessor['bufferView']]
    width = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[accessor['type']]
    assert accessor['componentType'] == 5126 and not view.get('byteStride')
    start = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
    return np.frombuffer(blob, dtype='<f4', count=accessor['count'] * width, offset=start).reshape(accessor['count'], width).astype(np.float64)


def turned(q):
    x, y, z, w = q
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def sample(times, out, kind, t, path):
    if kind == 'CUBICSPLINE':
        out = out.reshape(len(times), 3, -1)[:, 1]
    if t <= times[0]:
        return out[0]
    if t >= times[-1]:
        return out[-1]
    n = int(np.searchsorted(times, t, side='right')) - 1
    if kind == 'STEP':
        return out[n]
    share = (t - times[n]) / (times[n + 1] - times[n])
    a, b = out[n], out[n + 1]
    if path == 'rotation':
        if np.dot(a, b) < 0:
            b = -b
        q = a + (b - a) * share
        return q / np.linalg.norm(q)
    return a + (b - a) * share


def main(path):
    doc, blob = read(path)
    nodes = doc['nodes']
    parent = {child: n for n, node in enumerate(nodes) for child in node.get('children', [])}
    named = {node.get('name'): n for n, node in enumerate(nodes)}
    clips = {clip['name']: clip for clip in doc['animations']}

    def joints(clip, t):
        """Where every joint is in the world at a time of a clip."""
        local = {}
        for channel in clip['channels']:
            sampler = clip['samplers'][channel['sampler']]
            target = channel['target']
            local.setdefault(target['node'], {})[target['path']] = sample(values(doc, blob, sampler['input'])[:, 0], values(doc, blob, sampler['output']), sampler.get('interpolation', 'LINEAR'), t, target['path'])
        world = {}

        def placed(n):
            if n in world:
                return world[n]
            node, own = nodes[n], local.get(n, {})
            m = np.eye(4)
            m[:3, :3] = turned(own.get('rotation', node.get('rotation', [0, 0, 0, 1]))) * np.array(own.get('scale', node.get('scale', [1, 1, 1])))
            m[:3, 3] = own.get('translation', node.get('translation', [0, 0, 0]))
            world[n] = placed(parent[n]) @ m if n in parent else m
            return world[n]
        return {name: placed(n)[:3, 3] for name, n in named.items() if name and name.startswith('DEF-')}

    # The rig looks along +z with y up; its left is +x. Ours: x where it looks, y up, z its right.
    ours = lambda v: np.array([v[2], v[1], -v[0]])
    rest = joints(clips['A_TPose'], 0)
    assert rest['DEF-toe.L'][2] > rest['DEF-foot.L'][2] + 0.05, 'the rig does not look along +z'
    assert rest['DEF-thigh.L'][0] > 0 > rest['DEF-thigh.R'][0], 'the rig\'s left is not +x'
    leg = np.linalg.norm(rest['DEF-shin.L'] - rest['DEF-thigh.L']) + np.linalg.norm(rest['DEF-foot.L'] - rest['DEF-shin.L'])

    # The rig's back and neck lean a little where it stands straight; ours stand upright then. So these two are turned back by as much.
    upright = {}
    for bone in ('body', 'head'):
        start, to = BONES[bone]
        lean = ours(rest[to] - rest[start])
        lean /= np.linalg.norm(lean)
        axis, cos = np.cross(lean, [0, 1, 0]), lean[1]
        k = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
        upright[bone] = np.eye(3) + k + k @ k / (1 + cos)

    moves = {}
    for name, (theirs, fps, walks) in MOVES.items():
        clip = clips[theirs]
        long = max(values(doc, blob, sampler['input'])[-1, 0] for sampler in clip['samplers'])
        count = max(2, round(long * fps))  # a loop: its last frame is its first, and is left out
        frames = [joints(clip, long * n / count) for n in range(count)]
        bones = {bone: [upright.get(bone, np.eye(3)) @ ours((frame[to] - frame[start]) / np.linalg.norm(frame[to] - frame[start])) for frame in frames] for bone, (start, to) in BONES.items()}
        move = {'long': round(float(long), 3), 'frames': count, 'bones': {bone: [round(float(v), 3) for d in dirs for v in d] for bone, dirs in bones.items()}}
        hips = np.array([frame['DEF-hips'] for frame in frames])
        drift = float(np.linalg.norm(hips[-1][[0, 2]] - hips[0][[0, 2]]))
        if walks:
            # How far it gets in one round: the foot that stands on the ground goes back under the body by as much.
            feet = {side: np.array([frame[f'DEF-foot.{side}'] - frame['DEF-hips'] for frame in frames]) for side in 'LR'}
            far = 0.0
            for n in range(count):
                side = 'L' if feet['L'][n][1] < feet['R'][n][1] else 'R'
                far += max(0.0, feet[side][n][2] - feet[side][(n + 1) % count][2])
            move['stride'] = round(far / leg, 3)  # in lengths of a leg
        moves[name] = move
        print(f"{name}: {theirs}, {long:.2f} s, {count} frames, hips drift {drift:.3f} m" + (f", {move['stride']} legs a round" if walks else ''))

    text = ('// Made by scripts/anim/bake.py from the Universal Animation Library by Quaternius (CC0, see CREDITS.md). Do not edit.\n'
            '// A move: long: seconds one round takes; frames: how many it has; stride: lengths of a leg it gets in one round (a walk);\n'
            '// bones: { joint of src/form/pose.js: for every frame where its bone points, [x, y, z]: x where the figure looks, y up, z its right }.\n'
            'export const MOVES = ' + json.dumps(moves, separators=(',', ':')) + ';\n')
    OUT.write_text(text, encoding='utf8', newline='\n')
    print(OUT, f'{len(text) / 1024:.0f} KiB')


if __name__ == '__main__':
    main(sys.argv[1])
