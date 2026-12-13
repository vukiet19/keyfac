import { study } from './expansion.ts'
import { selectedFinish } from './finishes.ts'
import { finishSurface } from './surface.ts'
import { loaded, part, pitch } from './library.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { palette, switches, dimensions, type Build, type makeBoard } from './model.ts'

type Board = ReturnType<typeof makeBoard>
export const stack = { pcb: 0.87, foam: 1.38, plate: 1.94, switches: 2.63, caps: 3.55 }
export type Layer = keyof typeof stack

// A section through the rim. UVs follow distance around the perimeter on vertical faces.
function panel(
  w: number,
  d: number,
  t: number,
  r: number,
  holes: T.Path[] = [],
  bevel = 0.016,
  inset = false,
) {
  const outline = new T.Shape()
  const x = w / 2,
    z = d / 2
  outline.moveTo(-x + r, -z)
  outline.lineTo(x - r, -z)
  outline.quadraticCurveTo(x, -z, x, -z + r)
  if (inset)
    outline
      .bezierCurveTo(x, -z * 0.43, x - 0.42, -z * 0.33, x - 0.42, 0)
      .bezierCurveTo(x - 0.42, z * 0.33, x, z * 0.43, x, z - r)
  else outline.lineTo(x, z - r)
  outline.quadraticCurveTo(x, z, x - r, z)
  outline.lineTo(-x + r, z)
  outline.quadraticCurveTo(-x, z, -x, z - r)
  if (inset)
    outline
      .bezierCurveTo(-x, z * 0.43, -x + 0.42, z * 0.33, -x + 0.42, 0)
      .bezierCurveTo(-x + 0.42, -z * 0.33, -x, -z * 0.43, -x, -z + r)
  else outline.lineTo(-x, -z + r)
  outline.quadraticCurveTo(-x, -z, -x + r, -z)
  outline.holes = holes
  const geo = new T.ExtrudeGeometry(outline, {
    depth: t,
    bevelEnabled: !!bevel,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 6,
  })
  geo.rotateX(-Math.PI / 2)
  const { position: p, normal: n, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const face = Math.abs(n.getY(i)) > 0.68
    uv.setXY(i, (face || Math.abs(n.getZ(i)) > 0.68 ? x : z) / 12, (face ? z : y) / 3)
  }
  return geo
}
function cutout(x: number, z: number, w: number, d: number) {
  const a = x - w / 2,
    b = -z - d / 2
  return new T.Path([
    new T.Vector2(a, b),
    new T.Vector2(a, b + d),
    new T.Vector2(a + w, b + d),
    new T.Vector2(a + w, b),
    new T.Vector2(a, b),
  ])
}
export function assembly(body: T.Group, b: Build, board: Board, grain: () => T.Texture) {
  const { shell, accent, alpha } = palette(b)
  const layers = {} as Record<Layer, T.Group>
  for (const name of Object.keys(stack) as Layer[]) {
    layers[name] = new T.Group()
    body.add(layers[name])
  }
  const { w, d, angle, port, radius } = dimensions(b)
  const black = '#22252b'
  function finish(color: string, metalness = 0, roughness = 0.52) {
    return new T.MeshStandardMaterial({ color, metalness, roughness })
  }
  const casing = finish(shell, b.case === 'aluminum' ? 0.47 : 0.08, b.case === 'acrylic' ? 0.18 : 0.43)
  if (b.case === 'aluminum') finishSurface(casing, pitch, 0.09)
  if (b.case === 'wood') {
    casing.map = grain()
    casing.map.wrapS = casing.map.wrapT = T.RepeatWrapping
    casing.color.set(b.shell || '#ffffff')
  }
  if (b.case === 'acrylic') {
    casing.opacity = 0.72
    casing.transparent = true
  }
  function place(group: T.Group, geometry: T.BufferGeometry, mat: T.Material, y: number, x = 0, z = 0) {
    if (mat === casing && b.case === 'wood' && !geometry.hasAttribute('uv')) {
      const { position: p, normal: n } = geometry.attributes,
        uv = []
      for (let i = 0; i < p.count; i++)
        uv.push(
          (Math.abs(n.getX(i)) > 0.65 ? p.getZ(i) : p.getX(i)) / 12,
          (Math.abs(n.getY(i)) > 0.65 ? p.getZ(i) : p.getY(i)) / 3,
        )
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    }
    const obj = new T.Mesh(geometry, mat)
    obj.position.set(x, y, z)
    obj.castShadow = obj.receiveShadow = true
    group.add(obj)
    return obj
  }
  function box(
    group: T.Group,
    width: number,
    h: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
    r = 0.025,
    metal = 0,
  ) {
    return place(
      group,
      new RoundedBoxGeometry(width, h, depth, 2, r),
      finish(color, metal, 0.36),
      y,
      x,
      z,
    )
  }
  // Stepped lower shell, narrow light pipe, machined upper lip and recessed seat.
  // Taper the lower casting. The back face and feet remain parallel to the desktop.
  const slope = Math.tan(angle)
  const cu = b.kit.endsWith('cu')
  const choice = selectedFinish(b.kit, b.finish)
  const modeled = loaded() && b.kit !== 'custom'
  if (modeled) {
    place(
      body,
      part('base_' + b.kit),
      cu ? finish(b.inlay, 0.78, 0.26) : b.kit === 'tofu40' ? finish(b.weight, 0.64, 0.28) : casing,
      0,
    )
    place(body, part('rim_' + b.kit), casing, 0)
  } else {
    const base = panel(w - 0.33, d - 0.32, 0.18, radius, [], 0.07)
    const pts = base.attributes.position
    for (let i = 0; i < pts.count; i++) {
      const y = pts.getY(i)
      pts.setY(i, y + T.MathUtils.clamp(1 - y / 0.18, 0, 1) * slope * (pts.getZ(i) - d / 2))
    }
    base.computeVertexNormals()
    place(
      body,
      base,
      cu ? finish(b.inlay, 0.78, 0.26) : b.kit === 'tofu40' ? finish(b.weight, 0.6) : casing,
      0.095,
    )
  }
  const back = new T.Group()
  back.matrixAutoUpdate = false
  back.matrix.set(1, 0, 0, 0, 0, 1, slope, (-d / 2) * slope, 0, 0, 1, 0, 0, 0, 0, 1)
  body.add(back)
  const lit = ['sk71', 'impact', 'aurora'].includes(b.kit)
  const pipe = finish(lit ? '#82cee8' : b.lighting === 'glow' ? b.light : black)
  if (lit) {
    pipe.emissive.set('#419bbe')
    pipe.emissiveIntensity = 0.7
  }
  if (b.lighting === 'glow') {
    pipe.emissive.set(b.light)
    pipe.emissiveIntensity = 1.25
  }
  place(
    body,
    panel(w - (lit ? 0.04 : 0.17), d - (lit ? 0.04 : 0.16), lit ? 0.09 : 0.05, radius),
    pipe,
    0.294,
  )
  if (!modeled) {
    const opening = () => [cutout(0, 0, board.width + 0.104, board.height + 0.104)]
    place(body, panel(w - 0.075, d - 0.075, 0.265, radius, opening(), 0.043), casing, 0.393)
    place(body, panel(w - 0.04, d - 0.04, 0.042, radius, opening(), 0.016), casing, 0.684)
  }
  // Knob editions occupy the final key position on the function row.
  if (b.kit === 'm1v5' || b.kit === 'm1w' || b.kit === 'zoom') {
    const native = b.layout === 'function'
    const x = native ? board.width / 2 - 0.5 : w / 2 - 0.22,
      z = native ? -board.height / 2 + 0.5 : -d / 2 + 0.24
    const r = native ? 0.398 : 0.19
    const dial = b.kit === 'm1v5' ? shell : b.kit === 'zoom' ? b.weight : '#747175'
    place(body, new T.CylinderGeometry(r + 0.04, r + 0.04, 0.12, 36), finish(black), 0.735, x, z)
    place(body, new T.CylinderGeometry(r, r, 0.54, 36), finish(dial, 0.64, 0.29), 1.07, x, z)
    for (let i = 0; i < 24; i++)
      box(
        body,
        0.018,
        0.22,
        0.019,
        x + r * Math.sin((i * Math.PI) / 12),
        1.14,
        z + r * Math.cos((i * Math.PI) / 12),
        dial,
        0.006,
        0.65,
      )
    box(body, 0.026, 0.014, 0.13, x, 1.342, z - r * 0.62, black)
  }
  if (b.kit === 'm1w') {
    for (const side of [-1, 1])
      box(body, 0.038, 0.119, d * 0.59, (side * w) / 2, 0.52, 0, b.inlay, 0.015, 0.6)
  }
  // Mill the upper frame around the actual matrix, including arrow and F-row blockers.
  if (b.kit !== 'custom') {
    const rects = board.keys.map(({ x, y, w, h }) => ({ x, y, w, h }))
    if (b.kit === 'm1v5' || b.kit === 'm1w' || b.kit === 'zoom')
      rects.push({ x: board.width - 1, y: 0, w: 1, h: 1 })
    const ys = [...new Set(rects.flatMap((k) => [k.y, k.y + k.h]))].sort((a, c) => a - c)
    for (let i = 1; i < ys.length; i++) {
      const a = ys[i - 1],
        end = ys[i]
      let cursor = 0
      const spans = rects.filter((k) => k.y < end && k.y + k.h > a).sort((a, c) => a.x - c.x)
      for (const k of [...spans, { x: board.width, w: 0 }]) {
        if (k.x - cursor > 0.09)
          box(
            layers.plate,
            k.x - cursor - 0.016,
            0.14,
            end - a - 0.009,
            (cursor + k.x - board.width) / 2,
            0.661,
            (end + a - board.height) / 2,
            shell,
            0.018,
            0.47,
          )
        cursor = k.x + k.w
      }
    }
  }
  const weight = (width: number, depth: number, z = 0, tint = b.weight, y = -0.014) =>
    place(back, panel(width, depth, 0.032, 0.12, [], 0.011), finish(tint, 0.72, 0.25), y, 0, z)
  const disc = (r: number, x: number, z: number, col: string, y = -0.04) =>
    place(back, new T.CylinderGeometry(r, r, 0.037, 64), finish(col, 0.58, 0.27), y, x, z)
  const line = (pts: number[][], col: string, r = 0.023, y = -0.047) =>
    place(
      back,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))),
        48,
        r,
        6,
        false,
      ),
      finish(col, 0.44),
      y,
    )
  function stamp(text: string, width: number, depth: number, y: number, z: number, color: string) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = Math.round((512 * depth) / width)
    const ctx = canvas.getContext('2d')!
    ctx.font = '700 ' + Math.round(canvas.height * 0.76) + 'px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.fillText(text, 256, canvas.height / 2, 490)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const tag = place(
      back,
      new T.PlaneGeometry(width, depth),
      new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false }),
      y,
      0,
      z,
    )
    tag.rotation.x = Math.PI / 2
    tag.rotateZ(Math.PI)
  }
  const kit = b.kit
  const right = board.width / 2 - 0.5,
    top = -board.height / 2 + 0.5
  if (kit === 'neo75cu') {
    weight(w - 0.57, d * 0.44, -d * 0.235)
    disc(0.92, 0, 0, b.weight, -0.048)
    disc(0.76, 0, 0, b.inlay, -0.076)
    disc(0.069, 0, 0, black, -0.102)
    box(body, 0.94, 0.14, 0.94, right, 0.82, top, b.inlay, 0.1, 0.76)
    for (const [r, tint, y] of [
      [0.36, black, 0.92],
      [0.31, b.inlay, 0.95],
      [0.07, black, 1],
    ] as const)
      place(body, new T.CylinderGeometry(r, r, 0.055, 48), finish(tint, 0.78), y, right, top)
    box(body, 0.51, 0.025, 0.055, right, 0.99, top, '#f3d587').rotation.y = -0.82
  } else if (kit === 'neo60core') {
    weight(w - 1, d - 0.95)
    place(back, new T.TorusGeometry(0.62, 0.024, 8, 54), finish('#936e3d'), -0.046).rotation.x =
      Math.PI / 2
    box(back, 0.05, 0.02, 1.5, 0, -0.06, 0, shell)
  } else if (kit === 'sk71') {
    weight(w - 0.75, d * 0.43, -d * 0.215)
    box(body, 1.98, 0.13, 0.94, right - 0.5, 0.81, top, black, 0.1)
    for (let i = 0; i < 11; i++)
      box(
        body,
        0.1,
        0.016,
        0.12 + 0.16 * Math.cos(i * 0.63) ** 2,
        right - 1.25 + i * 0.15,
        0.884,
        top,
        '#cbf3ff',
      )
    for (let i = 0; i < 3; i++)
      box(body, 0.085, 0.04, 0.32, right + 0.18 * (i - 1), 0.8, top + 4.25, '#83858c').rotation.y = -0.6
  } else if (kit === 'al75') {
    box(body, 0.95, 0.19, 0.95, right, 0.83, top + 4.25, b.inlay, 0.09, 0.71)
    box(body, 0.77, 0.03, 0.09, right, 0.937, top + 4.25, '#fff0be').rotation.y = 0.55
    box(body, 0.068, 0.09, 0.71, 4.75, 0.805, top + 5.25, '#8affda')
  } else if (kit === 'zen65') {
    const plate = weight(w - 0.86, d * 0.64, -0.08)
    const p = plate.geometry.attributes.position
    for (let i = 0; i < p.count; i++)
      if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) - 0.075 * Math.abs(p.getX(i)))
    plate.geometry.computeVertexNormals()
    box(back, 2.5, 0.06, 1.31, 0, -0.043, 0, shell, 0.12)
    box(back, 2.25, 0.064, 1.06, 0, -0.092, 0, shell === '#f4eedd' ? '#cc2e29' : black, 0.09)
    stamp('W O B   L A B', 1.95, 0.48, -0.13, 0, '#fff8ed')
    box(body, 0.88, 0.16, 0.88, right, 0.81, top + 3, b.inlay, 0.07, 0.65)
    box(body, 0.57, 0.024, 0.068, right, 0.899, top + 3, black).rotation.y = -0.73
  } else if (kit === 'aurora') {
    weight(w - 1.66, d * 0.34, -d * 0.208)
    box(back, 2.45, 0.06, 0.59, 0, -0.044, 1, '#c92d37', 0.085)
    stamp('A U R O R A', 2, 0.38, -0.08, 1, '#fff7ed')
    place(body, new T.CylinderGeometry(0.18, 0.18, 0.065, 32), finish('#9ee5ed'), 0.816, right, -0.22)
  } else if (kit === 'impact' || kit === 'd0110') {
    box(back, 2.95, 0.046, 1.13, 0, -0.04, 0, kit === 'impact' ? black : '#e8e8dc', 0.07)
    for (let i = 0; i < 24; i++)
      box(
        back,
        0.02 + 0.017 * (i % 3),
        0.016,
        0.35,
        i * 0.07 - 0.81,
        -0.073,
        0,
        kit === 'impact' ? '#92959d' : black,
      )
    for (const sign of [-1, 1]) {
      const x = sign * (w / 2 - 1.93)
      box(back, 1.56, 0.05, 1.28, x, -0.04, -d / 2 + 1.12, black, 0.09)
      box(back, 1.38, 0.051, 1.1, x, -0.079, -d / 2 + 1.12, shell, 0.09)
    }
    if (kit === 'impact') box(body, 1.06, 0.088, 0.125, right - 0.07, 0.79, -0.21, '#a0edfb')
    else
      box(
        body,
        0.62,
        0.09,
        0.62,
        0.5 - board.width / 2,
        0.8,
        board.height / 2 - 0.5,
        b.inlay,
        0.08,
        0.66,
      )
  } else if (kit === 'v1tray') {
    for (const sign of [-1, 1]) {
      box(body, 0.026, 0.17, 1.47, (sign * w) / 2, 0.51, -d / 2 + 1.14, black, 0.015)
      box(back, 0.07, 0.03, 1.02, sign * 0.22, -0.012, 0, '#72737a').rotation.y = sign * 0.43
    }
  } else if (kit === 'rainy') {
    const plate = weight(w - 1.62, d * 0.43, -d * 0.126)
    if (choice?.glass === 'mirror') {
      plate.material.dispose()
      plate.material = finish(b.weight, 0.91, 0.12)
    } else {
      plate.material.dispose()
      const p = plate.geometry.attributes.position
      const hues: number[] = []
      for (let i = 0; i < p.count; i++) {
        const shade = T.MathUtils.clamp(0.5 + p.getX(i) / w + p.getZ(i) * 0.074, 0, 1)
        const c = new T.Color('#55b7d9').lerp(new T.Color('#889bea'), shade)
        c.lerp(new T.Color('#dd91d9'), Math.pow(shade, 3))
        hues.push(c.r, c.g, c.b)
      }
      plate.geometry.setAttribute('color', new T.Float32BufferAttribute(hues, 3))
      plate.material = new T.MeshPhysicalMaterial({
        vertexColors: true,
        metalness: 0.63,
        roughness: 0.2,
        iridescence: 1,
        iridescenceIOR: 1.65,
        iridescenceThicknessRange: [260, 600],
      })
    }
    const cloud = new T.Shape()
    cloud.moveTo(-0.81, 0.25)
    cloud.bezierCurveTo(-1.42, 0.25, -1.4, -0.51, -0.83, -0.47)
    cloud.bezierCurveTo(-0.73, -1.03, 0.17, -1.07, 0.27, -0.62)
    cloud.bezierCurveTo(0.72, -0.85, 1, -0.45, 0.91, -0.23)
    cloud.bezierCurveTo(1.36, -0.11, 1.13, 0.25, 0.86, 0.25)
    cloud.closePath()
    const relief = new T.ExtrudeGeometry(cloud, {
      depth: 0.038,
      bevelSize: 0.025,
      bevelThickness: 0.012,
      bevelSegments: 3,
    })
    relief.rotateX(Math.PI / 2)
    place(back, relief, finish('#343538', 0.6, 0.32), -0.035, w * 0.278, d * 0.132)
    for (const a of [-0.43, 0, 0.43])
      line(
        [
          [w * 0.278 + a, d * 0.132 + 0.38],
          [w * 0.278 + a + 0.08, d * 0.132 + 0.54],
          [w * 0.278 + a + 0.16, d * 0.132 + 0.69],
        ],
        '#17181b',
        0.048,
        -0.016,
      )
  } else if (cu) {
    const tkl = kit === 'neo80cu'
    const z = tkl ? -0.43 : 0
    const depth = d - (tkl ? 1.64 : 0.82)
    const mirror = place(
      back,
      panel(w - 1.06, depth, 0.047, tkl ? 0.68 : 0.23, [], 0.01, !tkl),
      finish(b.weight, 0.83, 0.16),
      -0.018,
      0,
      z,
    )
    // Broader radii and the curved leading edge of the TKL weight.
    const p = mirror.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        u = x / (w / 2),
        v = p.getZ(i)
      if (tkl && v > 0) p.setZ(i, v - 0.28 * u * u)
    }
    mirror.geometry.computeVertexNormals()
    disc(0.93, 0, z, '#151924', -0.054)
    for (const r of [0.9, 0.8, 0.57])
      place(
        back,
        new T.TorusGeometry(r, 0.026, 8, 80),
        finish('#94949c', 0.84, 0.23),
        -0.083,
        0,
        z,
      ).rotation.x = Math.PI / 2
    box(back, 1.04, 0.063, 0.51, 0, -0.104, z, b.inlay, 0.13, 0.77).rotation.y = -0.71
    disc(0.19, 0, z, shell, -0.142)
    for (const sign of [-1, 1]) {
      const pointer = place(
        back,
        new T.ConeGeometry(0.104, 0.62, 4),
        finish(b.inlay, 0.83, 0.17),
        -0.104,
        sign * 0.73,
        z + sign * 0.73,
      )
      pointer.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(sign, 0, sign).normalize(),
      )
    }
    for (const a of [0.38, 2.47, 4.56])
      disc(0.064, 0.675 * Math.cos(a), z + 0.675 * Math.sin(a), shell, -0.089)
    if (tkl) {
      // Recessed compass above the right arrow.
      const x = 17.85 - board.width / 2,
        y = board.height / 2 - 1.5
      for (const [r, h, color] of [
        [0.354, 0.74, black],
        [0.309, 0.76, '#a2a7b2'],
        [0.266, 0.78, '#252633'],
        [0.144, 0.81, b.inlay],
      ] as const)
        place(layers.plate, new T.CylinderGeometry(r, r, 0.043, 48), finish(color, 0.61, 0.24), h, x, y)
      box(layers.plate, 0.56, 0.034, 0.07, x, 0.83, y, b.inlay, 0.016, 0.65).rotation.y = 0.74
    }
  } else if (kit === 'neo65' || kit === 'neo80') {
    const z = kit === 'neo65' ? -d * 0.144 : 0
    weight(w - (kit === 'neo65' ? 0.92 : 1.5), d * (kit === 'neo65' ? 0.51 : 0.36), z)
    disc(0.59, 0, z, shell)
    disc(0.48, 0, z, b.weight, -0.06)
    box(back, 0.104, 0.03, 1.28, 0, -0.084, z, shell).rotation.y = -0.68
  } else if (kit === 'nut') {
    const z = -d * 0.178
    place(
      back,
      panel(w - 2.27, d * 0.41, 0.035, 0.13, [], 0.01),
      finish(b.weight, 0.74, 0.27),
      -0.017,
      -0.78,
      z,
    )
    // A pair of acorns sit between the metal insert and the receiver door.
    for (const sign of [-1, 1]) {
      const x = sign * 0.32
      const nut = disc(0.355, x, z + sign * 0.105, b.inlay, -0.052)
      nut.scale.z = 1.15
      const cap = box(
        back,
        0.85,
        0.043,
        0.174,
        x + 0.1 * sign,
        -0.082,
        z - 0.22 + sign * 0.105,
        b.inlay,
        0.08,
        0.55,
      )
      cap.rotation.y = -sign * 0.38
      box(
        back,
        0.078,
        0.045,
        0.19,
        x + 0.18 * sign,
        -0.078,
        z - 0.37 + sign * 0.105,
        b.inlay,
        0.036,
      ).rotation.y = -sign * 0.4
    }
    const door = w / 2 - 1.13
    box(back, 1.44, 0.063, d * 0.41, door, -0.038, z, black, 0.086)
    box(back, 1.35, 0.062, 1.63, door, -0.063, z - 0.34, b.weight, 0.078, 0.71)
    box(back, 1.35, 0.062, 0.61, door, -0.063, z + 0.84, '#bf292e', 0.07)
    // The segmented diffuser faces forward, along the lower front edge.
    box(body, w - 0.88, 0.184, 0.044, 0, 0.165, d / 2 - 0.046, black, 0.022)
    for (let i = 0; i < 32; i++) {
      const tint = new T.Color().setHSL((i / 16 + 0.1) % 1, 0.78, 0.6)
      const piece = box(
        body,
        (w - 0.98) / 32,
        0.082,
        0.036,
        ((i - 15.5) * (w - 0.98)) / 32,
        0.166,
        d / 2 - 0.02,
        '#' + tint.getHexString(),
        0.012,
      )
      if (piece.material instanceof T.MeshStandardMaterial)
        piece.material.emissive.copy(tint).multiplyScalar(0.48)
    }
  } else if (kit === 'tofu40') {
    weight(w - 1.2, d - 0.98, 0, '#c98562')
    for (const side of [-1, 1])
      for (let i = -5; i <= 5; i++) {
        const x = i * 0.95
        line(
          [
            [0, 0],
            [x * 0.3 - side * 0.34, side * 0.74],
            [x, side * 1.83],
          ],
          b.inlay,
          0.019,
        )
      }
    disc(0.49, 0, 0, b.weight, -0.064)
    disc(0.29, 0, 0, b.inlay, -0.08)
  } else if (kit === 'zoom') {
    const glass = weight(w - 0.72, d - 0.68, 0, shell)
    glass.material.dispose()
    glass.material = finish(shell, 0.84, 0.13)
    weight(w * 0.74, d * 0.39, 0, b.weight, -0.049)
    disc(0.79, 0, 0, '#b28c53', -0.073)
    disc(0.73, 0, 0, b.weight, -0.087)
    line(
      [
        [-0.42, -0.34],
        [0.41, -0.34],
        [-0.41, 0.34],
        [0.42, 0.34],
      ],
      '#ac884b',
      0.036,
      -0.119,
    )
  } else if (kit === 'wave') {
    const z = -d * 0.185
    weight(w - 0.96, d * 0.32, z)
    box(back, 3.12, 0.052, 1.58, 0, -0.05, z, '#474957', 0.09, 0.75)
    box(back, 2.99, 0.05, 1.45, 0, -0.084, z, shell, 0.076, 0.47)
    // Engraved WAVE word in the center plaque.
    const glyphs = [
      [
        [0, 0],
        [0.12, 0.5],
        [0.28, 0.21],
        [0.44, 0.5],
        [0.56, 0],
      ],
      [
        [0, 0.5],
        [0.28, 0],
        [0.56, 0.5],
      ],
      [
        [0, 0],
        [0.28, 0.5],
        [0.56, 0],
      ],
      [
        [0.54, 0],
        [0, 0],
        [0, 0.5],
        [0.54, 0.5],
      ],
    ]
    function stroke(x: number, a: number[], c: number[]) {
      const dx = c[0] - a[0],
        dz = c[1] - a[1]
      box(
        back,
        Math.hypot(dx, dz) + 0.04,
        0.019,
        0.068,
        x - (a[0] + c[0]) / 2,
        -0.12,
        z + (a[1] + c[1]) / 2 - 0.25,
        b.weight,
        0.009,
        0.76,
      ).rotation.y = Math.atan2(dz, dx)
    }
    glyphs.forEach((points, i) =>
      points.slice(1).forEach((p, j) => stroke(1.24 - i * 0.64, points[j], p)),
    )
    stroke(-0.68, [0, 0.24], [0.44, 0.24])
    stroke(0.6, [0.14, 0.29], [0.42, 0.29])
  } else if (kit === 'custom') {
    weight(w * 0.68, d * 0.52)
    for (let i = -1; i <= 1; i++)
      box(
        back,
        0.38,
        0.056,
        1.28,
        i * 0.54,
        -0.047,
        0,
        i === -1 ? b.inlay : b.stripe,
        0.022,
        0.2,
      ).rotation.y = -0.39
  }
  if (['v1tray', 'sk71'].includes(kit)) {
    for (const sign of [-1, 1])
      box(back, w - 1.45, 0.168, 0.23, 0, -0.045, sign * (d / 2 - 0.52), black, 0.085)
  } else
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (w / 2 - 0.86),
          z = sz * (d / 2 - 0.42)
        box(
          back,
          cu
            ? kit === 'neo80cu'
              ? 0.31
              : 0.56
            : kit === 'tofu40'
              ? w * 0.36
              : kit === 'aurora' || kit === 'zen65' || kit === 'neo60core'
                ? 0.29
                : kit === 'wd75' || kit === 'al75' || kit === 'm1v5'
                  ? 1.63
                  : kit === 'neo65'
                    ? 0.28
                    : 0.93,
          0.168,
          0.274,
          kit === 'tofu40'
            ? sx * w * 0.25
            : ['wd75', 'm1v5', 'al75'].includes(kit)
              ? sx * (w / 2 - 1.4)
              : x,
          -0.034,
          z,
          black,
          0.085,
        )
        if (
          !cu &&
          ![
            'neo65',
            'neo80',
            'rainy',
            'nut',
            'tofu40',
            'wd75',
            'm1v5',
            'zen65',
            'neo60core',
            'aurora',
          ].includes(kit)
        ) {
          place(
            back,
            new T.CylinderGeometry(0.092, 0.092, 0.04, 20),
            finish('#87868a', 0.65),
            0.008,
            sx * (w / 2 - 0.48),
            z * 0.76,
          )
          place(
            back,
            new T.CylinderGeometry(0.047, 0.047, 0.052, 6),
            finish(black),
            0.001,
            sx * (w / 2 - 0.48),
            z * 0.76,
          )
        }
      }
  // Port bezel, metal socket, recessed insulator, contact tongue.
  const lowPort = cu || ['nut', 'zen65', 'neo60core', 'sk71', 'aurora'].includes(kit)
  if (['al75', 'impact', 'wd75'].includes(kit))
    for (const sign of [-1, 1]) {
      box(body, 0.58, 0.25, 0.055, port + sign * 0.98, 0.505, -d / 2, black, 0.026)
      box(body, 0.28, 0.16, 0.085, port + sign * 1.05, 0.505, -d / 2 - 0.029, '#68686b', 0.027)
    }
  const edge = -d / 2 + (lowPort ? 0.083 : 0)
  if (modeled) {
    const y = (lowPort ? 0.2 : 9.65) / pitch
    box(body, 0.645, 0.257, 0.025, port, y, edge + 0.125, '#171819', 0.012)
    place(body, part('usb_shell'), finish('#dad9d6', 0.85, 0.21), y, port, edge + 0.08)
    box(body, 0.36, 0.033, 0.095, port, y, edge + 0.074, '#383634', 0.015)
    for (let i = -5; i <= 5; i++)
      box(body, 0.012, 0.006, 0.084, port + i * 0.027, y + 0.017, edge + 0.078, '#dbac61', 0.002, 0.72)
  } else {
    box(body, 0.72, 0.322, 0.054, port, lowPort ? 0.01 : 0.498, edge, black, 0.025)
    box(body, 0.53, 0.21, 0.063, port, lowPort ? 0.01 : 0.498, edge, '#c1c1be', 0.031, 0.78)
    box(body, 0.461, 0.159, 0.068, port, lowPort ? 0.01 : 0.498, edge, '#121216', 0.033)
    box(body, 0.332, 0.037, 0.074, port, lowPort ? 0.01 : 0.498, edge, '#727176', 0.014)
  }
  const holes: T.Path[] = []
  type Point = [number, number, number]
  const wireColor = { steel: '#b4bac0', gold: '#e5b360', black: '#2e3036' }[b.wire]
  const sockets: Point[] = [],
    posts: Point[] = [],
    pads: Point[] = [],
    wires: Point[] = [],
    vertical: Point[] = []
  const contacts: Point[] = []
  for (const key of board.keys) {
    const x = key.x + key.w / 2 - board.width / 2,
      z = key.y + key.h / 2 - board.height / 2
    holes.push(cutout(x, z, 0.735, 0.735))
    sockets.push([x, 0.638, z])
    contacts.push([x - 0.17, 0.443, z + 0.14], [x + 0.17, 0.443, z - 0.14])
    if (key.w >= 2 || key.h >= 2) {
      const span = key.w > 3 ? key.w / 2 - 0.5 : 0.625,
        vert = key.h > 1
      for (const sign of [-1, 1]) {
        const px = vert ? x : x + sign * span,
          pz = vert ? z + sign * span : z
        posts.push([px, 0.65, pz])
        holes.push(cutout(px, pz, vert ? 0.63 : 0.32, vert ? 0.32 : 0.63))
      }
      if (vert) vertical.push([x + 0.19, 0.681, z])
      else if (key.w > 3) box(layers.switches, span * 2, 0.043, 0.043, x, 0.681, z + 0.19, wireColor)
      else wires.push([x, 0.681, z + 0.19])
    }
  }
  function instances(
    group: T.Group,
    geometry: T.BufferGeometry,
    points: Point[],
    color: string,
    offset = 0,
    metal = 0,
  ) {
    if (!points.length) return
    const batch = new T.InstancedMesh(geometry, finish(color, metal), points.length)
    const m = new T.Matrix4()
    points.forEach(([x, y, z], i) => batch.setMatrixAt(i, m.makeTranslation(x, y + offset, z)))
    batch.castShadow = batch.receiveShadow = true
    group.add(batch)
  }
  const cutW = board.width + 0.08,
    cutD = board.height + 0.08
  const finishColor = {
    black: '#2d3033',
    white: '#eee9db',
    red: '#ac3d47',
    purple: '#875198',
    blue: '#28579b',
    auto: b.switch === 'topre' ? '#553465' : b.switch === 'lekker' ? '#254579' : '#13574d',
  }[b.pcbFinish]
  const gauge = { thin: 0.058, standard: 0.074, thick: 0.092 }[b.pcbGauge]
  if (b.lining !== 'none')
    place(
      body,
      panel(cutW, cutD, 0.043, 0.084, [], 0),
      finish({ felt: '#85848a', silicone: '#c3c4cb', sorbo: '#241f2d', cork: '#be9062' }[b.lining]),
      0.34,
    )
  if (b.tape !== 'none')
    place(
      layers.pcb,
      panel(cutW, cutD, { single: 0.016, double: 0.031, triple: 0.047 }[b.tape], 0.07, [], 0),
      finish('#dfc485'),
      0.305,
    )
  if (b.film !== 'none')
    place(
      layers.foam,
      panel(cutW, cutD, 0.027, 0.07, holes, 0),
      finish({ pe: '#fbefdc', poron: '#605a62', ixpe: '#c4dbe3' }[b.film]),
      0.547,
    )
  place(layers.pcb, panel(cutW, cutD, gauge, 0.1, [], 0.005), finish(finishColor), 0.352)
  instances(layers.pcb, new T.CylinderGeometry(0.079, 0.079, 0.022, 14), contacts, '#eeb361', 0, 0.5)
  instances(layers.pcb, new T.CylinderGeometry(0.038, 0.038, 0.032, 12), contacts, black)
  if (b.mount === 'ring')
    place(
      layers.pcb,
      panel(cutW, cutD, 0.075, 0.105, [cutout(0, 0, cutW - 0.24, cutD - 0.24)], 0),
      finish('#ae5e47'),
      0.43,
    )
  else {
    for (const sign of [-1, 1])
      for (const x of [-0.38, 0, 0.38]) pads.push([x * w, 0.486, sign * (d / 2 - 0.34)])
    instances(
      layers.pcb,
      b.mount === 'tray'
        ? new T.CylinderGeometry(0.094, 0.094, 0.12, 16)
        : new RoundedBoxGeometry(1.3, 0.125, 0.14, 2, 0.03),
      pads,
      { tray: '#bc995e', gasket: '#55545d', top: '#aeafb9', leaf: '#c89362', sandwich: '#8e6452' }[
        b.mount
      ],
    )
  }
  if (b.foam !== 'none')
    place(layers.foam, panel(cutW, cutD, 0.08, 0.09, holes, 0), finish('#343336'), 0.46)
  if (b.foam === 'full') place(body, panel(cutW, cutD, 0.043, 0.08, [], 0), finish('#454446'), 0.347)
  const plate = {
    alu: '#686c72',
    fr4: '#333538',
    pc: '#bcd4da',
    brass: '#dba253',
    carbon: '#242632',
    steel: '#a0acb5',
    pom: '#ddd9c9',
    pp: '#bcc9c3',
    copper: '#c57545',
  }[b.plate]
  const perforated = place(
    layers.plate,
    panel(cutW, cutD, 0.082, 0.095, holes, 0),
    finish(plate, ['brass', 'alu', 'steel', 'copper'].includes(b.plate) ? 0.53 : 0.06),
    0.545,
  )
  // From above, the caps cover every aperture. Avoid rasterizing near-edge-on
  // hole walls through the printed surface at subpixel widths.
  const covered = place(layers.plate, panel(cutW, cutD, 0.082, 0.095, [], 0), perforated.material, 0.545)
  function coveredPlate(active: boolean) {
    covered.visible = active
    perforated.visible = !active
    layers.pcb.visible = layers.foam.visible = layers.switches.visible = !active
  }
  const group = layers.switches
  const stem = switches[b.switch][2]
  const housing = study(b.switch)?.housing
  const ec = b.switch === 'topre'
  instances(
    group,
    ec
      ? new T.CylinderGeometry(0.22, 0.36, 0.28, 18)
      : new RoundedBoxGeometry(0.688, 0.284, 0.688, 1, 0.055),
    sockets,
    housing?.[0] ?? (b.switch === 'yellow' ? '#e9ded1' : '#34343c'),
    -0.022,
  )
  instances(
    group,
    new RoundedBoxGeometry(0.57, 0.12, 0.57, 1, 0.043),
    sockets,
    housing?.[1] ?? (ec ? '#67606d' : '#999a9c'),
    0.113,
  )
  instances(
    group,
    ec ? new T.CylinderGeometry(0.137, 0.137, 0.155, 16) : new T.BoxGeometry(0.244, 0.16, 0.078),
    sockets,
    stem,
    0.227,
  )
  if (!ec) instances(group, new T.BoxGeometry(0.078, 0.16, 0.244), sockets, stem, 0.227)
  instances(
    group,
    new RoundedBoxGeometry(0.3, 0.33, 0.49, 1, 0.03),
    posts,
    {
      stock: black,
      tuned: '#cebba8',
      durock: '#ad97d3',
      tx: '#e5e4da',
      cherry: '#59595e',
      owl: '#8dabbf',
    }[b.stabilizer],
  )
  instances(group, new T.BoxGeometry(0.18, 0.14, 0.18), posts, '#eee6d0', 0.209)
  instances(group, new T.BoxGeometry(1.25, 0.044, 0.044), wires, wireColor, 0, 0.5)
  instances(group, new T.BoxGeometry(0.044, 0.044, 1.25), vertical, wireColor, 0, 0.5)
  if (b.kit === 'custom' && (b.layout === 'arrow' || b.layout === 'function')) {
    const z = board.height / 2 - 0.5
    box(layers.plate, 0.864, 0.1, 0.856, 4.5, 0.67, z, shell, 0.045, 0.42)
    for (let i = -1; i <= 1; i++)
      box(
        layers.plate,
        0.079,
        0.021,
        0.32,
        4.5 + i * 0.15,
        0.724,
        z,
        i === -1 ? accent : alpha,
      ).rotation.y = -0.36
  }
  return Object.assign(layers, { coveredPlate })
}
