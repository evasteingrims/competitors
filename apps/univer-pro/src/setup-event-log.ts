import type { FUniver } from '@univerjs/presets'

export function setupEventLog(univerAPI: FUniver) {
  const panel = document.getElementById('event-log')!
  const list = document.getElementById('event-log-list')!
  let paused = false
  let count = 0

  document.getElementById('event-log-clear')!.addEventListener('click', () => {
    list.innerHTML = ''
    count = 0
  })

  document.getElementById('event-log-pause')!.addEventListener('click', (e) => {
    paused = !paused
    ;(e.target as HTMLElement).textContent = paused ? 'Resume' : 'Pause'
  })

  function log(name: string, data: Record<string, unknown>) {
    if (paused) return
    count++

    const entry = document.createElement('div')
    entry.className = 'event-entry'

    const header = document.createElement('div')
    header.className = 'event-header'

    const badge = document.createElement('span')
    badge.className = 'event-badge'
    badge.textContent = String(count)

    const eventName = document.createElement('span')
    eventName.className = 'event-name'
    eventName.textContent = name

    const time = document.createElement('span')
    time.className = 'event-time'
    time.textContent = new Date().toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 })

    header.appendChild(badge)
    header.appendChild(eventName)
    header.appendChild(time)

    const body = document.createElement('pre')
    body.className = 'event-body'
    body.textContent = JSON.stringify(sanitize(data), null, 2)

    entry.appendChild(header)
    entry.appendChild(body)
    list.prepend(entry)

    // keep max 100 entries
    while (list.children.length > 100) {
      list.removeChild(list.lastChild!)
    }
  }

  // strip unserializable objects for display
  function sanitize(obj: unknown, depth = 0): unknown {
    if (depth > 3) return '...'
    if (obj === null || obj === undefined) return obj
    if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') return obj
    if (Array.isArray(obj)) return obj.slice(0, 5).map(i => sanitize(i, depth + 1))
    if (typeof obj === 'object') {
      const keys = Object.keys(obj as object).slice(0, 10)
      const result: Record<string, unknown> = {}
      for (const k of keys) {
        try {
          result[k] = sanitize((obj as Record<string, unknown>)[k], depth + 1)
        } catch {
          result[k] = '[unserializable]'
        }
      }
      return result
    }
    return String(obj)
  }

  const E = univerAPI.Event

  univerAPI.addEvent(E.SheetValueChanged, (e) => log('SheetValueChanged', { effectedRanges: e.effectedRanges }))
  univerAPI.addEvent(E.SheetEditStarted, (e) => log('SheetEditStarted', { row: e.row, column: e.column }))
  univerAPI.addEvent(E.SheetEditChanging, (e) => log('SheetEditChanging', { row: e.row, column: e.column, value: e.value }))
  univerAPI.addEvent(E.SheetEditEnded, (e) => log('SheetEditEnded', { row: e.row, column: e.column, isConfirm: e.isConfirm }))
  univerAPI.addEvent(E.SelectionChanged, (e) => log('SelectionChanged', { selections: e.selections }))
  univerAPI.addEvent(E.CellClicked, (e) => log('CellClicked', { row: e.row, column: e.column }))
  univerAPI.addEvent(E.ActiveSheetChanged, (e) => log('ActiveSheetChanged', { sheet: e.activeSheet?.getSheetName?.() }))
  univerAPI.addEvent(E.Undo, (e) => log('Undo', { id: e.id }))
  univerAPI.addEvent(E.Redo, (e) => log('Redo', { id: e.id }))
  univerAPI.addEvent(E.SheetZoomChanged, (e) => log('SheetZoomChanged', { zoom: e.zoom }))
  univerAPI.addEvent(E.ClipboardPasted, (e) => log('ClipboardPasted', { text: e.text }))
}
