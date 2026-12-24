"""Blender side of the studio: camera, materials, painted cards, lights, rendering."""
import bpy, numpy as np, math, os, sys
from paint import inlay
import stone as S

class Kit:
    def __init__(k, w=640, spp=48, seed=0):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        k.w, k.h = w, w * 9 // 16; k.q = w / 2560.; k.spp = spp; k.sc = bpy.context.scene; k.col = k.sc.collection; k.rng = np.random.default_rng(seed)
        k.wz = -1e9; k.fg = bpy.data.collections.new('fg'); k.col.children.link(k.fg); k.mats = {}
        W = bpy.data.worlds.new('w'); k.sc.world = W; k.world((.02, .035, .06), .25)

    def vox(k, v): return v * (1 if k.w >= 1900 else 1.5 if k.w >= 900 else 1.8)

    # ---- camera ----
    def camera(k, z=4., lens=26., hor=.52, vp=.5, x=0., yaw=0., pitch=0.):
        c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_width = 36; c.clip_end = 60000; c.clip_start = .1; c.shift_y = (hor - .5) * .5625; c.shift_x = .5 - vp
        o = bpy.data.objects.new('c', c); k.col.objects.link(o); o.location = (x, 0, z); o.rotation_euler = (math.pi / 2 + pitch, 0, yaw); k.sc.camera = o
        k.cz, k.cx, k.lens, k.hor, k.vp = z, x, lens, hor, vp; return o
    def at(k, u, v, d):  # where in the world a spot of the picture is, d metres ahead
        f = 36 / k.lens * d; return (k.cx + (u - k.vp) * f, d, k.cz + (k.hor - v) * .5625 * f)

    # ---- things ----
    def put(k, me, loc=(0, 0, 0), rot=(0, 0, 0), scale=1., mat=None, fg=False, name='o'):
        if me is None: return None
        o = bpy.data.objects.new(name, me); (k.fg if fg else k.col).objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (scale,) * 3 if np.isscalar(scale) else scale
        if mat:
            if len(me.materials) == 0: me.materials.append(mat)
            else: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mat
        return o

    def card(k, img, u, v, d, uw, add=True, gain=1., fg=False, tilt=0.):
        """A painting hung in the scene; uw = its width as a share of the frame."""
        h, w = img.shape[:2]; W = 36 / k.lens * d * uw; H = W * h / w; c = k.at(u, v, d)
        me = S.from_arrays('card', [(-W / 2, 0, -H / 2), (W / 2, 0, -H / 2), (W / 2, 0, H / 2), (-W / 2, 0, H / 2)], np.array([[0, 1, 2, 3]]))
        uv = me.uv_layers.new(name='u'); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
        m = bpy.data.materials.new('card'); t = Nodes(m); im = image(img[::-1]); tx = t.n('ShaderNodeTexImage', image=im, extension='CLIP'); t.l(t.n('ShaderNodeUVMap').outputs[0], tx.inputs[0])
        e = t.n('ShaderNodeEmission', Color=tx.outputs[0], Strength=gain)
        sh = t.n('ShaderNodeAddShader', _0=e.outputs[0], _1=t.n('ShaderNodeBsdfTransparent').outputs[0]).outputs[0] if add else e.outputs[0]
        t.l(sh, t.out.inputs[0]); m.cycles.emission_sampling = 'NONE' if hasattr(m.cycles, 'emission_sampling') else m.cycles.emission_sampling
        o = k.put(me, c, (0, tilt, 0), mat=m, fg=fg, name='card'); o.visible_diffuse = o.visible_shadow = o.visible_volume_scatter = False; return o

    def sky(k, seam, d=9000, wide=1.3, tall=1.42, mid=.37, **kw):
        """Hangs a painted sky whose clouds are lit by the seam where it really stands. seam=(u, top, foot)."""
        from paint import sky; w = int(k.w * wide); h = int(w * tall / wide * .5625); v = lambda y: (y - mid) / tall + .5
        return k.card(sky(w, h, ((seam[0] - .5) / wide + .5, v(seam[1]), v(seam[2])), v(k.hor), **{**kw, 'moons': [((a - .5) / wide + .5, v(b), r_ / wide, *x) for a, b, r_, *x in kw.get('moons', ())], 'pole': ((kw['pole'][0] - .5) / wide + .5, v(kw['pole'][1]), kw['pole'][2]) if kw.get('pole') else None, 'galaxy': ((kw['galaxy'][0] - .5) / wide + .5, v(kw['galaxy'][1]), kw['galaxy'][2] / wide, *kw['galaxy'][3:]) if kw.get('galaxy') else None, 'aurora': [(a, b, v(c), d_) for a, b, c, d_ in kw['aurora']] if kw.get('aurora') else None}), .5, mid, d, wide, add=False)

    def world(k, c, s):
        W = k.sc.world; W.use_nodes = True; t = W.node_tree; b = t.nodes.get('Background') or t.nodes.new('ShaderNodeBackground')
        o = t.nodes.get('World Output') or t.nodes.new('ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0]); b.inputs[0].default_value = (*c, 1); b.inputs[1].default_value = s
    def area(k, loc, to, size, power, color, spread=180., glossy=True):
        import mathutils; L = bpy.data.lights.new('a', 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = size; L.energy = power; L.color = color; L.spread = math.radians(spread)
        o = bpy.data.objects.new('a', L); k.col.objects.link(o); o.location = loc; o.rotation_euler = (mathutils.Vector(to) - mathutils.Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = glossy; return o
    def sun(k, d, power, color, soft=.2):
        import mathutils; L = bpy.data.lights.new('s', 'SUN'); L.energy = power; L.color = color; L.angle = soft; o = bpy.data.objects.new('s', L); k.col.objects.link(o); o.rotation_euler = mathutils.Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
    def point(k, loc, power, color, r=.3, only=None):
        L = bpy.data.lights.new('p', 'POINT'); L.energy = power; L.color = color; L.shadow_soft_size = r; o = bpy.data.objects.new('p', L); k.col.objects.link(o); o.location = loc; o.visible_glossy = False; o.visible_camera = False
        if only is not None:  # a lamp for a few things alone
            c = bpy.data.collections.new('only'); [c.objects.link(q) for q in only]; o.light_linking.receiver_collection = c
        return o

    # ---- materials ----
    def stone(k, tint=(.050, .060, .078), rough=.62, scale=1., gold=None, wet=2.2, moss=None, dust=None, sheen=.0, bump=1., glow=None, contour=None, gild=False, cracks=1.):
        """The one stone of this world: near-black, cracked, streaked by rain, wet at the foot. gold=(W,D,H,split,gap,seed) lets the inlay in."""
        key = (tint, rough, scale, gold, wet, moss, dust, bump, glow, contour, gild, cracks)
        if key in k.mats: return k.mats[key]
        m = bpy.data.materials.new('stone'); t = Nodes(m); tc = t.n('ShaderNodeTexCoord').outputs['Object']; geo = t.n('ShaderNodeNewGeometry')
        P = t.v('SCALE', tc, scale=scale)
        n1 = t.noise(P, .18, 9, .62); n2 = t.noise(P, 1.3, 9, .66); n3 = t.noise(P, 7., 6, .6)
        streak = t.noise(t.v('MULTIPLY', P, (1.6, 1.6, .09)), 1., 6, .6)
        cr = t.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', Vector=t.v('ADD', t.v('MULTIPLY', P, (1, 1, .55)), t.v('SCALE', t.n('ShaderNodeTexNoise', Vector=P, Scale=.9, Detail=4).outputs[1], scale=1.6)), Scale=.33).outputs[0]
        crack = t.ramp(cr, 0, .035)
        val = t.m('MULTIPLY', t.m('ADD', t.mr(n1, .3, .72, .45, 1.35), t.mr(n3, .3, .7, -.2, .2)), t.mr(streak, .32, .68, .55, 1.25)); val = t.m('MULTIPLY', val, t.mr(crack, 0, 1, 1 - .6 * cracks, 1))
        col = t.v('SCALE', tint, scale=val); ro = t.m('ADD', t.mr(n2, .3, .7, rough - .14, rough + .14), 0.)
        nz = t.sep(geo.outputs['Normal'])[2]; z = t.sep(geo.outputs['Position'])[2]
        if moss: up = t.m('MULTIPLY', t.mr(nz, .1, .75, 0, 1), t.mr(n2, .42, .56, 0, 1)); col = t.mix(up, col, moss); ro = t.m('ADD', ro, t.m('MULTIPLY', up, .25))
        if dust: up = t.m('MULTIPLY', t.mr(nz, .25, .8, 0, 1), t.mr(n2, .3, .5, .2, 1)); col = t.mix(up, col, dust[:3]); ro = t.mixf(up, ro, dust[3])
        w = t.mr(t.m('ADD', z, t.m('MULTIPLY', n2, 1.5)), .4, max(wet, .41), 1 if wet > .4 else 0, 0); col = t.v('SCALE', col, scale=t.mr(w, 0, 1, 1, .45)); ro = t.mixf(w, ro, .13)
        ht = t.m('ADD', t.m('ADD', t.m('MULTIPLY', n2, .30), t.m('MULTIPLY', n3, .055)), t.m('MULTIPLY', crack, .10 * cracks))
        metal = None
        if gold:
            W, D, H, sp, gap, sd = gold; o = t.sep(tc); px = 512 if k.w > 1300 else 256
            nx, ny, _ = [t.m('ABSOLUTE', a) for a in t.sep(t.n('ShaderNodeVectorTransform', Vector=geo.outputs['True Normal'], vector_type='NORMAL', convert_from='WORLD', convert_to='OBJECT').outputs[0])]
            def face(a, L, side):
                uv = t.n('ShaderNodeCombineXYZ', X=t.m('ADD', t.m('DIVIDE', a, L), .5), Y=t.m('DIVIDE', o[2], H)).outputs[0]
                return t.n('ShaderNodeTexImage', image=image(inlay(L, H, sp, gap, sd, px, side)[..., None].repeat(3, -1), 'inlay'), extension='CLIP', Vector=uv).outputs[0]
            metal = t.m('ADD', t.m('MULTIPLY', face(o[0], W, False), t.mr(ny, .75, .9, 0, 1)), t.m('MULTIPLY', face(o[1], D, True), t.mr(nx, .75, .9, 0, 1)))
            worn = t.n('ShaderNodeAttribute', attribute_name='worn').outputs['Fac']; metal = t.m('MULTIPLY', t.m('MINIMUM', metal, 1), t.mr(worn, .40, .75, 1, 0))
            ht = t.m('SUBTRACT', ht, t.m('MULTIPLY', metal, .10))
        if contour: h_, a_, b_ = contour; fr = t.m('FRACT', t.m('DIVIDE', z, h_)); metal = t.m('MULTIPLY', t.m('MULTIPLY', t.ramp(fr, a_, a_ + .03), t.m('SUBTRACT', 1., t.ramp(fr, b_, b_ + .03))), t.m('MULTIPLY', t.mr(n1, .40, .52, 0, 1), t.mr(nz, .93, .80, 0, 1)))
        if gild: g_ = t.n('ShaderNodeAttribute', attribute_name='gild').outputs['Fac']; metal = t.ramp(g_, .4, .6)
        b = t.n('ShaderNodeBump', Strength=.85 * bump, Distance=1. / scale, Height=ht).outputs[0]
        base = t.n('ShaderNodeBsdfPrincipled', **{'Base Color': col, 'Roughness': ro, 'Normal': b, 'Specular IOR Level': .5}).outputs[0]
        if metal: base = t.n('ShaderNodeMixShader', _0=metal, _1=base, _2=k._gold(t, t.n('ShaderNodeBump', Strength=.25, Distance=.1, Height=n3).outputs[0], n2)).outputs[0]
        if glow: base = t.n('ShaderNodeAddShader', _0=base, _1=t.n('ShaderNodeEmission', Color=t.mix(t.n('ShaderNodeAttribute', attribute_name='hue').outputs['Fac'], glow[0], glow[3]) if len(glow) > 3 else (*glow[0], 1), Strength=t.m('MULTIPLY', t.n('ShaderNodeAttribute', attribute_name='glow').outputs['Fac'], glow[1])).outputs[0]).outputs[0]; m.cycles.emission_sampling = 'NONE' if len(glow) > 2 else 'AUTO'
        t.l(base, t.out.inputs[0]); k.mats[key] = m; return m

    def _gold(k, t, normal=None, n=None):
        ro = t.mr(n, .3, .7, .24, .5) if n is not None else .33
        a = {'Base Color': (.95, .50, .16, 1), 'Metallic': 1., 'Roughness': ro}
        if normal is not None: a['Normal'] = normal
        return t.n('ShaderNodeBsdfPrincipled', **a).outputs[0]
    def gold(k):
        if 'gold' not in k.mats: m = bpy.data.materials.new('gold'); t = Nodes(m); P = t.n('ShaderNodeTexCoord').outputs['Object']; n = t.noise(P, 1.2, 8, .65); t.l(k._gold(t, t.n('ShaderNodeBump', Strength=.3, Distance=.2, Height=n).outputs[0], n), t.out.inputs[0]); k.mats['gold'] = m
        return k.mats['gold']
    def ice(k, tint=(.20, .42, .55), rough=.12, trans=.55, bump=.5, glow=0.):
        m = bpy.data.materials.new('ice'); t = Nodes(m); P = t.n('ShaderNodeTexCoord').outputs['Object']; n = t.noise(P, .35, 8, .62); f = t.noise(t.v('MULTIPLY', P, (1.8, 1.8, .25)), 1., 6, .6); h = t.m('ADD', t.m('MULTIPLY', n, .5), t.m('MULTIPLY', f, .2))
        col = t.v('SCALE', tint, scale=t.mr(n, .3, .7, .45, 1.3)); t.l(t.n('ShaderNodeBsdfPrincipled', **{'Base Color': col, 'Roughness': t.mr(f, .3, .7, rough, rough + .3), 'Transmission Weight': trans, 'IOR': 1.31, 'Emission Color': (*tint, 1), 'Emission Strength': glow, 'Normal': t.n('ShaderNodeBump', Strength=bump, Distance=.6, Height=h).outputs[0]}).outputs[0], t.out.inputs[0]); return m
    def metal(k, c=(.30, .19, .10), rough=.42, scale=1.):
        """Old bronze: dark, pitted, bright only where it has been rubbed."""
        m = bpy.data.materials.new('metal'); t = Nodes(m); P = t.v('SCALE', t.n('ShaderNodeTexCoord').outputs['Object'], scale=scale); n = t.noise(P, .9, 9, .65); f = t.noise(P, 9., 5, .6); col = t.v('SCALE', c, scale=t.mr(n, .3, .7, .35, 1.4)); h = t.m('ADD', t.m('MULTIPLY', n, .25), t.m('MULTIPLY', f, .05))
        t.l(t.n('ShaderNodeBsdfPrincipled', **{'Base Color': col, 'Metallic': .85, 'Roughness': t.mr(n, .35, .65, rough + .22, rough - .08), 'Normal': t.n('ShaderNodeBump', Strength=.5, Distance=.3 / scale, Height=h).outputs[0]}).outputs[0], t.out.inputs[0]); return m
    def leaf(k, c, thru=.5):
        m = bpy.data.materials.new('leaf'); t = Nodes(m); r = t.mr(t.noise(t.n('ShaderNodeTexCoord').outputs['Object'], .4, 4, .6), .3, .7, .5, 1.5); col = t.v('SCALE', c, scale=r)
        t.l(t.n('ShaderNodeMixShader', _0=thru, _1=t.n('ShaderNodeBsdfDiffuse', Color=col).outputs[0], _2=t.n('ShaderNodeBsdfTranslucent', Color=col).outputs[0]).outputs[0], t.out.inputs[0]); return m
    def emit(k, c, s):
        m = bpy.data.materials.new('emit'); t = Nodes(m); t.l(t.n('ShaderNodeEmission', Color=(*c, 1), Strength=s).outputs[0], t.out.inputs[0]); return m
    def flat(k, c, rough=.9):
        m = bpy.data.materials.new('flat'); t = Nodes(m); t.l(t.n('ShaderNodeBsdfPrincipled', **{'Base Color': (*c, 1), 'Roughness': rough}).outputs[0], t.out.inputs[0]); return m

    def water(k, z=0., calm=1., rough=.03, tint=(.003, .008, .012), size=30000., y0=-200):
        """Still black water: long slow swells, breeze patches, tiny ripples near you."""
        m = bpy.data.materials.new('water'); t = Nodes(m); P = t.n('ShaderNodeNewGeometry').outputs['Position']
        a = t.noise(t.v('MULTIPLY', P, (.10, .28, 0)), 1, 3, .5); b = t.noise(t.v('MULTIPLY', P, (.9, 2.6, 0)), 1, 4, .55); br = t.mr(t.noise(t.v('MULTIPLY', P, (.012, .05, 0)), 1, 4, .6), .42, .62, .12, 1)
        h = t.m('ADD', t.m('MULTIPLY', a, .10), t.m('MULTIPLY', t.m('MULTIPLY', b, br), .035))
        n = t.n('ShaderNodeBump', Strength=.55 * calm, Distance=1., Height=h).outputs[0]
        s = t.n('ShaderNodeBsdfPrincipled', **{'Base Color': (*tint, 1), 'Roughness': t.mr(br, 0, 1, rough, rough + .09), 'IOR': 1.33, 'Normal': n, 'Specular IOR Level': .5}).outputs[0]
        t.l(s, t.out.inputs[0]); q = size; k.wz = z
        return k.put(S.from_arrays('water', [(-q, y0, 0), (q, y0, 0), (q, q, 0), (-q, q, 0)], np.array([[0, 1, 2, 3]])), (0, 0, z), mat=m, name='water')

    # ---- render ----
    def render(k, path, fg=False, bounces=4, thr=.02):
        s = k.sc; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = k.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = thr; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
        c.max_bounces = bounces; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 0; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = False
        s.render.resolution_x, s.render.resolution_y = k.w, k.h; s.render.film_transparent = fg; s.view_settings.view_transform = 'Raw'
        v = s.view_layers[0]; v.use_pass_position = True; v.use_pass_z = True; v.use_pass_emit = True; v.use_pass_glossy_color = True; k.fg.hide_render = not fg
        if fg:
            for o in k.col.objects:
                if o.type == 'MESH': o.visible_camera = False
        s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; s.render.image_settings.color_depth = '16'; s.render.image_settings.exr_codec = 'ZIP'; s.render.filepath = path; s.render.use_file_extension = False
        s.render.threads_mode = 'AUTO'; s.render.use_persistent_data = True; bpy.ops.render.render(write_still=True)

def load(path):
    import OpenEXR; g = {}
    for p in OpenEXR.File(path, separate_channels=True).parts:
        for n, c in p.channels.items(): g[n.split('.', 1)[1] if n.startswith('ViewLayer') else n] = np.asarray(c.pixels, np.float32)
    st = lambda p, q: np.stack([g[f'{p}.{x}'] for x in q], -1)
    return dict(rgb=st('Combined', 'RGB'), a=g['Combined.A'], pos=st('Position', 'XYZ'), z=g[[x for x in g if x.startswith('Depth')][0]], emit=st([x for x in g if x.startswith('Emi')][0].rsplit('.', 1)[0], 'RGB'), gloss=st([x for x in g if x.lower().startswith('gloss') and 'ol' in x[6:].lower()][0].rsplit('.', 1)[0], 'RGB'))

def image(a, name='img'):
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, float_buffer=True, alpha=False, is_data=True); q = np.ones((h, w, 4), np.float32); q[..., :3] = a; im.pixels.foreach_set(q.ravel()); im.update(); return im

class Nodes:
    """Short words for shader nodes."""
    def __init__(t, m):
        m.use_nodes = True; t.t = m.node_tree; t.t.nodes.clear(); t.out = t.t.nodes.new('ShaderNodeOutputMaterial')
    def l(t, a, b): t.t.links.new(a, b)
    def n(t, kind, **kw):
        n = t.t.nodes.new(kind)
        for a, v in kw.items():
            if a[0] == '_' and a[1:].isdigit(): s = n.inputs[int(a[1:])]
            elif a in n.inputs: s = n.inputs[a]
            else: setattr(n, a, v); continue
            if isinstance(v, bpy.types.NodeSocket): t.l(v, s)
            else:
                try: s.default_value = v
                except Exception: s.default_value = (*v, 1)
        return n
    def m(t, op, a, b=0.): return t.n('ShaderNodeMath', operation=op, _0=a, _1=b).outputs[0]
    def v(t, op, a, b=None, scale=None):
        n = t.n('ShaderNodeVectorMath', operation=op, _0=a)
        if b is not None: t.l(b, n.inputs[1]) if isinstance(b, bpy.types.NodeSocket) else setattr(n.inputs[1], 'default_value', b)
        if scale is not None: t.l(scale, n.inputs['Scale']) if isinstance(scale, bpy.types.NodeSocket) else setattr(n.inputs['Scale'], 'default_value', scale)
        return n.outputs[0]
    def noise(t, P, s, d=6, r=.6): return t.n('ShaderNodeTexNoise', Vector=P, Scale=s, Detail=d, Roughness=r).outputs[0]
    def mr(t, x, a, b, c, d): return t.n('ShaderNodeMapRange', _0=x, _1=a, _2=b, _3=c, _4=d).outputs[0]
    def ramp(t, x, a, b): return t.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', _0=x, _1=a, _2=b, _3=0., _4=1.).outputs[0]
    def sep(t, v): return list(t.n('ShaderNodeSeparateXYZ', _0=v).outputs)
    def mix(t, f, a, b):
        n = t.n('ShaderNodeMix', data_type='VECTOR'); 
        for i, v in ((0, f), (4, a), (5, b)): t.l(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], 'default_value', v)
        return n.outputs[1]
    def mixf(t, f, a, b): return t.m('ADD', t.m('MULTIPLY', a, t.m('SUBTRACT', 1., f)), t.m('MULTIPLY', b, f))
