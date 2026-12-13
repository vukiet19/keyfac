import { finishes, selectedFinish } from './finishes.ts'
import { study } from './expansion.ts'
import {
  take,
  tuning,
  inside,
  activeId,
  catalog,
  preferences,
  partName,
  itemName,
  routes,
  labels,
  type Item,
  type Section,
} from './catalog.ts'
import { adaptedLayout, kits, photos, setInfo, profiles, switchInfo } from './products.ts'
import { thumbnail } from './thumbnail.ts'
import './pages.css'
import {
  createElement,
  Heart,
  ArrowLeft,
  ArrowUpRight,
  LayoutGrid,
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
  enforce,
  compatible,
  parseBuild,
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
  dimensions,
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
  case: 'Case',
  switch: 'Switch',
  theme: 'Keycaps',
  layout: 'Layout',
  hardware: 'Internals',
  sound: 'Sound',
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
  panel.onwheel = (e) => {
    if (!e.deltaX && panel.scrollWidth > panel.clientWidth) {
      e.preventDefault()
      panel.scrollLeft += e.deltaY
    }
  }
  panel.setAttribute('aria-label', 'Part options')
  document.body.append(dialog)
  dock.append(panel)
  let current: Group | undefined
  const triggers = new Map<Group, HTMLButtonElement>()
  function closePanel(focus = false) {
    panel.hidden = true
    if (current) {
      const trigger = triggers.get(current)!
      trigger.setAttribute('aria-expanded', 'false')
      if (focus) trigger.focus()
    }

    current = undefined
  }
  function persist() {
    const ok = store(b, saved)
    if (!ok) tell('Storage unavailable. Export your build to keep it.')
    return ok
  }
  function update(diff: Partial<Build>) {
    b = enforce({ ...b, ...diff })
    keepDraft()
    change(b)
    sync()
    renderSelection()
    if (page) {
      const loaded = Object.hasOwn(diff, 'layout') && Object.hasOwn(diff, 'volume')
      if (loaded) showPage()
      else if (page === 'hardware' || page === 'sound') {
        const id = activeId(page, b)
        if (id === 'custom' && !results.querySelector('[data-item=custom]')) showCards()
        results.querySelectorAll<HTMLElement>('.entry').forEach((entry) => {
          entry.querySelector('button')?.setAttribute('aria-pressed', String(entry.dataset.item === id))
        })
      }
    }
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
    editor.append(row)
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

          ...(id === 'light' ? { lighting: 'glow' } : {}),
        })

        if (id === 'light') renderEditor()
      }
      const control = element('label')
      control.append(color, label)
      row.append(control)
    }
    if (page) editor.append(row)
    else panel.append(row)
  }
  const prefs = preferences(tell)
  const customFields = {
    theme: ['capMode', 'theme', 'profile', 'material', 'alpha', 'accent', 'mod', 'legends', 'edition'],
    case: ['kit', 'finish', 'case', 'rim', 'shell', 'weight', 'inlay', 'stripe'],
    hardware: inside,
    sound: tuning,
  } as const
  const drafts = new Map<Section, Build>()
  for (const key of Object.keys(customFields) as (keyof typeof customFields)[]) {
    try {
      const data = localStorage.getItem('keyfac.draft.' + key)
      if (data) drafts.set(key, parseBuild(JSON.parse(data)))
    } catch {
      /* Missing drafts never prevent navigation. */
    }
  }
  function keepDraft() {
    for (const group of Object.keys(customFields) as (keyof typeof customFields)[]) {
      if (activeId(group, b) !== 'custom') continue
      drafts.set(group, b)
      try {
        localStorage.setItem('keyfac.draft.' + group, JSON.stringify(b))
      } catch {
        /* Session only. */
      }
    }
  }
  function applyItem(group: Section, item: Item) {
    if (blocked(group, item)) return
    if (group === 'case' && item.id !== 'custom' && !compatible(b.switch))
      tell('This kit requires MX switches. Switched to Cherry MX Black.')
    let diff = item.patch
    if (item.id === 'custom' && group !== 'switch' && group !== 'layout') {
      const draft = drafts.get(group)
      if (draft) diff = { ...take(draft, customFields[group]), ...diff }
      else if (group === 'hardware' || group === 'sound') {
        tell('Edit the controls to create your custom preset.')
        return
      }
    }
    if (activeId(group, b) !== item.id) prefs.record(group, item.id)
    update(diff)
    if (group === 'switch' || group === 'sound') preview()
  }
  function star(group: Section, item: Item, refresh: () => void) {
    const marked = prefs.has(group, item.id)
    const btn = button(
      (marked ? 'Unfavorite ' : 'Favorite ') + item.title,
      Heart,
      () => {
        prefs.toggle(group, item.id)
        refresh()
      },
      'favorite',
      true,
    )
    btn.setAttribute('aria-pressed', String(marked))
    return btn
  }
  function quick(group: Section) {
    const picks = prefs.quick(group, b)
    const link = element(
      'a',
      'browse',
      'Browse all ' +
        (group === 'switch'
          ? 'switches'
          : group === 'case'
            ? 'cases'
            : group === 'layout'
              ? 'layouts'
              : labels[group].toLowerCase()),
    )
    link.href = '#/' + routes[group]
    link.append(createElement(ArrowUpRight))
    panel.append(link)
    for (const [name, items] of [
      ['Favorites', picks.fav],
      ['Hot on this device', picks.hot],
      ['Hot picks · starter list', picks.suggested],
    ] as const) {
      if (!items.length) continue
      subhead(name)
      for (const item of items) {
        const row = element('div', 'shortlist')
        const option = button(
          itemName(item),
          null,
          () => {
            applyItem(group, item)
            closePanel(true)
          },
          'option',
        )
        option.disabled = blocked(group, item)
        if (option.disabled) option.title = 'Requires Custom case'
        option.setAttribute('aria-pressed', String(activeId(group, b) === item.id))
        option.prepend(thumbnail(group, item, b))
        if (group === 'theme' && item.patch.edition && item.patch.edition !== 'original')
          option.append(element('small', '', profiles[item.patch.edition]))
        row.append(
          option,
          star(group, item, () => openPanel(group)),
        )
        panel.append(row)
      }
    }
  }
  const strip = element('div', 'pages-nav')
  const home = element('a', 'back-link', 'Studio')
  home.href = '#/'
  home.prepend(createElement(ArrowLeft))
  strip.append(home)
  const pageLinks = element('div', 'page-links')
  for (const g of Object.keys(routes) as Section[]) {
    const a = element('a', '', labels[g])
    a.href = '#/' + routes[g]
    pageLinks.append(a)
  }
  strip.append(pageLinks)
  const main = document.querySelector('main')!
  main.before(strip)
  const aside = element('section', 'catalog')
  aside.setAttribute('aria-label', 'Parts catalog')
  main.append(aside)
  const selection = element('div', 'selection')
  stage.append(selection)
  const content = element('div', 'page-content')
  const editor = element('div', 'editor')
  const results = element('div', 'results')
  const bar = element('div', 'filters')
  const heading = element('div', 'catalog-head')
  const tabs = element('div', 'facets')
  let page: Section | undefined
  let edition: Build['edition'] = 'original'
  let search = ''
  let onlinePhotos = false
  let liked = false
  const filters = new Map<string, string>()
  function renderSelection() {
    selection.replaceChildren()
    if (!page) return
    const name = partName(page, b)
    const k = b.kit === 'custom' ? null : kits[b.kit]
    const sw = study(b.switch)
    const meta = {
      switch: [
        switchInfo(b.switch).type,
        ...(sw ? [sw.travel + ' mm', ...(sw.force ? [sw.force + ' gf'] : [])] : []),
        voices[b.switch] ? 'Modeled' : 'Recorded',
      ].join(' · '),
      theme: [
        profiles[b.profile],
        b.material.toUpperCase(),
        ...(b.capMode === 'fixed' &&
        (b.profile !== setInfo(b.theme).profile || adaptedLayout(b.theme, b.layout, b.kit))
          ? ['Adapted']
          : []),
      ].join(' · '),
      case: k
        ? layouts[b.layout] + ' · ' + (selectedFinish(b.kit, b.finish)?.name ?? k.detail)
        : cases[b.case][0] + ' · ' + parts.rim[b.rim],
      layout: dimensions(b).board.keys.length + ' keys · ' + (b.layout === 'mini' ? 'Compact' : 'ANSI'),
      hardware: parts.plate[b.plate] + ' · ' + parts.mount[b.mount] + ' · ' + pcb(b.switch),
      sound: 'Pitch ' + b.pitch + ' st · Depth ' + b.depth + ' dB · Gain ' + b.gain + ' dB',
    }
    const info = element('div')
    info.append(
      element('h2', '', name),
      element(
        'p',
        '',
        meta[page] + (k && k.layout !== b.layout ? ' · ' + layouts[b.layout] + ' adapted' : ''),
      ),
    )
    selection.append(info)
    const ref = photos[b.theme]
    if (page === 'theme' && b.capMode === 'fixed' && ref) {
      const photo = button(
        'Product photo',
        Images,
        () => {
          modal(name + ' · Product photo')
          const source = element('a', 'reference', 'View source ↗')
          source.href = ref.page
          source.target = '_blank'
          source.rel = 'noreferrer'
          const img = element('img', 'product-photo')
          img.alt = name + ' keycap reference'
          img.referrerPolicy = 'no-referrer'
          img.onerror = () =>
            img.replaceWith(
              element('p', '', 'Image unavailable. Use the source link to view the original.'),
            )
          img.src = ref.photo
          dialog.classList.add('photo-modal')
          dialog.append(img, source)
        },
        'secondary',
      )
      photo.title = 'Load original image from ' + new URL(ref.photo).hostname
      selection.append(photo)
    }
  }
  function showCards() {
    if (!page) return
    const g = page
    const query = search.toLowerCase().trim()
    let all = catalog(g, b, edition)
    if (liked && g === 'theme')
      all = [
        ...catalog(g, b),
        ...(Object.keys(profiles) as Build['profile'][]).flatMap((p) => catalog(g, b, p).slice(1)),
      ]
    if ((g === 'sound' || g === 'hardware') && !drafts.has(g))
      all = all.filter((item) => item.id !== 'custom')
    const ordered = all.filter(
      (item) =>
        (!liked || prefs.has(g, item.id)) &&
        [...filters].every(([key, value]) => !value || item.fields[key] === value) &&
        (
          item.title +
          ' ' +
          item.description +
          ' ' +
          Object.values(item.fields).join(' ') +
          (item.title === 'Yeeti' ? ' yeti' : '')
        )
          .toLowerCase()
          .includes(query),
    )
    results.replaceChildren()
    if (locked(g)) {
      heading.querySelector('small')!.textContent = 'Stock'
      return
    }
    const count = heading.querySelector('small')!
    count.textContent = String(ordered.length)
    for (const item of ordered) {
      const active = activeId(g, b) === item.id
      const entry = element('div', 'entry')
      entry.dataset.item = item.id
      const action = button(
        itemName(item),
        null,
        () => {
          applyItem(g, item)
          renderEditor()
          showCards()
          const card = results.querySelector<HTMLButtonElement>('[data-item="' + item.id + '"] .choose')
          card?.focus({ preventScroll: true })
          if (item.id === 'custom' || (g === 'case' && finishes[item.id])) {
            if (innerWidth > 900) aside.scrollTop = 0
            else editor.scrollIntoView({ block: 'start' })
          } else if (g === 'case' || g === 'theme') {
            if (
              innerWidth > 900 &&
              results.querySelector('.choose[aria-pressed=true]')?.getBoundingClientRect().bottom! <
                aside.getBoundingClientRect().top
            )
              aside.scrollTop = 0
          }
        },
        'choose',
      )
      action.disabled = blocked(g, item)
      if (action.disabled) action.title = 'Requires Custom case'
      action.setAttribute('aria-pressed', String(active))
      action.setAttribute('aria-label', 'Apply ' + item.title)
      const reference = item.patch.theme && photos[item.patch.theme]
      const previewBuild = item.id === 'custom' ? (drafts.get(g) ?? b) : b
      if (g === 'theme' && onlinePhotos && reference) {
        const img = element('img', 'thumb online')
        img.loading = 'lazy'
        img.alt = item.title + ' original product'
        img.referrerPolicy = 'no-referrer'
        img.onerror = () => img.replaceWith(thumbnail(g, item, previewBuild))
        img.src = reference.photo
        action.prepend(img)
      } else action.prepend(thumbnail(g, item, previewBuild))
      action.append(
        element(
          'small',
          '',
          action.disabled
            ? 'Requires Custom case'
            : item.description.replace(item.fields.Brand + ' · ', ''),
        ),
      )
      if (g === 'switch') action.append(element('small', 'source', item.fields.Source))
      entry.append(
        action,
        star(g, item, () => {
          showCards()
          results
            .querySelector<HTMLButtonElement>('[data-item="' + item.id + '"] .favorite')
            ?.focus({ preventScroll: true })
        }),
      )
      results.append(entry)
    }
    if (!ordered.length)
      results.append(
        element(
          'p',
          'empty-list',
          liked
            ? 'No matching favorites. Use the heart on a part to add it here.'
            : 'No parts match. Try another search or filter.',
        ),
      )
  }
  function makeFilters() {
    if (!page) return
    bar.replaceChildren()
    tabs.replaceChildren()
    const searchbox = element('input')
    searchbox.type = 'search'
    searchbox.placeholder = 'Search ' + labels[page].toLowerCase()
    searchbox.setAttribute('aria-label', 'Search catalog')
    searchbox.oninput = () => {
      search = searchbox.value
      showCards()
    }
    const only = button(
      'Favorites',
      Heart,
      () => {
        liked = !liked
        only.setAttribute('aria-pressed', String(liked))
        const editionFilter = tabs.querySelector<HTMLSelectElement>('[aria-label="Profile editions"]')
        if (editionFilter) editionFilter.disabled = liked
        showCards()
      },
      'only',
    )
    only.setAttribute('aria-pressed', 'false')
    bar.append(searchbox, only)
    const all = catalog(page, b)
    for (const field of Object.keys(all[0].fields)) {
      const filter = element('select')
      filter.setAttribute('aria-label', field)
      filter.append(new Option(field, ''))
      for (const name of new Set(all.map((a) => a.fields[field]).sort()))
        filter.append(new Option(name, name))
      filter.onchange = () => {
        filters.set(field, filter.value)
        showCards()
      }
      tabs.append(filter)
    }
    if (page === 'theme') {
      const editions = element('select')
      editions.setAttribute('aria-label', 'Profile editions')
      editions.append(new Option('Original profiles', 'original'))
      for (const [id, name] of Object.entries(profiles))
        editions.append(new Option(name + ' editions', id))
      editions.value = edition
      editions.onchange = () => {
        edition = editions.value as Build['edition']
        showCards()
      }
      const gallery = button(
        'Show original photos online',
        Images,
        () => {
          onlinePhotos = !onlinePhotos
          gallery.setAttribute('aria-pressed', String(onlinePhotos))
          gallery.querySelector('span')!.textContent = onlinePhotos
            ? 'Show local previews'
            : 'Show original photos online'
          showCards()
        },
        'gallery-mode',
      )
      gallery.setAttribute('aria-pressed', 'false')
      tabs.append(editions, gallery)
    }
  }
  function renderEditor() {
    editor.replaceChildren()
    if (page && b.kit !== 'custom' && (locked(page) || page === 'switch')) {
      editor.append(lockNote())
      if (locked(page)) return
    }
    if (page === 'theme' && b.capMode === 'custom') {
      selectPart('profile', 'Profile')
      selectPart('legends', 'Legends')
      editor.append(segment('material'))
      swatches({ alpha: 'Alphas', mod: 'Modifiers', accent: 'Accents' })
    } else if (page === 'case' && finishes[b.kit]) {
      const label = element('div', 'finish-label')
      const note = element('small', 'finish-note')
      const row = element('div', 'finish-row')
      row.setAttribute('role', 'group')
      row.setAttribute('aria-label', 'Case finish')
      const refresh = () => {
        const f = selectedFinish(b.kit, b.finish)!
        label.textContent = f.name
        note.textContent =
          (f.glass === 'mirror'
            ? 'Mirrored glass · '
            : f.glass === 'gradient'
              ? 'Gradient glass · '
              : b.kit.endsWith('cu')
                ? 'Copper base · '
                : '') + 'Estimated color'
        for (const btn of row.querySelectorAll('button'))
          btn.setAttribute('aria-pressed', String(btn.dataset.finish === f.id))
      }
      for (const f of finishes[b.kit]) {
        const pick = element('button', 'finish-pick')
        pick.dataset.finish = f.id
        pick.title = f.name
        pick.setAttribute('aria-label', f.name)
        const color = element('span')
        color.style.backgroundColor = f.shell
        pick.append(color)
        pick.onclick = () => {
          update({ finish: f.id })
          refresh()
        }
        row.append(pick)
      }
      refresh()
      editor.append(label, row, note)
    } else if (page === 'case' && b.kit === 'custom') {
      const base = element('label', 'part-control', 'Material')
      const list = element('select')
      list.setAttribute('aria-label', 'Case material')
      for (const [id, [name]] of Object.entries(cases)) list.append(new Option(name, id))
      list.value = b.case
      list.onchange = () => {
        update({ case: list.value as Build['case'], shell: '' })
        renderEditor()
      }
      base.append(list)
      editor.append(base)
      selectPart('rim', 'Case profile')
      swatches({ shell: 'Shell', weight: 'Weight', inlay: 'Inlay 1', stripe: 'Inlay 2' })
    } else if (page === 'hardware') {
      const title = (name: string) => editor.append(element('h3', 'subhead', name))
      title('Structure')
      selectPart('plate', 'Plate')
      selectPart('mount', 'Mount')
      selectPart('pcbGauge', 'PCB thickness')
      selectPart('pcbFinish', 'PCB finish')
      title('Acoustics')
      editor.append(segment('foam'))
      selectPart('film', 'Switch pads')
      selectPart('lining', 'Case lining')
      selectPart('tape', 'Tape mod')
      title('Switches & stabilizers')
      selectPart('spring', 'Spring')
      selectPart('stabilizer', 'Stabilizers')
      selectPart('wire', 'Wire')
      title('Lighting')
      selectPart('lighting', 'Lighting')
      swatches({ light: 'Glow color' })
    } else if (page === 'sound') {
      if (typeof AudioContext === 'undefined')
        editor.append(element('p', 'caption', 'Basic audio mode. Tone filters require Web Audio.'))
      for (const id of ['volume', 'lube', 'pitch', 'brightness', 'depth', 'gain'] as const)
        editor.append(range(id))
      editor.append(
        button(
          'Reset tuning',
          RotateCcw,
          () => {
            update(take(defaults, tuning))
            renderEditor()
          },
          'secondary',
        ),
      )
    }
  }
  stage.addEventListener('capfocus', (event) => {
    const select = content.querySelector<HTMLSelectElement>('.cap-choices')
    const inspect = content.querySelector<HTMLButtonElement>('.inspect-cap')
    if (!select || !inspect) return
    const code = (event as CustomEvent<string>).detail
    inspect.setAttribute('aria-pressed', String(!!code))
    inspect.querySelector('span')!.textContent = code ? 'View keyboard' : 'Inspect keycap'
    select.hidden = !code
    if (code) select.value = code
  })
  function showPage() {
    closePanel()
    clear()
    stopDemo()
    const slug = location.hash.slice(2)
    page = (Object.keys(routes) as Section[]).find((g) => routes[g] === slug)
    document.body.classList.toggle('editing', !!page)
    strip.hidden = aside.hidden = selection.hidden = !page
    dock.hidden = !!page

    document.title = page ? labels[page] + ' · Keyfac' : 'Keyfac | Keyboard Studio'
    pageLinks
      .querySelectorAll('a')
      .forEach((a) => a.setAttribute('aria-current', a.hash === location.hash ? 'page' : 'false'))
    if (!page) {
      if (document.querySelector('#view [aria-pressed=true][title="Inspect switch"]'))
        document.querySelector<HTMLButtonElement>('#view [title="Reset view"]')?.click()
      aside.replaceChildren()
      selection.replaceChildren()
      window.scrollTo(0, 0)
      return
    }
    filters.clear()
    search = ''
    onlinePhotos = false
    liked = false
    edition = page === 'theme' ? b.edition : 'original'
    heading.replaceChildren(element('h2', '', labels[page]), element('small'))
    const editable = page === 'hardware' || page === 'sound'
    const caption = element(
      'p',
      'catalog-note',
      locked(page)
        ? 'The case defines the layout and internal assembly.'
        : page === 'hardware'
          ? 'PCB sensors follow the switch. Preview parts in Exploded view.'
          : page === 'sound'
            ? 'Play a phrase or type to compare settings.'
            : page === 'case'
              ? 'A kit loads its native size. Choose Custom case for free editing.'
              : page === 'theme'
                ? 'Choose Custom keycaps to edit. In 3D, type or select a key to inspect its shape and print.'
                : page === 'switch'
                  ? 'Select a switch to hear it. Modeled sounds use adjusted recordings.'
                  : 'Choose a layout for your custom case.',
    )
    content.replaceChildren(heading, caption)
    if (page === 'theme') {
      const inspect = button(
        'Inspect keycap',
        Layers,
        () => document.querySelector<HTMLButtonElement>('#view [title="Inspect keycap"]')?.click(),
        'secondary inspect-cap',
      )
      const tools = element('div', 'cap-mode')
      const select = element('select', 'cap-choices')
      select.hidden = true
      select.setAttribute('aria-label', 'Key to inspect')
      for (const k of dimensions(b).board.keys) {
        const name =
          k.code.startsWith('Key') || k.code.startsWith('Digit')
            ? k.label
            : k.code.replace(/([a-z])([A-Z])/g, '$1 $2')
        select.append(new Option(name + ' · ' + k.w + 'u' + (k.h > 1 ? ' × ' + k.h + 'u' : ''), k.code))
      }
      select.onchange = () => {
        document
          .querySelector('#scene')
          ?.dispatchEvent(new CustomEvent('inspectkey', { detail: select.value }))
        select.blur()
      }
      tools.append(inspect, select)
      content.append(tools)
    }
    if (!editable && !locked(page)) content.append(bar, tabs)
    content.append(editor)
    if (editable && !locked(page)) content.append(element('h3', 'subhead', 'Presets'), bar)
    content.append(results)
    aside.replaceChildren(content)
    makeFilters()
    renderEditor()
    renderSelection()
    showCards()
    aside.scrollTop = 0
    window.scrollTo(0, 0)
    if (page === 'hardware')
      document.querySelector<HTMLButtonElement>('#view [title="Exploded view"]')?.click()
    else document.querySelector<HTMLButtonElement>('#view [title="Reset view"]')?.click()
  }
  window.addEventListener('hashchange', showPage)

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
    panel.scrollLeft = 0
    if (locked(group)) {
      const link = element('a', 'browse', 'View ' + labels[group].toLowerCase())
      link.href = '#/' + routes[group]
      panel.append(link, lockNote())
    } else quick(group)
    if (focus) panel.querySelector<HTMLElement>('a.browse')?.focus({ preventScroll: true })
  }
  function locked(g: Section) {
    return b.kit !== 'custom' && (g === 'layout' || g === 'hardware')
  }
  function blocked(g: Section, i: Item) {
    return locked(g) || (b.kit !== 'custom' && !!i.patch.switch && !compatible(i.patch.switch))
  }
  function lockNote() {
    const note = element('div', 'lock-note')
    note.append(
      element(
        'span',
        '',
        partName('case', b) +
          ' · ' +
          dimensions(b).board.keys.length +
          ' keys · ' +
          parts.plate[b.plate] +
          ' · ' +
          parts.mount[b.mount] +
          ' · MX only',
      ),
      button(
        'Use Custom case',
        null,
        () => {
          closePanel()
          applyItem('case', catalog('case', b)[0])
          if (page) showPage()
        },
        'unlock',
      ),
    )
    return note
  }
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
    dialog.classList.remove('photo-modal')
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
        'Six switches use recording banks. Additional modeled switches adapt those recordings with pitch and EQ. Case and key size change pitch and tone. Foam and lube soften highs and shorten the tail. Keycap colors affect appearance only.',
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
        'Open Parts to browse the full catalogs. Mark favorites with a heart. Hot picks reflect repeated selections here, with starter suggestions until then. Select Custom keycaps or Custom case for free editing. Drag to orbit the workspace. Open Switch to inspect a switch in 3D.',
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
          partName('case', item.build) +
            ' / ' +
            partName('switch', item.build) +
            ' / ' +
            layouts[item.build.layout] +
            ' / ' +
            partName('theme', item.build),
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
  const browse = button('Parts', LayoutGrid, () => (location.hash = '#/case'), 'secondary parts-btn')
  browse.setAttribute('aria-label', 'Parts')
  nav.append(
    browse,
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
    for (const [key, trigger] of triggers) {
      const value = partName(key, b)
      trigger.querySelector('strong')!.textContent = value
      trigger.title = groups[key] + ' · ' + value
      const item = catalog(key, b, b.edition).find((i) => i.id === activeId(key, b))
      if (item && key !== 'sound') {
        const part = trigger.querySelector<HTMLElement>('.part')!
        if (part.dataset.preview !== item.id || item.id === 'custom') {
          part.dataset.preview = item.id
          part.replaceChildren(thumbnail(key, item, b))
        }
      } else if (key === 'hardware') {
        const part = trigger.querySelector<HTMLElement>('.part')!
        part.dataset.preview = 'stock'
        part.replaceChildren(createElement(Layers))
      }
    }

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
    const compact = editor.querySelector<HTMLInputElement>('input[aria-label="Volume"]')
    if (compact) {
      compact.value = String(b.volume)
      compact.style.setProperty('--fill', b.volume + '%')
      compact.closest('label')!.querySelector('output')!.textContent = b.volume + '%'
    }
  }
  keepDraft()
  sync()
  showPage()
  return tell
}
