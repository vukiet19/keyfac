import {
  createElement,
  Check,
  ChevronDown,
  CircleHelp,
  FolderOpen,
  Volume2,
  VolumeX,
  Bookmark,
  Trash2,
  SlidersHorizontal,
  Download,
  Upload,
  AudioLines,
  X,
  Square,
  Keyboard,
  Mouse,
  RotateCcw,
  Images,
  Layers,
  PanelBottom,
} from 'lucide'
import {
  cases,
  defaults,
  layouts,
  switches,
  themes,
  limits,
  materials,
  foams,
  parts,
  colors,
  pcb,
  palette,
  makeBoard,
  voices,
  type Build,
} from './model.ts'
import { download, readFile, store, type Preset } from './storage.ts'

type Glyph = Parameters<typeof createElement>[0]
function element<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}
function button(name: string, glyph: Glyph | null, action: () => void, cls = '', iconOnly = false) {
  const btn = element('button', cls)
  btn.type = 'button'
  btn.title = name
  if (cls.includes('library') || cls === 'primary') btn.setAttribute('aria-label', name)
  if (glyph) btn.append(createElement(glyph))
  if (iconOnly) {
    btn.setAttribute('aria-label', name)
    btn.title = name
  } else btn.append(element('span', '', name))
  btn.onclick = action
  return btn
}
const groups = {
  switch: 'Switch',
  theme: 'Keycaps',
  case: 'Case',
  layout: 'Layout',
  hardware: 'Internals',
  sound: 'Sound',
  background: 'Background',
}
type Group = keyof typeof groups
const ranges = {
  pitch: 'Pitch',
  brightness: 'Brightness',
  depth: 'Depth',
  gain: 'Gain',
  lube: 'Lube',
  volume: 'Volume',
}
export function studio(
  initial: Build,
  saved: Preset[],
  change: (next: Build) => void,
  clear: () => void,
  play: (key: string, down: boolean) => void,
) {
  const nav = document.querySelector('nav')!
  const dock = document.querySelector<HTMLElement>('#dock')!
  const stage = document.querySelector<HTMLElement>('#stage')!
  const hint = document.querySelector<HTMLElement>('#hint')!
  const notice = document.querySelector<HTMLElement>('#notice')!
  let b = initial
  let noticeId = 0
  function tell(text: string) {
    notice.textContent = text
    clearTimeout(noticeId)
    noticeId = window.setTimeout(() => (notice.textContent = ''), 3400)
  }
  const dialog = element('dialog')
  dialog.setAttribute('aria-labelledby', 'dialog-title')
  const panel = element('section', 'panel')
  panel.hidden = true
  panel.id = 'options'
  panel.setAttribute('aria-label', 'Part options')
  document.body.append(dialog)
  dock.append(panel)
  let current: Group | undefined
  const triggers = new Map<Group, HTMLButtonElement>()
  function closePanel(focus = false) {
    if (current) {
      const trigger = triggers.get(current)!
      trigger.setAttribute('aria-expanded', 'false')
      if (focus) trigger.focus()
    }
    stage.removeAttribute('data-inspect')
    current = undefined
    panel.hidden = true
  }
  function persist() {
    const ok = store(b, saved)
    if (!ok) tell('Storage unavailable. Export your build to keep it.')
    return ok
  }
  function update(diff: Partial<Build>) {
    b = { ...b, ...diff }
    change(b)
    sync()
    persist()
  }
  function range(id: keyof typeof ranges) {
    const label = element('label', 'range')
    const text = element('span', '', ranges[id])
    const output = element('output')
    const slider = element('input')
    const [min, max] = limits[id]
    slider.type = 'range'
    slider.min = String(min)
    slider.max = String(max)
    slider.step = id === 'lube' || id === 'volume' ? '1' : '0.1'
    slider.setAttribute('aria-label', ranges[id])
    function refresh() {
      slider.value = String(b[id])
      output.textContent =
        id === 'lube'
          ? ['None', 'Light', 'Medium', 'Heavy'][b[id]]
          : b[id] + (id === 'volume' ? '%' : id === 'pitch' ? ' st' : ' dB')
      slider.style.setProperty('--fill', ((b[id] - min) / (max - min)) * 100 + '%')
    }
    slider.oninput = () => {
      update({ [id]: slider.valueAsNumber })
      refresh()
    }
    refresh()
    label.append(text, slider, output)
    return label
  }
  function segment(id: 'foam' | 'material') {
    const block = element('div', 'segment')
    block.append(element('span', '', id === 'foam' ? 'Foam' : 'Material'))
    const options = id === 'foam' ? foams : materials
    for (const [value, title] of Object.entries(options)) {
      const btn = button(title, null, () => {
        update({ [id]: value })
        for (const item of block.querySelectorAll('button'))
          item.setAttribute('aria-pressed', String(item === btn))
      })
      btn.setAttribute('aria-pressed', String(b[id] === value))
      block.append(btn)
    }
    return block
  }
  function selectPart(id: keyof typeof parts, title: string) {
    const row = element('label', 'part-control', title)
    const select = element('select')
    select.setAttribute('aria-label', title)
    for (const [value, text] of Object.entries(parts[id])) {
      const option = element('option', '', text)
      option.value = value
      select.append(option)
    }
    select.value = b[id]
    select.onchange = () => update({ [id]: select.value })
    row.append(select)
    panel.append(row)
  }
  function swatches(items: Partial<Record<keyof typeof colors, string>>) {
    const row = element('div', 'swatches')
    const finish = palette(b)
    for (const [name, label] of Object.entries(items)) {
      const id = name as keyof typeof colors
      const color = element('input')
      color.type = 'color'
      color.value = b[id] || finish[id as 'alpha' | 'mod' | 'accent' | 'shell']
      color.setAttribute('aria-label', label)
      color.onchange = () => {
        update({
          [id]: color.value,
          ...(id === 'backdrop' ? { background: 'solid' } : {}),
          ...(id === 'light' ? { lighting: 'glow' } : {}),
        })
        if (id === 'backdrop' || id === 'light') openPanel(current!)
      }
      const control = element('label')
      control.append(color, label)
      row.append(control)
    }
    panel.append(row)
  }
  function inspect(action: 'Underside' | 'Exploded view' | 'Reset view') {
    const view = document.querySelector<HTMLButtonElement>('#view button[title="' + action + '"]')
    if (!view) return
    panel.append(
      button(
        action === 'Reset view' ? 'Assemble' : action,
        action === 'Reset view' ? RotateCcw : action === 'Underside' ? PanelBottom : Layers,
        () => {
          view.click()
          if (innerWidth < 1000) closePanel()
        },
        'inspect',
      ),
    )
  }
  function subhead(text: string) {
    panel.append(element('h3', 'subhead', text))
  }
  function openPanel(group: Group, focus = false) {
    closePanel()
    current = group
    const trigger = triggers.get(group)!
    trigger.setAttribute('aria-expanded', 'true')
    panel.className = 'panel ' + group
    panel.hidden = false
    const title = element('div', 'panel-title')
    title.append(
      element('h2', '', group === 'sound' ? 'Sound tuning' : groups[group]),
      button('Close options', X, () => closePanel(true), 'icon', true),
    )
    panel.replaceChildren(title)
    panel.scrollTop = 0
    if (group === 'hardware') {
      panel.append(
        element(
          'p',
          'caption',
          layouts[b.layout] + ' ANSI · ' + makeBoard(b.layout).keys.length + ' keys',
        ),
      )
      subhead(pcb(b.switch))
      panel.append(
        element('p', 'caption', 'PCB follows your switch. This is a visual and sound preview.'),
      )
      inspect('Exploded view')
      inspect('Reset view')
      selectPart('plate', 'Plate')
      selectPart('mount', 'Mount')
      selectPart('stabilizer', 'Stabilizers')
      panel.append(segment('foam'))
      selectPart('lighting', 'Lighting')
      swatches({ light: 'Glow color' })
    } else if (group === 'background') {
      const gallery = element('div', 'gallery')
      for (const [value, text] of Object.entries(parts.background)) {
        const btn = button(
          text,
          null,
          () => {
            update({ background: value as Build['background'] })
            closePanel(true)
          },
          'scene-choice',
        )
        const sample = element('i', value)
        if (value === 'solid') sample.style.background = b.backdrop
        btn.prepend(sample)
        btn.setAttribute('aria-pressed', String(value === b.background))
        gallery.append(btn)
      }
      panel.append(gallery)
      swatches({ backdrop: 'Choose a solid color' })
    } else if (group === 'sound') {
      if (typeof AudioContext === 'undefined')
        panel.append(
          element(
            'p',
            'caption',
            'Basic audio mode. Pitch and volume work here. Tone filters require Web Audio.',
          ),
        )
      const mobileVolume = range('volume')
      mobileVolume.classList.add('compact-volume')
      panel.append(mobileVolume)
      panel.append(segment('material'), segment('foam'))
      for (const id of ['lube', 'pitch', 'brightness', 'depth', 'gain'] as const) panel.append(range(id))
      panel.append(
        button(
          'Reset tuning',
          RotateCcw,
          () => {
            const { material, foam, lube, pitch, brightness, depth, gain } = defaults
            update({ material, foam, lube, pitch, brightness, depth, gain })
            openPanel(group)
          },
          'secondary',
        ),
      )
    } else {
      if (group === 'theme') {
        selectPart('profile', 'Profile')
        selectPart('legends', 'Legends')
        panel.append(segment('material'))
        swatches({ alpha: 'Alphas', mod: 'Modifiers', accent: 'Accents' })
        subhead('Color sets')
      } else if (group === 'case') {
        swatches({ shell: 'Shell', weight: 'Weight', inlay: 'Inlay 1', stripe: 'Inlay 2' })
        inspect('Underside')
        inspect('Reset view')
        subhead('Case material')
      } else if (group === 'switch') {
        subhead(pcb(b.switch))
        panel.append(
          element('p', 'caption', 'Selecting a switch previews its sound and matches the sensor board.'),
        )
        subhead('Recorded switches')
      }
      const catalog = { switch: switches, theme: themes, case: cases, layout: layouts }[group]
      for (const [value, item] of Object.entries(catalog)) {
        if (group === 'switch' && value === 'yellow') subhead('Modeled from recordings')
        const label = typeof item === 'string' ? item : item[0]
        const option = button(
          label,
          null,
          () => {
            update({
              [group]: value,
              ...(group === 'theme'
                ? { alpha: '', mod: '', accent: '' }
                : group === 'case'
                  ? { shell: '' }
                  : {}),
            })
            closePanel(option.matches(':focus-visible'))
            if (group === 'switch') preview()
          },
          'option',
        )
        option.setAttribute('aria-pressed', String(b[group] === value))
        if (typeof item !== 'string') {
          const chip = element('i', 'sample')
          chip.style.background =
            group === 'theme'
              ? 'linear-gradient(115deg,' + item[1] + ' 40%,' + item[2] + ' 40% 75%,' + item[3] + ' 75%)'
              : group === 'case'
                ? item[1]
                : item[2]
          option.prepend(chip)
          if (group !== 'theme')
            option.append(
              element(
                'small',
                '',
                group === 'case'
                  ? item[2]
                  : item[1] + (voices[value as Build['switch']] ? ' · Modeled' : ''),
              ),
            )
        }
        if (b[group] === value) option.append(createElement(Check))
        panel.append(option)
      }
    }
    placePanel()
    if (focus) panel.querySelector<HTMLElement>('[aria-pressed=true], input')?.focus()
  }
  function placePanel() {
    if (!current) return
    const rect = triggers.get(current)!.getBoundingClientRect()
    const wide = innerWidth >= 1000
    const leftSide = rect.left + rect.width / 2 < innerWidth / 2
    if (wide) stage.dataset.inspect = leftSide ? 'left' : 'right'
    else stage.removeAttribute('data-inspect')
    const left = wide
      ? leftSide
        ? innerWidth * 0.03
        : innerWidth * 0.97 - panel.offsetWidth
      : Math.min(
          innerWidth - panel.offsetWidth - 12,
          Math.max(12, rect.left + rect.width / 2 - panel.offsetWidth / 2),
        )
    panel.style.left = left + 'px'
    const margin =
      innerWidth < 761 ? 12 : Math.max(12, innerHeight - dock.getBoundingClientRect().top + 14)
    panel.style.bottom = margin + 'px'
    panel.style.maxHeight =
      Math.max(150, innerHeight - margin - (innerWidth < 761 ? innerHeight * 0.21 : 18)) + 'px'
  }
  window.addEventListener('resize', placePanel)
  document.addEventListener('pointerdown', (e) => {
    if (
      !current ||
      panel.contains(e.target as Node) ||
      triggers.get(current)!.contains(e.target as Node)
    )
      return
    if (current === 'sound' && stage.contains(e.target as Node)) return
    closePanel()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) {
      e.preventDefault()
      closePanel(true)
    }
  })
  dock.addEventListener('focusout', (e) => {
    if (current && e.relatedTarget && !dock.contains(e.relatedTarget as Node)) closePanel()
  })
  function modal(title: string) {
    closePanel()
    clear()
    stopDemo()
    const heading = element('h2', '', title)
    heading.id = 'dialog-title'
    dialog.replaceChildren(
      heading,
      button('Close', X, () => dialog.close(), 'dismiss icon', true),
    )
    if (!dialog.open) dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close()
    }
  }
  function help() {
    modal('Using Keyfac')
    for (const [title, body] of [
      [
        'Play the board',
        'Type in this tab or tap the keys. Use the on-screen keys for Tab, function keys and browser shortcuts. Play demo repeats the same short phrase for easy comparison.',
      ],
      [
        'Change your view',
        'Drag to rotate or Shift-drag to pan. Use the view buttons for zoom, top, low, underside and exploded views. Reset to assemble. On devices without WebGL, use the flat keyboard.',
      ],
      [
        'Shape the sound',
        'Six switches use recording banks. Seven modeled switches adapt those recordings with pitch and EQ. Case and key size change pitch and tone. Foam and lube soften highs and shorten the tail. Keycap colors affect appearance only.',
      ],
      [
        'Choose a material',
        'Black, Blue and Brown have separate ABS and PBT recordings. Red uses ABS and Topre uses PBT with EQ for the other material. Oreo uses one recording with a brighter ABS option.',
      ],
      [
        'Build in layers',
        'Internals lets you compare plates, mounts, stabilizers, foam and lighting. The PCB follows the switch family. Custom parts are illustrative. Check actual kit and stem compatibility before buying.',
      ],
      [
        'Change the finish',
        'Choose a profile and edit three colors under Keycaps. Choosing a color set resets those overrides. Case controls the shell, weight and two rear inlays. Background changes your workspace.',
      ],
      [
        'Keep a build',
        'Settings and named builds stay in this browser on this address. Export a JSON file from My builds to transfer them. Keyfac runs locally and never saves your keystrokes.',
      ],
    ])
      dialog.append(element('h3', '', title), element('p', '', body))
    const credit = element('p', 'credit')
    credit.append('Keyboard sounds from ')
    for (const [name, url] of [
      ['Mechvibes', 'https://mechvibes.com'],
      ['CC BY 4.0', './sounds/LICENSE.txt'],
      ['Recording credits', './sounds/CREDITS.txt'],
    ]) {
      const link = element('a', '', name)
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener'
      credit.append(link, name === 'Mechvibes' ? ' by Hai Nguyen. Adapted under ' : ' ')
    }
    dialog.append(credit)
  }
  function save() {
    modal('Save build')
    const form = element('form')
    const field = element('input')
    field.type = 'text'
    field.maxLength = 48
    field.required = true
    field.value = themes[b.theme][0] + ' ' + layouts[b.layout]
    field.setAttribute('aria-label', 'Build name')
    const submit = button('Save build', Bookmark, () => {}, 'primary')
    submit.type = 'submit'
    field.oninput = () => field.setCustomValidity('')
    form.onsubmit = (e) => {
      e.preventDefault()
      const name = field.value.trim()
      if (
        !name ||
        saved.some((item) => item.name.toLowerCase() === name.toLowerCase()) ||
        saved.length >= 32
      ) {
        field.setCustomValidity(
          saved.length >= 32 ? 'Remove a saved build first.' : 'Choose a new build name.',
        )
        field.reportValidity()
        return
      }
      saved.unshift({ name, build: { ...b } })
      dialog.close()
      if (persist()) tell('Build saved')
    }
    const label = element('label', '', 'Build name')
    field.id = 'build-name'
    label.htmlFor = field.id
    form.append(label, field, submit)
    dialog.append(form)
    field.select()
  }
  function library() {
    modal('My builds')
    if (!saved.length)
      dialog.append(element('p', '', 'Save your first build or import a Keyfac JSON file.'))
    for (const item of saved) {
      const row = element('div', 'saved')
      const load = button(
        item.name,
        null,
        () => {
          dialog.close()
          update(item.build)
        },
        'load',
      )
      load.append(
        element(
          'small',
          '',
          switches[item.build.switch][0] +
            ' / ' +
            layouts[item.build.layout] +
            ' / ' +
            themes[item.build.theme][0],
        ),
      )
      const remove = button(
        'Delete ' + item.name,
        Trash2,
        () => {
          if (!confirm('Delete “' + item.name + '”?')) return
          saved.splice(saved.indexOf(item), 1)
          persist()
          library()
        },
        'icon',
        true,
      )
      row.append(load, remove)
      dialog.append(row)
    }
    const picker = element('input')
    picker.type = 'file'
    picker.accept = '.json,application/json'
    picker.hidden = true
    const warning = element('p', 'warning')
    warning.setAttribute('role', 'alert')
    picker.onchange = async () => {
      const file = picker.files?.[0]
      if (!file) return
      try {
        const imported = await readFile(file)
        if (!picker.isConnected || !dialog.open) return
        dialog.close()
        update(imported)
        tell('Build loaded')
      } catch {
        warning.textContent = 'Choose a valid Keyfac v1 JSON file up to 16 KB.'
      }
      picker.value = ''
    }
    const actions = element('div', 'actions')
    actions.append(
      button('Import', Upload, () => picker.click(), 'secondary'),
      button('Export current', Download, () => download(b), 'secondary'),
    )
    dialog.append(picker, warning, actions)
  }
  let previousVolume = b.volume || 65
  const volume = element('div', 'volume')
  const mute = button(
    'Mute',
    Volume2,
    () => {
      if (b.volume) previousVolume = b.volume
      update({ volume: b.volume ? 0 : previousVolume })
    },
    'icon',
    true,
  )
  volume.append(mute, range('volume'))
  nav.append(
    volume,
    button('Help', CircleHelp, help, 'icon', true),
    element('i', 'divider'),
    button('My builds', FolderOpen, library, 'secondary library'),
    button('Save build', Bookmark, save, 'primary'),
  )
  const demo = button(
    'Play demo',
    AudioLines,
    () => {
      if (timers.length) stopDemo()
      else runDemo()
    },
    'demo',
  )
  stage.append(demo)
  const timers: number[] = []
  const demoKeys = new Set<string>()
  function stopDemo() {
    for (const timer of timers) clearTimeout(timer)
    timers.length = 0
    for (const key of demoKeys) play(key, false)
    demoKeys.clear()
    demo.replaceChildren(createElement(AudioLines), element('span', '', 'Play demo'))
  }
  function runDemo() {
    demo.replaceChildren(createElement(Square), element('span', '', 'Stop demo'))
    const sequence = [
      'KeyK',
      'KeyE',
      'KeyY',
      'KeyF',
      'KeyA',
      'KeyC',
      'Space',
      'KeyS',
      'KeyT',
      'KeyU',
      'KeyD',
      'KeyI',
      'KeyO',
      'Enter',
    ]
    let time = 0
    sequence.forEach((key, i) => {
      const hit = () => {
        demoKeys.add(key)
        play(key, true)
      }
      if (i === 0) hit()
      else timers.push(window.setTimeout(hit, time))
      timers.push(
        window.setTimeout(() => {
          demoKeys.delete(key)
          play(key, false)
        }, time + 82),
      )
      time += [143, 109, 182, 130, 101, 184, 240][i % 7]
    })
    timers.push(window.setTimeout(stopDemo, time + 100))
  }
  function preview() {
    stopDemo()
    play('KeyK', true)
    play('KeyK', false)
  }
  window.addEventListener('blur', stopDemo)
  hint.replaceChildren(
    createElement(Keyboard),
    element('span', '', 'Type or click to play'),
    element('i', 'divider'),
    createElement(Mouse),
    element('span', '', 'Drag to rotate'),
  )
  for (const key of Object.keys(groups) as Group[]) {
    if (key === 'background') {
      const picker = button(
        'Background',
        Images,
        () => {
          if (current === key) closePanel()
          else openPanel(key)
        },
        'background-picker',
      )
      picker.setAttribute('aria-controls', 'options')
      picker.setAttribute('aria-expanded', 'false')
      triggers.set(key, picker)
      stage.append(picker)
      continue
    }
    const trigger = element('button', 'trigger')
    const illustration = element('i', 'part ' + key)
    illustration.setAttribute('aria-hidden', 'true')
    if (key === 'sound') illustration.append(createElement(SlidersHorizontal))
    else for (let i = 0; i < 3; i++) illustration.append(element('i'))
    const copy = element('span', 'part-label')
    copy.append(element('small', '', groups[key]), element('strong'))
    trigger.append(illustration, copy, createElement(ChevronDown))
    trigger.setAttribute('aria-controls', 'options')
    trigger.setAttribute('aria-expanded', 'false')
    trigger.onclick = (e) => {
      if (current === key) closePanel()
      else openPanel(key, e.detail === 0)
    }
    triggers.set(key, trigger)
    dock.append(trigger)
  }
  function sync() {
    const tuned = (['foam', 'material', 'lube', 'pitch', 'brightness', 'depth', 'gain'] as const).some(
      (id) => b[id] !== defaults[id],
    )
    const labels = {
      switch: switches[b.switch][0],
      case: cases[b.case][0],
      theme: themes[b.theme][0],
      layout: layouts[b.layout],
      hardware: parts.plate[b.plate],
      background: parts.background[b.background],
      sound: tuned ? 'Custom' : 'Default',
    }
    for (const [key, trigger] of triggers) {
      if (key === 'background') continue
      trigger.querySelector('strong')!.textContent = labels[key]
      trigger.title = groups[key] + ' · ' + labels[key]
    }
    stage.dataset.background = b.background
    stage.style.setProperty('--backdrop', b.backdrop)
    const { alpha, mod, accent, shell } = palette(b)
    for (const [key, value] of Object.entries({
      alpha,
      mod,
      accentKey: accent,
      stem: switches[b.switch][2],
      shell,
    }))
      dock.style.setProperty('--' + key, value)
    mute.replaceChildren(createElement(b.volume ? Volume2 : VolumeX))
    mute.title = b.volume ? 'Mute' : 'Unmute'
    mute.setAttribute('aria-label', mute.title)
    const slider = volume.querySelector('input')!
    slider.value = String(b.volume)
    slider.style.setProperty('--fill', b.volume + '%')
    volume.querySelector('output')!.textContent = b.volume + '%'
    const compact = panel.querySelector<HTMLInputElement>('.compact-volume input')
    if (compact) {
      compact.value = String(b.volume)
      compact.style.setProperty('--fill', b.volume + '%')
      panel.querySelector('output')!.textContent = b.volume + '%'
    }
  }
  sync()
  return tell
}
