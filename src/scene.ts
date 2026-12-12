import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { makeBoard, themes, cases, type Build, type Key } from './model.ts'

// The cap surface is lofted between rounded rings. The inner rings form a shallow dish.
function capGeometry(w: number, h: number, space: boolean) {
  const vertices: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const steps = 8,
    count = 4 * steps
  const rings = [
    [0, 0, 0.085],
    [0.004, 0.05, 0.09],
    [0.065, 0.32, 0.103],
    [0.078, 0.355, 0.105],
    [0.093, 0.375, 0.095],
    [0.115, 0.383, 0.082],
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
      vertices.push(x, space && i > 4 ? 0.375 + inset * 0.06 : y, z)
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
  map.anisotropy = 4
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
function legend(key: Key, base: string, ink: string, accent: string) {
  const w = 192 * key.w,
    h = 192 * key.h
  return texture(w, h, (g) => {
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    g.fillStyle = ink
    g.textBaseline = 'middle'
    const label = key.label
    const print = (text: string, x: number, y: number, size: number) => {
      g.font = 'bold ' + size + 'px Arial, sans-serif'
      g.fillText(text, x, y, w - 66)
    }
    if (key.code === 'Space') {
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
    } else if (key.code.startsWith('Arrow')) {
      g.textAlign = 'center'
      print(label, w / 2, h / 2, 76)
    } else if (shiftMarks[label] && !key.code.startsWith('Numpad')) {
      print(shiftMarks[label], 48, 65, 38)
      print(label, 48, 121, 39)
    } else {
      const size = label.length === 1 ? 51 : label.length < 4 ? 36 : 30
      print(label, 45, 72, size)
      if (key.code === 'Enter' || key.code === 'Backspace' || key.code === 'Tab') {
        g.textAlign = 'right'
        print(key.code === 'Enter' ? '↵' : key.code === 'Tab' ? '⇥' : '←', w - 46, 114, 45)
      }
    }
    if (key.code === 'KeyF' || key.code === 'KeyJ') {
      g.fillStyle = 'rgba(0,0,0,.23)'
      g.fillRect(76, 135, 40, 4)
      g.fillStyle = 'rgba(255,255,255,.68)'
      g.fillRect(76, 131, 40, 4)
    }
  })
}
function contact(w: number, h: number) {
  return texture(1024, 512, (g) => {
    const scale = 1024 / (w + 5)
    g.scale(scale, 512 / (h + 5))
    for (const [blur, offset, alpha] of [
      [70, 0.48, 0.24],
      [24, 0.21, 0.36],
      [8, 0.075, 0.5],
    ]) {
      g.shadowColor = 'rgba(41,32,24,' + alpha + ')'
      g.shadowBlur = blur
      g.shadowOffsetY = offset * scale
      g.fillStyle = '#39342d'
      g.beginPath()
      g.roundRect(2.6, 2.6, w - 0.2, h - 0.2, 0.35)
      g.fill()
    }
  })
}
function wood() {
  return texture(1024, 256, (g) => {
    g.fillStyle = '#af7448'
    g.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 650; i++) {
      g.strokeStyle = i % 3 ? 'rgba(70,32,11,.15)' : 'rgba(250,192,128,.22)'
      g.lineWidth = 0.2 + Math.random() * 1.2
      g.beginPath()
      const y = Math.random() * 256
      for (let x = 0; x <= 1024; x += 4)
        g.lineTo(x, y + 3 * Math.sin(x / 70 + y / 14) + Math.sin(x / 24 + y * 0.14))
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
  const camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 100)
  const sun = new T.DirectionalLight(0xfff6e6, 1.86)
  sun.position.set(-5, 12, -4)
  const fill = new T.DirectionalLight(0xffffff, 0.62)
  fill.position.set(8, 5, 4)
  world.add(new T.HemisphereLight(0xfffaff, 0xe3dcd8, 1.56), sun, fill)
  const keyMap = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial[]>>()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pressed = new Set<string>()
  let yaw = 0.115,
    elevation = 1.02,
    zoom = 1,
    width = 16,
    height = 5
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
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    const across = Math.abs(Math.cos(yaw)) * width + Math.abs(Math.sin(yaw)) * height
    const depth = Math.abs(Math.sin(yaw)) * width + Math.abs(Math.cos(yaw)) * height
    const units = Math.max(
      across / (w < 640 ? 0.94 : 0.84),
      ((depth * Math.sin(elevation) + 1.2 * Math.cos(elevation)) * w) / h / 0.84,
    )
    const half = units / 2 / zoom
    Object.assign(camera, { left: -half, right: half, top: (half * h) / w, bottom: (-half * h) / w })
    camera.position.set(0, 30 * Math.sin(elevation) + 0.43, 30 * Math.cos(elevation))
    camera.lookAt(0, 0.43, 0)
    camera.updateProjectionMatrix()
    body.rotation.y = yaw
    paint()
  }
  function build(b: Build) {
    const geometries = new Map<string, T.BufferGeometry>()
    const oldGeos = new Set<T.BufferGeometry>()
    body.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return
      oldGeos.add(obj.geometry)
      for (const mat of [obj.material].flat()) {
        mat.map?.dispose()
        mat.dispose()
      }
    })
    oldGeos.forEach((geo) => geo.dispose())
    body.clear()
    keyMap.clear()
    const board = makeBoard(b.layout)
    width = board.width + 0.69
    height = board.height + 0.69
    const [, alpha, mod, accent, ink, modInk] = themes[b.theme]
    const base = cases[b.case][1]
    const shadow = new T.Mesh(
      new T.PlaneGeometry(width + 5, height + 5),
      new T.MeshBasicMaterial({ map: contact(width, height), transparent: true, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -0.035
    body.add(shadow)
    function slab(
      w: number,
      h: number,
      d: number,
      y: number,
      r: number,
      params: T.MeshStandardMaterialParameters,
    ) {
      const block = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), new T.MeshStandardMaterial(params))
      block.position.y = y
      body.add(block)
    }
    slab(width - 0.09, 0.21, height - 0.09, 0.105, 0.1, { color: 0x29292d })
    slab(width, 0.5, height, 0.34, 0.18, {
      color: b.case === 'wood' ? 0xffffff : base,
      map: b.case === 'wood' ? wood() : null,
      metalness: b.case === 'aluminum' ? 0.36 : 0.04,
      roughness: b.case === 'acrylic' ? 0.12 : 0.45,
      transparent: b.case === 'acrylic',
      opacity: b.case === 'acrylic' ? 0.78 : 1,
    })
    slab(width - 0.5, 0.11, height - 0.5, 0.548, 0.055, { color: 0x1a1c20 })
    if (b.layout === 'arrow' || b.layout === 'function') {
      const badge = new T.Mesh(
        new RoundedBoxGeometry(0.78, 0.08, 0.78, 3, 0.04),
        new T.MeshStandardMaterial({ color: base, metalness: 0.34, roughness: 0.44 }),
      )
      badge.position.set(4.5, 0.63, board.height / 2 - 0.5)
      body.add(badge)
      for (let i = 0; i < 3; i++) {
        const stripe = new T.Mesh(
          new RoundedBoxGeometry(0.066, 0.02, 0.29, 2, 0.01),
          new T.MeshStandardMaterial({ color: i === 0 ? accent : alpha }),
        )
        stripe.position.copy(badge.position)
        stripe.position.x += (i - 1) * 0.124
        stripe.position.y += 0.05
        stripe.rotation.y = -0.36
        body.add(stripe)
      }
    }
    for (const key of board.keys) {
      const id = key.w + 'x' + key.h
      if (!geometries.has(id))
        geometries.set(id, capGeometry(key.w - 0.056, key.h - 0.056, key.code === 'Space'))
      const color = key.kind === 'alpha' ? alpha : key.kind === 'accent' ? accent : mod
      const text =
        key.kind === 'alpha'
          ? ink
          : key.kind === 'mod'
            ? modInk
            : ['matcha', 'dusk', 'tide'].includes(b.theme)
              ? '#28261e'
              : '#fffaf4'
      const side = new T.MeshStandardMaterial({
        color: new T.Color(color).multiplyScalar(0.83),
        roughness: 0.65,
        vertexColors: true,
      })
      const top = new T.MeshStandardMaterial({
        map: legend(key, color, text, accent),
        roughness: b.material === 'pbt' ? 0.84 : 0.27,
        emissive: accent,
        emissiveIntensity: 0,
        vertexColors: true,
      })
      const cap = new T.Mesh(geometries.get(id)!, [side, top])
      const rest = 0.625 + Math.abs(key.y - 2.8) * 0.027
      cap.position.set(key.x + key.w / 2 - board.width / 2, rest, key.y + key.h / 2 - board.height / 2)
      cap.rotation.x = (key.y - 2.8) * 0.027
      cap.userData = { code: key.code, rest }
      body.add(cap)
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
      elevation = T.MathUtils.clamp(elevation + dy * 0.005, 0.35, 1.57)
      fit()
    },
    zoom(amount: number) {
      zoom = T.MathUtils.clamp(zoom + amount, 0.65, 1.65)
      fit()
    },
    reset() {
      yaw = 0.115
      elevation = 1.02
      zoom = 1
      fit()
    },
    top() {
      yaw = 0
      elevation = 1.57
      zoom = 1
      fit()
    },
    stop() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      renderer.dispose()
      canvas.remove()
    },
  }
}
