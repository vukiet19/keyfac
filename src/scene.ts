import { profileHeights } from './products.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { assembly, stack, type Layer } from './assembly.ts'
import { dimensions, palette, type Build, type Key } from './model.ts'

// The cap surface is lofted between rounded rings. The inner rings form a shallow dish.
function capGeometry(w: number, h: number, space: boolean, profile: Build['profile'], row: number) {
  const vertices: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const spherical = !['cherry', 'oem'].includes(profile)
  const sculpt = ['dsa', 'xda'].includes(profile) ? 0 : row - 2
  const height = profileHeights[profile] + Math.abs(sculpt) * 0.028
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
function legend(
  key: Key,
  base: string,
  ink: string,
  accent: string,
  mode: Build['legends'],
  theme: string,
) {
  const w = 192 * key.w,
    h = 192 * key.h
  return texture(w, h, (g) => {
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    if (mode === 'blank') return
    g.fillStyle = ink
    g.textBaseline = 'middle'
    const label = key.label
    const print = (text: string, x: number, y: number, size: number) => {
      g.font = 'bold ' + size + 'px Arial, sans-serif'
      g.fillText(text, x, y, w - 66)
    }
    if (theme.endsWith('samurai') && key.code.startsWith('Key')) {
      const i = 'QWERTYUIOPASDFGHJKLZXCVBNM'.indexOf(key.label)
      if (i >= 0) print('たていすかんなにらせちとしはきくまのりつさそひこみも'[i], 107, 113, 35)
    }
    if (key.code === 'Space' && ['botanical', 'yeeti', 'laser', 'olivia'].includes(theme)) {
      g.textAlign = 'center'
      print(
        ({ botanical: '❧', yeeti: '❄', laser: '≋', olivia: '♥' } as Record<string, string>)[theme],
        w * 0.87,
        h / 2,
        67,
      )
    } else if (key.code === 'Space') {
      g.fillStyle = accent
      for (let i = 0; i < 3; i++) {
        g.beginPath()
        const x = w - 160 + 22 * i
        g.moveTo(x, 114)
        g.lineTo(x + 19, 76)
        g.lineTo(x + 33, 76)
        g.lineTo(x + 14, 114)
        g.fill()
      }
    } else if (mode === 'center') {
      g.textAlign = 'center'
      print(label, w / 2, h / 2, label.length === 1 ? 61 : 36)
    } else if (key.code.startsWith('Arrow')) {
      g.textAlign = 'center'
      print(label, w / 2, h / 2, 76)
    } else if (shiftMarks[label] && !key.code.startsWith('Numpad')) {
      print(shiftMarks[label], 48, 65, 38)
      print(label, 48, 121, 39)
    } else {
      const size = label.length === 1 ? 56 : label.length < 4 ? 39 : 32
      print(label, 46, 77, size)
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
) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  canvas.setAttribute('aria-label', 'Interactive keyboard. Type, tap a key or drag to rotate.')
  host.append(canvas)
  const world = new T.Scene()
  const body = new T.Group()
  world.add(body)
  const camera = new T.PerspectiveCamera(24, 1, 0.05, 150)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight(0xfff6ef, 1.77)
  sun.position.set(-6, 14, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.1, far: 40 })
  sun.shadow.normalBias = 0.014
  sun.shadow.bias = -0.00014
  sun.shadow.radius = 3.5
  const rim = new T.DirectionalLight(0xe1ebff, 1.03)
  rim.position.set(4, 4, -9)
  world.add(new T.HemisphereLight(0xfffcfa, 0xded9d7, 1.12), sun, rim)
  const env = texture(256, 128, (g) => {
    g.fillStyle = '#4a5057'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#fefbfa'
    g.fillRect(0, 0, 256, 26)
    g.fillRect(25, 34, 50, 22)
    g.fillRect(150, 42, 62, 9)
  })
  env.mapping = T.EquirectangularReflectionMapping
  world.environment = env
  world.environmentIntensity = 0.37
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
    for (const [code, mesh] of keyMap) {
      const active = pressed.has(code)
      const target = mesh.userData.rest - (active ? 0.16 : 0)
      const gap = target - mesh.position.y
      mesh.material[1].emissiveIntensity = active ? 0.45 : 0
      if (reduced.matches || Math.abs(gap) < 0.001) mesh.position.y = target
      else {
        mesh.position.y += gap * (1 - Math.exp(-delta * (active ? 110 : 46)))
        paint()
      }
    }
    renderer.render(world, camera)
  }
  function fit() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h || !layers) return
    const density = Math.min(2, devicePixelRatio)
    if (renderer.getPixelRatio() !== density) renderer.setPixelRatio(density)
    const shadowState = [yaw, exploded, underside].join('/')
    if (lastShadow !== shadowState) {
      renderer.shadowMap.needsUpdate = true
      lastShadow = shadowState
    }
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false)
    camera.aspect = w / h
    for (const key of Object.keys(stack) as Layer[]) layers[key].position.y = exploded ? stack[key] : 0
    const middle = exploded ? 2.46 : 0.655
    body.rotation.set(underside ? Math.PI : 0.06, yaw, 0, 'YXZ')
    body.position.y = underside ? middle * 2 : 0
    shadow.visible = !underside
    // A short widescreen needs a lower sightline when looking down the length.
    const endOn = Math.abs(Math.sin(yaw)) ** 1.35 * T.MathUtils.smoothstep(camera.aspect, 1.3, 3.4)
    const angle = Math.max(0.09, elevation * (1 - 0.81 * endOn))
    const sin = Math.sin(angle),
      cos = Math.cos(angle)
    // Fit perspective against actual corner depth. Avoid changing lens distortion with zoom.
    let distance = 0
    const tangent = Math.tan((camera.fov * Math.PI) / 360)
    const bounds = []
    for (const x of [-width / 2, width / 2])
      for (const z of [-height / 2, height / 2])
        for (const y of [-0.08, exploded ? 5 : 1.47]) {
          const p = new T.Vector3(x, y, z).applyEuler(body.rotation).add(body.position)
          const v = (p.y - middle) * cos - p.z * sin
          const depth = (p.y - middle) * sin + p.z * cos
          distance = Math.max(
            distance,
            depth +
              Math.max(Math.abs(p.x) / (camera.aspect * (w < 650 ? 0.945 : 0.88)), Math.abs(v) / 0.975) /
                tangent,
          )
          bounds.push({ depth, v })
        }
    const projected = bounds.map(({ depth, v }) => v / (distance - depth))
    const offset = (Math.min(...projected) + Math.max(...projected)) / 2
    camera.position.set(0, middle + distance * sin, distance * cos)
    camera.lookAt(0, middle, 0)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = panX
    camera.projectionMatrix.elements[9] = (offset * zoom) / tangent + panY
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    paint()
  }
  function dispose() {
    const resources = new Set<{ dispose(): void }>()
    body.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return
      resources.add(obj.geometry)
      if (obj instanceof T.InstancedMesh) resources.add(obj)
      for (const mat of [obj.material].flat()) {
        if (mat.map) resources.add(mat.map)
        resources.add(mat)
      }
    })
    resources.forEach((item) => item.dispose())
    body.clear()
    keyMap.clear()
  }
  function build(b: Build) {
    dispose()
    lastShadow = ''
    const geometries = new Map<string, T.BufferGeometry>()
    const { board, w, d } = dimensions(b)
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
    shadow.rotation.x = -Math.PI / 2 - 0.06
    shadow.position.y = -0.053 - height * 0.03
    body.add(shadow)
    layers = assembly(body, b, board, wood)
    for (const key of board.keys) {
      const row = Math.max(0, Math.round(key.y - board.height + 5))
      const id = [key.w, key.h, row].join('x')
      if (!geometries.has(id))
        geometries.set(
          id,
          capGeometry(key.w - 0.057, key.h - 0.057, key.code === 'Space', b.profile, row),
        )
      let color = paint[key.kind]
      if (b.capMode === 'fixed') {
        if (b.theme === 'nine' && key.code === 'Enter') color = '#98ac94'
        if (b.theme === 'retro' && key.kind === 'mod')
          color = ['#954035', '#b75236', '#da7330', '#da953e', '#5d929b'][Math.min(4, row)]
        if (b.theme === 'laser' && key.code.startsWith('Digit')) color = '#30234e'
      }
      const text = paint[`${key.kind}Ink`]
      const side = new T.MeshStandardMaterial({
        color: new T.Color(color).multiplyScalar(0.83),
        roughness: 0.65,
        vertexColors: true,
      })
      const top = new T.MeshStandardMaterial({
        map: legend(key, color, text, accent, b.legends, b.capMode === 'fixed' ? b.theme : ''),
        roughness: b.material === 'pbt' ? 0.84 : 0.27,
        emissive: accent,
        emissiveIntensity: 0,
        vertexColors: true,
      })
      const cap = new T.Mesh(geometries.get(id)!, [side, top])
      const rest = 0.802
      cap.position.set(key.x + key.w / 2 - board.width / 2, rest, key.y + key.h / 2 - board.height / 2)
      cap.castShadow = cap.receiveShadow = true
      if (key.code === 'KeyF' || key.code === 'KeyJ') {
        const bar = new T.Mesh(
          new RoundedBoxGeometry(0.19, 0.024, 0.033, 2, 0.01),
          new T.MeshStandardMaterial({ color }),
        )
        bar.position.set(0, profileHeights[b.profile] - 0.031, 0.216)
        cap.add(bar)
      }
      cap.userData = { code: key.code, rest }
      layers.caps.add(cap)
      keyMap.set(key.code, cap)
    }
    fit()
  }
  const ray = new T.Raycaster()
  const point = new T.Vector2()
  const observer = new ResizeObserver(fit)
  observer.observe(host)
  return {
    build,
    pick(x: number, y: number) {
      const box = canvas.getBoundingClientRect()
      point.set(((x - box.left) * 2) / box.width - 1, 1 - ((y - box.top) * 2) / box.height)
      if (underside) return undefined
      ray.setFromCamera(point, camera)
      return ray.intersectObjects([...keyMap.values()], false)[0]?.object.userData.code as
        string | undefined
    },
    press(code: string, down: boolean) {
      if (down) pressed.add(code)
      else pressed.delete(code)
      paint()
    },
    rotate(dx: number, dy: number) {
      yaw -= dx * 0.005
      elevation = T.MathUtils.clamp(elevation + dy * 0.005, 0.09, 1.57)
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
    perspective(mode: 'reset' | 'top' | 'low' | 'bottom' | 'explode') {
      panX = panY = 0
      exploded = mode === 'explode'
      underside = mode === 'bottom'
      yaw = mode === 'reset' ? 0.12 : mode === 'low' ? -0.385 : exploded ? 0.135 : 0
      elevation = mode === 'top' || underside ? 1.57 : mode === 'low' ? 0.26 : exploded ? 0.32 : 0.83
      zoom = 1
      fit()
    },
    stop() {
      dispose()
      env.dispose()
      sun.shadow.dispose()
      observer.disconnect()
      cancelAnimationFrame(frame)
      renderer.dispose()
      canvas.remove()
    },
  }
}
