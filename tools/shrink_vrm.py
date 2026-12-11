"""Shrink a VRoid .vrm for iPad: cap textures, shrink the thumbnail, drop all-zero morph data.

usage: python3 tools/shrink_vrm.py in.vrm out.vrm [--max 1024]

- Any texture larger than --max on its long side is resized (Lanczos) to fit, kept as PNG.
- The VRM thumbnail (never rendered in the game) becomes 128 px.
- Morph-target accessors whose values are all zero lose their bufferView; glTF says an
  accessor with no bufferView reads as zeros, and three.js GLTFLoader does exactly that.
- The binary chunk is then repacked with only the data still referenced.
"""
import io, json, struct, sys
from array import array
from PIL import Image

def read_glb(path):
    f = open(path, 'rb').read()
    assert f[:4] == b'glTF'
    jl = struct.unpack('<I', f[12:16])[0]
    j = json.loads(f[20:20 + jl])
    o = 20 + jl
    bl = struct.unpack('<I', f[o:o + 4])[0]
    return j, f[o + 8:o + 8 + bl]

def write_glb(path, j, binb):
    js = json.dumps(j, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    binb += b'\0' * (-len(binb) % 4)
    total = 12 + 8 + len(js) + 8 + len(binb)
    with open(path, 'wb') as f:
        f.write(b'glTF' + struct.pack('<II', 2, total))
        f.write(struct.pack('<I', len(js)) + b'JSON' + js)
        f.write(struct.pack('<I', len(binb)) + b'BIN\0' + binb)

def main(src, dst, cap=1024):
    j, binb = read_glb(src)
    bvs = j['bufferViews']
    data = {i: binb[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for i, v in enumerate(bvs)}

    # thumbnail image index (VRM 1.0 meta.thumbnailImage, VRM 0.x meta.texture -> texture source)
    thumb = None
    ext = j.get('extensions', {})
    if 'VRMC_vrm' in ext: thumb = ext['VRMC_vrm'].get('meta', {}).get('thumbnailImage')
    elif 'VRM' in ext:
        t = ext['VRM'].get('meta', {}).get('texture')
        if t is not None and t >= 0: thumb = j['textures'][t]['source']

    saved_img = 0
    for i, im in enumerate(j.get('images', [])):
        if 'bufferView' not in im: continue
        b = data[im['bufferView']]
        I = Image.open(io.BytesIO(b)); I.load()
        lim = 128 if i == thumb else cap
        if max(I.size) <= lim: continue
        s = lim / max(I.size)
        I = I.resize((max(1, round(I.size[0] * s)), max(1, round(I.size[1] * s))), Image.LANCZOS)
        out = io.BytesIO(); I.save(out, 'PNG', optimize=True)
        nb = out.getvalue()
        if len(nb) < len(b):
            saved_img += len(b) - len(nb); data[im['bufferView']] = nb; im['mimeType'] = 'image/png'

    # all-zero morph target accessors -> no bufferView
    zeroed = 0
    for m in j.get('meshes', []):
        for p in m['primitives']:
            for t in p.get('targets', []):
                for a in t.values():
                    acc = j['accessors'][a]
                    if 'bufferView' not in acc or acc.get('sparse') or acc['componentType'] != 5126: continue
                    v = bvs[acc['bufferView']]
                    if v.get('byteStride'): continue
                    raw = data[acc['bufferView']]
                    st = acc.get('byteOffset', 0); n = acc['count'] * {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[acc['type']]
                    vals = array('f'); vals.frombytes(raw[st:st + n * 4])
                    if all(x == 0.0 for x in vals):
                        del acc['bufferView']; acc.pop('byteOffset', None); zeroed += 1
                        for k in ('min', 'max'):
                            if k in acc: acc[k] = [0.0] * len(acc[k])

    # repack: keep only referenced bufferViews
    used = set()
    for a in j.get('accessors', []):
        if 'bufferView' in a: used.add(a['bufferView'])
        sp = a.get('sparse')
        if sp: used.add(sp['indices']['bufferView']); used.add(sp['values']['bufferView'])
    for im in j.get('images', []):
        if 'bufferView' in im: used.add(im['bufferView'])
    remap, newbvs, out = {}, [], bytearray()
    for i, v in enumerate(bvs):
        if i not in used: continue
        out += b'\0' * (-len(out) % 4)
        nv = dict(v); nv['byteOffset'] = len(out); nv['byteLength'] = len(data[i]); nv['buffer'] = 0
        out += data[i]; remap[i] = len(newbvs); newbvs.append(nv)
    j['bufferViews'] = newbvs
    for a in j.get('accessors', []):
        if 'bufferView' in a: a['bufferView'] = remap[a['bufferView']]
        sp = a.get('sparse')
        if sp:
            sp['indices']['bufferView'] = remap[sp['indices']['bufferView']]; sp['values']['bufferView'] = remap[sp['values']['bufferView']]
    for im in j.get('images', []):
        if 'bufferView' in im: im['bufferView'] = remap[im['bufferView']]
    j['buffers'] = [{'byteLength': len(out) + (-len(out) % 4)}]
    write_glb(dst, j, bytes(out))
    print(f'{src} -> {dst}: textures -{saved_img/1e6:.1f} MB, {zeroed} zero morph accessors dropped, bin {len(binb)/1e6:.1f} -> {len(out)/1e6:.1f} MB')

if __name__ == '__main__':
    a = sys.argv[1:]
    cap = 1024
    if '--max' in a: k = a.index('--max'); cap = int(a[k + 1]); del a[k:k + 2]
    main(a[0], a[1], cap)
