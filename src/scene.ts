import { study } from './expansion.ts'
import { finishSurface } from './surface.ts'
import { loaded, moldedCap, part, pitch } from './library.ts'
import { switchModel } from './switchModel.ts'
import { workspace } from './workspace.ts'
import { printing } from './print.ts'
import { drawCollection } from './collection.ts'
import { drawTimeline } from './timeline.ts'
import { acaHeights, profileHeights } from './products.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { assembly, stack, type Layer } from './assembly.ts'
import { dimensions, palette, type Build, type Key } from './model.ts'

// The cap surface is lofted between rounded rings. The inner rings form a shallow dish.
function capGeometry(w: number, h: number, space: boolean, profile: Build['profile'], row: number) {
  const vertices: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const spherical = !['cherry', 'oem', 'aca'].includes(profile)
  const sculpt = ['dsa', 'xda', 'mog', 'mao'].includes(profile) ? 0 : row - 2
  const height =
    profile === 'aca' ? acaHeights[row] / pitch : profileHeights[profile] + Math.abs(sculpt) * 0.028
  const steps = 8,
    count = 4 * steps
  const rings = [
    [0, 0, 0.085],
    [0.004, 0.05, 0.09],
    [0.084, 0.31, 0.105],
    [0.098, 0.353, 0.111],
    [0.111, 0.375, 0.104],
    [0.132, 0.383, 0.085],
    [0.15, 0.38, 0.074],
    [0.215, 0.372, 0.06],
    [0.28, 0.365, 0.04],
    [0.355, 0.362, 0.024],
  ]
  const geo = new T.BufferGeometry()
  for (const [i, [inset, y, radius]] of rings.entries()) {
    for (let j = 0; j < count; j++) {
      const corner = Math.floor(j / steps)
      const angle = ((corner + (j % steps) / (steps - 1)) * Math.PI) / 2
      const x =
        (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - inset - radius) + radius * Math.cos(angle)
      const z = (corner < 2 ? 1 : -1) * (h / 2 - inset - radius) + radius * Math.sin(angle)
      const nx = x / (w / 2 - 0.13),
        nz = z / (h / 2 - 0.13)
      const dish = space
        ? -0.035 * nz * nz
        : spherical
          ? 0.059 * (nx * nx + nz * nz - 1)
          : 0.046 * (nx * nx - 1)
      const crown = i >= 5 ? height + dish : (y * height) / 0.383 + dish * (i / 5) ** 4
      vertices.push(x, crown - sculpt * z * (profile === 'sa' ? 0.079 : 0.052) * (y / 0.38), z)
      uv.push(x / w + 0.5, 0.5 - z / h)
      if (i > 0) {
        const a = (i - 1) * count + j,
          b = (i - 1) * count + ((j + 1) % count)
        faces.push(a, a + count, b, b, a + count, b + count)
      }
    }
  }
  const first = (rings.length - 1) * count
  for (let k = 1; k < count - 1; k++) faces.push(first, first + k + 1, first + k)
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.addGroup(0, 4 * count * 6, 0)
  geo.addGroup(4 * count * 6, faces.length - 4 * count * 6, 1)
  geo.computeVertexNormals()
  const colors = []
  for (let i = 0; i < rings.length; i++) {
    const shade = [0.38, 0.54, 0.84, 0.93, 0.98, 1, 0.98, 0.96, 0.945, 0.945][i]
    for (let j = 0; j < count; j++) colors.push(shade, shade, shade)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return geo
}
function texture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
const shiftMarks: Record<string, string> = {
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  '-': '_',
  '=': '+',
  '[': '{',
  ']': '}',
  '\\': '|',
  ';': ':',
  "'": '"',
  ',': '<',
  '.': '>',
  '/': '?',
  '`': '~',
}
function legend(key: Key, face: ReturnType<typeof printing>, mode: Build['legends'], resolution = 1) {
  const { color: base, label, ink, leaf } = face
  const w = 192 * key.w,
    h = 192 * key.h
  return texture(w * resolution, h * resolution, (g) => {
    g.scale(resolution, resolution)
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    if (mode === 'blank') return
    g.fillStyle = ink
    g.textBaseline = 'middle'

    const print = (text: string, x: number, y: number, size: number) => {
      g.font =
        '700 ' +
        size +
        'px ' +
        (mode === 'center' ? '"Space Grotesk Variable", ' : '') +
        'Arial, sans-serif'
      g.fillText(text, x, y, w - 66)
    }
    if (face.theme && drawCollection(g, key, face.theme, label, ink, w, h)) return
    if (face.timeline) return drawTimeline(g, key, label, w, h, shiftMarks[label])
    if (face.yeeti) {
      // Draw symbols at the scale of the cap instead of relying on platform arrow fonts.
      const arrow = (x: number, y: number, direction: number, tab = false) => {
        g.save()
        g.translate(x, y)
        g.scale(direction, 1)
        g.beginPath()
        g.moveTo(-19, 0)
        g.lineTo(2, -10)
        g.lineTo(2, -3)
        g.lineTo(20, -3)
        g.lineTo(20, 3)
        g.lineTo(2, 3)
        g.lineTo(2, 10)
        g.closePath()
        g.fill()
        if (tab) g.fillRect(-23, -12, 4, 24)
        g.restore()
      }
      switch (key.code) {
        case 'ShiftLeft':
        case 'ShiftRight':
          if (key.w >= 1.75) {
            g.strokeStyle = ink
            g.lineWidth = 3.5
            g.beginPath()
            g.moveTo(68, 46)
            for (const [x, y] of [
              [39, 79],
              [55, 79],
              [55, 104],
              [81, 104],
              [81, 79],
              [97, 79],
            ])
              g.lineTo(x, y)
            g.closePath()
            g.stroke()
            print('Shift', 111, 76, 32)
          } else print('Shift', 42, 76, 32)
          return
        case 'Tab':
          arrow(69, 55, 1, true)
          print('Tab', 44, 90, 31)
          arrow(68, 125, -1, true)
          return
        case 'Enter':
        case 'NumpadEnter': {
          const vertical = key.h > 1
          const x = vertical ? 77 : 79,
            y = vertical ? 167 : 81
          arrow(x, y, 1)
          g.fillRect(x + 18, y - 3, 33, 6)
          g.fillRect(x + 45, y - 28, 6, 31)
          print('Enter', vertical ? 48 : 145, vertical ? 210 : 78, 32)
          return
        }
        case 'Backspace':
          arrow(66, 74, 1)
          print('Backspace', 101, 74, 31)
          return
      }
      if (key.code.startsWith('Arrow')) {
        g.save()
        g.translate(w / 2, h / 2)
        g.rotate(
          (({ ArrowUp: 1, ArrowDown: -1, ArrowRight: 2, ArrowLeft: 0 }[key.code] ?? 0) * Math.PI) / 2,
        )
        g.scale(1.4, 1.4)
        arrow(0, 0, 1)
        g.restore()
        return
      }
      if (key.code === 'CapsLock') {
        print('Caps', 46, 74, 32)
        print('Lock', 142, 74, 32)
        return
      }
    }
    if (leaf) {
      g.translate(w / 2, h / 2)
      g.strokeStyle = ink
      g.lineWidth = 4
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(-108, 8)
      g.bezierCurveTo(-40, 11, 47, -10, 109, -6)
      g.stroke()
      for (let i = -3; i <= 3; i++)
        for (const side of [-1, 1]) {
          g.save()
          g.translate(i * 25, -i * 2)
          g.scale(1, side)
          g.beginPath()
          g.moveTo(0, 0)
          g.quadraticCurveTo(3, 21, 29, 31)
          g.quadraticCurveTo(26, 10, 0, 0)
          g.stroke()
          g.restore()
        }
    } else if (key.code.startsWith('Space')) return
    else if (key.code.startsWith('Arrow')) {
      g.textAlign = 'center'
      print(label, w / 2, h / 2, 76)
    } else if (shiftMarks[label] && !key.code.startsWith('Numpad')) {
      if (mode === 'center') g.textAlign = 'center'
      const left = mode === 'center' ? w / 2 : 48
      print(shiftMarks[label], left, 65, 38)
      print(label, left, 121, 39)
    } else if (mode === 'center' || ['⇧', '↹', '⇪', '↵', '⊞', '←'].includes(label)) {
      g.textAlign = 'center'
      print(label, w / 2, h / 2, label.length === 1 ? 66 : 35)
    } else {
      const size = label.length === 1 ? 56 : label.length < 4 ? 39 : 32
      print(label, 43, 72, size)
      if (key.code === 'Enter' || key.code === 'Backspace' || key.code === 'Tab') {
        g.textAlign = 'right'
        print(key.code === 'Enter' ? '↵' : key.code === 'Tab' ? '⇥' : '←', w - 46, 114, 45)
      }
    }
  })
}
function contact(w: number, h: number, glow: string) {
  return texture(1024, 512, (g) => {
    const scale = 1024 / (w + 5)
    g.scale(scale, 512 / (h + 5))
    // Draw only the blurred projection. A filled rectangle is visible under the rear feet at low angles.
    g.translate(-2048 / scale, 0)
    g.shadowOffsetX = 2048
    if (glow) {
      g.shadowColor = glow
      g.shadowBlur = 42
      g.fillStyle = glow
      g.beginPath()
      g.roundRect(2.72, 2.72, w - 0.44, h - 0.44, 0.38)
      g.fill()
    }
    for (const [blur, offset, alpha] of [
      [70, 0.48, 0.24],
      [24, 0.21, 0.36],
      [14, 0.075, 0.47],
    ]) {
      g.shadowColor = 'rgba(41,32,24,' + alpha + ')'
      g.shadowBlur = blur
      g.shadowOffsetY = offset * scale
      g.fillStyle = '#201810'
      g.beginPath()
      g.roundRect(2.72, 2.72, w - 0.44, h - 0.44, 0.37)
      g.fill()
    }
  })
}
function wood() {
  let seed = 317
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return texture(1024, 256, (g) => {
    g.fillStyle = '#985c37'
    g.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 1150; i++) {
      g.strokeStyle = i % 3 ? 'rgba(70,32,11,.15)' : 'rgba(250,192,128,.22)'
      g.lineWidth = 0.15 + rand() * 0.74
      g.beginPath()
      const y = rand() * 256
      for (let x = 0; x <= 1024; x += 4)
        g.lineTo(x, y + 5 * Math.sin(x / 90 + y / 21) + Math.sin(x / 17 + y * 0.14) + rand() * 0.7)
      g.stroke()
    }
  })
}
export function createScene(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  product = false,
) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  canvas.setAttribute('aria-label', 'Interactive keyboard. Type, tap a key or drag to rotate.')
  host.append(canvas)
  const world = new T.Scene()
  const body = new T.Group()
  const specimen = new T.Group()
  world.add(specimen)
  let inspect = false,
    capView = false,
    focusCode = 'KeyA'

  const sample = new T.Group()
  specimen.add(sample)
  world.add(body)
  const desk = product ? undefined : workspace()
  if (desk) world.add(desk.root)
  const defocus = new T.WebGLRenderTarget(64, 32, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  })
  const blurBuffer = defocus.clone()
  const camera2D = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const blur = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { frame: { value: defocus.texture }, stepUV: { value: new T.Vector2() } },
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D frame;uniform vec2 stepUV;varying vec2 vUv;
    void main(){
      vec4 col=texture2D(frame,vUv)*.227027;
      for(int i=0;i<2;i++){
        float signDir=i==0?1.:-1.;
        col+=texture2D(frame,vUv+signDir*stepUV*1.384615)*.316216;
        col+=texture2D(frame,vUv+signDir*stepUV*3.230769)*.070270;
      }
      gl_FragColor=col;
    }`,
    }),
  )
  const deskView = new T.PerspectiveCamera()
  let tilt = 0,
    floor = 0
  const vertical = new T.Vector3(0, 1, 0)

  const camera = new T.PerspectiveCamera(24, 1, 0.05, 150)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight(0xfff6ef, 1.47)
  sun.position.set(-6, 14, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.1, far: 40 })
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00028
  sun.shadow.radius = 3.5
  const rim = new T.DirectionalLight(0xe1ebff, 0.85)
  rim.position.set(4, 4, -9)
  world.add(new T.HemisphereLight(0xfffcfa, 0xded9d7, 0.94), sun, rim)
  const env = texture(256, 128, (g) => {
    const wash = g.createLinearGradient(0, 0, 0, 128)
    wash.addColorStop(0, '#e6edf4')
    wash.addColorStop(0.42, '#6e7583')
    wash.addColorStop(0.55, '#292b32')
    wash.addColorStop(1, '#c5ab91')
    g.fillStyle = wash
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#fefbfa'
    g.fillRect(0, 0, 256, 26)
    g.fillRect(25, 34, 50, 22)
    g.fillRect(150, 42, 62, 9)
    g.fillRect(91, 28, 7, 52)
    g.fillRect(219, 34, 12, 42)
    g.fillRect(125, 63, 9, 31)
  })
  env.mapping = T.EquirectangularReflectionMapping
  world.environment = env
  world.environmentIntensity = 0.53
  const keyMap = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial[]>>()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pressed = new Set<string>()
  let yaw = 0.12,
    elevation = 0.83,
    zoom = 1,
    width = 16,
    height = 5
  let exploded = false,
    underside = false
  let layers: ReturnType<typeof assembly> | undefined
  let shadow: T.Mesh
  let lastShadow = ''
  let panX = 0,
    panY = 0
  let frame = 0,
    previous = 0
  function paint() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function render(time: number) {
    frame = 0
    const delta = Math.min(0.055, (time - previous) / 1000)
    previous = time
    const pressDepth = (study(activeBuild?.switch)?.travel ?? 3.048) / 19.05
    for (const [code, mesh] of keyMap) {
      const active = pressed.has(code)
      const target = mesh.userData.rest - (active ? pressDepth : 0)
      const gap = target - mesh.position.y
      mesh.material[1].emissiveIntensity = active ? 0.45 : 0
      if (reduced.matches || Math.abs(gap) < 0.001) mesh.position.y = target
      else {
        mesh.position.y += gap * (1 - Math.exp(-delta * (active ? 110 : 46)))
        paint()
      }
    }
    if ((underside || inspect) && desk) {
      // Resolve the live workspace at low spatial frequency before drawing the sharp underside.
      body.visible = specimen.visible = false
      renderer.setRenderTarget(defocus)
      const updateShadow = renderer.shadowMap.needsUpdate
      renderer.render(world, inspect ? deskView : camera)
      blurBuffer.setSize(defocus.width, defocus.height)
      const u = blur.material.uniforms
      u.frame.value = defocus.texture
      u.stepUV.value.set(1 / defocus.width, 0)
      renderer.setRenderTarget(blurBuffer)
      renderer.render(blur, camera2D)
      u.frame.value = blurBuffer.texture
      u.stepUV.value.set(0, 1 / defocus.height)
      renderer.setRenderTarget(defocus)
      renderer.render(blur, camera2D)
      renderer.setRenderTarget(null)
      body.visible = !inspect
      specimen.visible = inspect
      desk.root.visible = false
      renderer.shadowMap.needsUpdate = updateShadow
      world.background = defocus.texture
      world.backgroundIntensity = 0.72
      renderer.render(world, camera)
      world.background = null
      desk.root.visible = true
    } else renderer.render(world, camera)
  }
  function fit() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h || !layers) return
    const density = Math.min(2, devicePixelRatio)
    if (renderer.getPixelRatio() !== density) renderer.setPixelRatio(density)
    camera.aspect = w / h
    // A short widescreen needs a lower sightline when looking down the length.
    const endOn = Math.abs(Math.sin(yaw)) ** 1.35 * T.MathUtils.smoothstep(camera.aspect, 1.3, 3.4)
    const angle = inspect ? 1.08 : Math.max(0.145, elevation * (1 - 0.46 * endOn))
    // Acrylic exposes the PCB and switches through the walls at every angle.
    const covered = activeBuild.case !== 'acrylic' && !exploded && !underside && angle > 0.72
    layers.coveredPlate(covered)
    const shadowState = [yaw, covered, exploded, underside, inspect, capView, focusCode].join('/')
    if (lastShadow !== shadowState) {
      renderer.shadowMap.needsUpdate = true
      lastShadow = shadowState
    }
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false)
    body.visible = !inspect
    specimen.visible = inspect
    for (const key of Object.keys(stack) as Layer[]) layers[key].position.y = exploded ? stack[key] : 0
    const middle = exploded ? 2.46 : 0.655
    body.rotation.set(underside ? 0 : tilt, 0, underside ? Math.PI : 0)
    body.position.y = underside ? middle * 2 : 0
    shadow.visible = !underside
    desk?.place(width, angle, yaw)
    if (underside || inspect)
      defocus.setSize(Math.max(12, Math.round(w / 7)), Math.max(12, Math.round(h / 7)))
    const sin = Math.sin(angle),
      cos = Math.cos(angle)
    // Fit perspective against actual corner depth. Avoid changing lens distortion with zoom.
    let distance = 0
    const tangent = Math.tan((camera.fov * Math.PI) / 360)
    const bounds = []
    for (const x of [-width / 2, width / 2])
      for (const z of [-height / 2, height / 2])
        for (const y of [floor + z * Math.tan(tilt), exploded ? 5 : 1.47]) {
          const p = new T.Vector3(x, y, z)
            .applyEuler(body.rotation)
            .add(body.position)
            .applyAxisAngle(vertical, yaw)
          const v = (p.y - middle) * cos - p.z * sin
          const depth = (p.y - middle) * sin + p.z * cos
          distance = Math.max(
            distance,
            depth +
              Math.max(
                Math.abs(p.x) / (camera.aspect * (product ? 0.93 : w < 650 ? 0.92 : 0.77)),
                Math.abs(v) / (product ? 0.94 : 0.79),
              ) /
                tangent,
          )
          bounds.push({ depth, v })
        }
    const projected = bounds.map(({ depth, v }) => v / (distance - depth))
    const offset = (Math.min(...projected) + Math.max(...projected)) / 2
    camera.position.set(
      -Math.sin(yaw) * distance * cos,
      middle + distance * sin,
      Math.cos(yaw) * distance * cos,
    )
    camera.lookAt(0, middle, 0)
    if (inspect) {
      deskView.copy(camera)
      deskView.zoom = 1
      deskView.updateProjectionMatrix()
      const dist =
        ((product ? (study(activeBuild.switch) ? 55 : 63) : h < 440 ? 94 : 83) /
          Math.min(camera.aspect, 1)) *
        (capView ? 1.12 : 1)
      camera.position.set(
        -Math.sin(yaw) * dist * Math.cos(elevation),
        dist * Math.sin(elevation),
        Math.cos(yaw) * dist * Math.cos(elevation),
      )
      camera.lookAt(0, 0, 0)
    }
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = panX
    camera.projectionMatrix.elements[9] =
      (inspect ? 0 : (offset * zoom) / tangent) +
      panY +
      (!product && host.closest('.editing') && h < 440 ? 0.115 : 0)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    paint()
  }
  function dispose(group = body) {
    const resources = new Set<{ dispose(): void }>()
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return
      resources.add(obj.geometry)
      if (obj instanceof T.InstancedMesh) resources.add(obj)
      for (const mat of [obj.material].flat()) {
        if (mat.map) resources.add(mat.map)
        resources.add(mat)
      }
    })
    resources.forEach((item) => item.dispose())
    group.clear()
    if (group === body) keyMap.clear()
  }
  function build(b: Build) {
    sample.clear()
    dispose()
    dispose(specimen)
    specimen.add(switchModel(b.switch), sample)
    lastShadow = ''
    const geometries = new Map<string, T.BufferGeometry>()
    activeBuild = b
    const { board, w, d, angle } = dimensions(b)
    tilt = angle
    floor = -0.118 - (d / 2) * Math.tan(tilt)
    if (desk) desk.root.position.y = floor * Math.cos(tilt) - 0.004
    width = w
    height = d
    const paint = palette(b)
    const { accent } = paint
    shadow = new T.Mesh(
      new T.PlaneGeometry(width + 5, height + 5),
      new T.MeshBasicMaterial({
        map: contact(width, height, b.lighting === 'glow' ? b.light : ''),
        transparent: true,
        depthWrite: false,
      }),
    )
    shadow.rotation.x = -Math.PI / 2 - tilt
    shadow.position.y = floor + 0.006
    body.add(shadow)
    layers = assembly(body, b, board, wood)
    for (const key of board.keys) {
      const row =
        b.profile === 'aca'
          ? Math.max(0, Math.min(5, Math.round(key.y - board.height + 6)))
          : b.theme === 'retro' && b.capMode === 'fixed' && b.profile === 'sa'
            ? 2
            : Math.max(0, Math.round(key.y - board.height + 5))
      const capHeight = b.profile === 'aca' ? acaHeights[row] / pitch : profileHeights[b.profile]
      const id = [key.w, key.h, row, Number(key.code.startsWith('Space'))].join('x')
      if (!geometries.has(id))
        geometries.set(
          id,
          loaded()
            ? moldedCap(key, b.profile, row)
            : capGeometry(key.w - 0.057, key.h - 0.057, key.code.startsWith('Space'), b.profile, row),
        )
      const face = printing(b, key, paint)
      const { color } = face
      const side = new T.MeshStandardMaterial({
        color: new T.Color(b.profile === 'gk7' ? '#4b5865' : color).multiplyScalar(0.98),
        transparent: b.profile === 'gk7',
        opacity: b.profile === 'gk7' ? 0.64 : 1,
        // Avoid near-edge-on inner skirts winning individual MSAA samples over
        // the crown. Slope-scaled depth bias leaves the printed face untouched.
        polygonOffset: loaded(),
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        roughness: b.material === 'pbt' ? 0.78 : 0.52,
        vertexColors: true,
      })
      const top = new T.MeshStandardMaterial({
        map: legend(key, face, b.legends),
        roughness: b.material === 'pbt' ? 0.78 : 0.52,
        emissive: accent,
        emissiveIntensity: 0,
        vertexColors: true,
      })
      finishSurface(side, pitch, b.material === 'pbt' ? 0.14 : 0.085)
      finishSurface(top, pitch, b.material === 'pbt' ? 0.14 : 0.085)
      const cap = new T.Mesh(geometries.get(id)!, [side, top])
      const rest = 0.802
      cap.position.set(key.x + key.w / 2 - board.width / 2, rest, key.y + key.h / 2 - board.height / 2)
      cap.castShadow = cap.receiveShadow = true
      if (key.code === 'KeyF' || key.code === 'KeyJ') {
        const bar = new T.Mesh(
          new RoundedBoxGeometry(0.19, 0.024, 0.033, 2, 0.01),
          new T.MeshStandardMaterial({ color }),
        )
        bar.position.set(0, capHeight - (loaded() ? 0.038 : 0.031), 0.216)
        cap.add(bar)
      }
      cap.userData = { code: key.code, rest, key, capHeight }
      layers.caps.add(cap)
      keyMap.set(key.code, cap)
    }
    setSubject()
    fit()
  }
  let activeBuild: Build
  let closeup: T.MeshStandardMaterial | undefined
  function setSubject() {
    closeup?.map?.dispose()
    closeup?.dispose()
    closeup = undefined
    const sw = specimen.children[0]
    if (!sw) return
    sw.visible = !capView
    sample.visible = capView
    sample.clear()
    if (!capView) return
    const original = keyMap.get(focusCode) ?? keyMap.get('KeyA')!
    const key = original.userData.key as Key
    const focusWidth = Math.max(key.w, key.h)
    const scale = pitch / Math.max(1, focusWidth * 0.84)
    const cap = original.clone()
    const face = printing(activeBuild, key)
    closeup = finishSurface(
      new T.MeshStandardMaterial({
        map: legend(key, face, activeBuild.legends, 3),
        roughness: original.material[1].roughness,
        vertexColors: true,
      }),
      pitch,
      activeBuild.material === 'pbt' ? 0.14 : 0.085,
    )
    cap.material = [original.material[0], closeup]
    sample.scale.setScalar(scale)
    cap.position.set(0, -0.235, 0)
    sample.add(cap)
    // The socket is reused until the scene is torn down.
    const posts = key.w >= 2 || key.h >= 2 ? [0, -1, 1] : [0]
    const span = key.w >= 6 ? 50 / pitch : key.w > 3 ? key.w / 2 - 0.5 : 0.625
    if (loaded())
      for (const sign of posts) {
        if (!socket) {
          socket = part('socket')
          socket.setAttribute(
            'color',
            new T.Float32BufferAttribute(
              new Float32Array(socket.attributes.position.count * 3).fill(0.86),
              3,
            ),
          )
        }
        const obj = new T.Mesh(socket, original.material[0])
        obj.position.set(key.h >= 2 ? 0 : sign * span, 0, key.h >= 2 ? sign * span : 0)
        obj.scale.y = Math.max(1.07, (original.userData.capHeight * pitch - 1.6) / 4.56)
        cap.add(obj)
      }
    if (loaded()) {
      const rib = original.material[0]
      const spanX = key.w - 0.43
      const spanZ = key.h - 0.43
      if (!brace) {
        brace = new T.BoxGeometry(1, 1, 1)
        brace.setAttribute(
          'color',
          new T.Float32BufferAttribute(
            new Float32Array(brace.attributes.position.count * 3).fill(0.72),
            3,
          ),
        )
      }
      for (const alongX of [true, false]) {
        for (const sign of [-1, 1]) {
          const from = 0.14,
            to = (alongX ? spanX : spanZ) / 2 + 0.025
          const stiffener = new T.Mesh(brace, rib)
          stiffener.scale.set(alongX ? to - from : 0.027, 0.124, alongX ? 0.027 : to - from)
          const center = (sign * (from + to)) / 2
          stiffener.position.set(
            alongX ? center : 0,
            original.userData.capHeight - 0.153,
            alongX ? 0 : center,
          )
          cap.add(stiffener)
        }
      }
    }
    host.dataset.inspected = key.code
    host.dispatchEvent(new CustomEvent('capfocus', { bubbles: true, detail: key.code }))
  }
  let socket: T.BufferGeometry | undefined, brace: T.BufferGeometry | undefined
  const ray = new T.Raycaster()
  const point = new T.Vector2()
  const observer = new ResizeObserver(fit)
  observer.observe(host)
  return {
    build,
    productShot(mode: string) {
      capView = false
      inspect = mode === 'switch'
      underside = mode === 'case'
      exploded = mode === 'hardware'
      yaw = inspect ? -0.64 : underside ? -0.085 : 0.105
      elevation = inspect
        ? study(activeBuild.switch)
          ? 0.44
          : 0.58
        : underside
          ? 1.18
          : exploded
            ? 0.37
            : 1.02
      fit()
      cancelAnimationFrame(frame)
      render(performance.now())
      return canvas.toDataURL('image/webp', 0.94)
    },
    inspectKey(code: string) {
      if (!capView || !keyMap.has(code)) return
      focusCode = code
      setSubject()
      fit()
    },
    pick(x: number, y: number) {
      const box = canvas.getBoundingClientRect()
      point.set(((x - box.left) * 2) / box.width - 1, 1 - ((y - box.top) * 2) / box.height)
      if (underside || inspect) return undefined
      ray.setFromCamera(point, camera)
      return ray.intersectObjects([...keyMap.values()], false)[0]?.object.userData.code as
        string | undefined
    },
    press(code: string, down: boolean) {
      if (down && keyMap.has(code) && code !== focusCode) {
        focusCode = code
        if (capView) {
          setSubject()
          fit()
        }
      }
      if (down) pressed.add(code)
      else pressed.delete(code)
      paint()
    },
    rotate(dx: number, dy: number) {
      yaw -= dx * 0.005
      elevation = T.MathUtils.clamp(elevation + dy * 0.005, inspect ? -1.57 : 0.09, 1.57)
      fit()
    },
    pan(dx: number, dy: number) {
      panX = T.MathUtils.clamp(panX - (dx * 2) / host.clientWidth, -zoom, zoom)
      panY = T.MathUtils.clamp(panY + (dy * 2) / host.clientHeight, -zoom, zoom)
      fit()
    },
    zoom(amount: number) {
      zoom = T.MathUtils.clamp(zoom + amount, 0.65, 3)
      fit()
    },
    perspective(mode: 'reset' | 'top' | 'low' | 'bottom' | 'explode' | 'switch' | 'keycap') {
      panX = panY = 0
      capView = mode === 'keycap'
      inspect = mode === 'switch' || capView
      delete host.dataset.inspected
      if (!capView) host.dispatchEvent(new CustomEvent('capfocus', { bubbles: true, detail: '' }))
      setSubject()
      exploded = mode === 'explode'
      underside = mode === 'bottom'
      yaw = mode === 'reset' ? 0.12 : mode === 'low' ? -0.385 : exploded ? 0.135 : 0
      elevation = mode === 'top' || underside ? 1.57 : mode === 'low' ? 0.26 : exploded ? 0.32 : 0.83
      if (inspect) {
        yaw = -0.64
        elevation = 0.58
      }
      zoom = 1
      fit()
    },
    stop() {
      sample.clear()
      closeup?.map?.dispose()
      closeup?.dispose()
      socket?.dispose()
      brace?.dispose()
      dispose()
      dispose(specimen)
      if (desk) dispose(desk.root)
      blurBuffer.dispose()
      blur.geometry.dispose()
      blur.material.dispose()
      defocus.dispose()
      env.dispose()
      sun.shadow.dispose()
      observer.disconnect()
      cancelAnimationFrame(frame)
      renderer.dispose()
      canvas.remove()
    },
  }
}
