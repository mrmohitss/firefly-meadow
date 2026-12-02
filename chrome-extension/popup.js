const DEFAULTS = { enabled: true, season: 'christmas', opacity: 0.6, preview: -1 }
const $ = id => document.getElementById(id)

chrome.storage.sync.get(DEFAULTS, s => {
  $('enabled').checked = s.enabled
  $('season').value = s.season
  $('opacity').value = String(s.opacity)
  $('live').checked = s.preview < 0
  $('preview').value = String(s.preview < 0 ? 50 : s.preview)
  $('preview').disabled = s.preview < 0
  $('previewValue').textContent = s.preview < 0 ? 'live' : `${s.preview}%`
})

$('enabled').addEventListener('change', e => chrome.storage.sync.set({ enabled: e.target.checked }))
$('season').addEventListener('change', e => chrome.storage.sync.set({ season: e.target.value }))
$('opacity').addEventListener('input', e => chrome.storage.sync.set({ opacity: Number(e.target.value) }))

$('live').addEventListener('change', e => {
  const live = e.target.checked
  $('preview').disabled = live
  const preview = live ? -1 : Number($('preview').value)
  $('previewValue').textContent = live ? 'live' : `${preview}%`
  chrome.storage.sync.set({ preview })
})

$('preview').addEventListener('input', e => {
  const preview = Number(e.target.value)
  $('previewValue').textContent = `${preview}%`
  chrome.storage.sync.set({ preview })
})

// Ask the claude.ai tab how full its conversation looks.
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab?.id) return
  chrome.tabs.sendMessage(tab.id, { type: 'ffm-fill' }, reply => {
    $('fill').textContent = chrome.runtime.lastError || !reply ? 'n/a (open a claude.ai chat)' : `${reply.fill}%`
  })
})
