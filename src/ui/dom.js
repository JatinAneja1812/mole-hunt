export const $ = (id) => document.getElementById(id)

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export function render(html) {
  document.getElementById('app').innerHTML = html
}