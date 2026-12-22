// Load a built plugin.js from standard input and register it against a small stand-in for Hermes Desktop.
// Byte comparisons cannot notice a plugin that fails to start. Usage: node check_plugin.mjs PLUGIN_ID THEMES < plugin.js
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const [id, count] = process.argv.slice(2)
const source = readFileSync(0, 'utf8')
const element = () => ({dataset: {}, style: {setProperty() {}, removeProperty() {}}, append() {}, remove() {}, setAttribute() {}, removeAttribute() {}, isConnected: false})
class Observer {observe() {} disconnect() {}}
const html = element()
Object.assign(globalThis, {
  document: {documentElement: html, createElement: element, head: element(), body: element(), hidden: false, querySelector: () => null, querySelectorAll: () => []},
  matchMedia: () => ({matches: false, addEventListener() {}, removeEventListener() {}}),
  MutationObserver: Observer, ResizeObserver: Observer, IntersectionObserver: Observer,
  requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  pluginSdk: {THEMES_AREA: 'themes', PALETTE_AREA: 'palette', requestTheme: name => {html.dataset.hermesTheme = name}, host: {}},
})
const imports = /^import \{([^}]+)\} from '@hermes\/plugin-sdk'$/gm
assert.equal([...source.matchAll(imports)].length, 1, 'Expected one SDK import')
const code = source.replace(imports, (_, names) => 'const {' + names.replace(/ as /g, ':') + '} = globalThis.pluginSdk')
const plugin = (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).default
assert.equal(plugin.id, id)
function start() {
  const entries = [], disposers = [], saved = new Map()
  plugin.register({
    register: entry => entries.push(entry),
    storage: {get: (k, fallback) => saved.has(k) ? saved.get(k) : fallback, set: (k, v) => saved.set(k, v)},
    onDispose: run => disposers.push(run),
  })
  return {entries, stop: () => disposers.forEach(run => run())}
}
const first = start(), themes = first.entries.filter(e => e.area === 'themes'), commands = first.entries.filter(e => e.area === 'palette')
assert.equal(themes.length, Number(count), 'Theme count')
assert.ok(commands.length > themes.length, 'Palette commands')
for (const list of [themes, commands]) assert.equal(new Set(list.map(e => e.id)).size, list.length, 'Duplicate id')
for (const theme of themes) assert.ok(theme.data.label && theme.data.colors.background && theme.data.darkColors.background, theme.id)
for (const command of commands) {assert.equal(typeof command.data.run, 'function', command.id); assert.ok(command.data.detail().length, command.id)}
first.stop()
// Start again with each theme already selected, as Desktop does after a restart.
for (const theme of themes) {
  html.dataset.hermesTheme = theme.data.name
  const run = start()
  assert.equal(run.entries.filter(e => e.area === 'palette' && e.id.includes('show-') && e.data.detail() === 'Active').length, 1, theme.id + ' is not active after a restart')
  run.stop()
}
