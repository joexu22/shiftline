// Shared keyboard guards. Typing in a field must not fire combat or walk keys.
export function typingInField(target) {
  if (!target) return false
  const tag = String(target.tagName ?? '').toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  if (target.isContentEditable) return true
  return !!target.closest?.('input, textarea, select, [contenteditable="true"]')
}

export function blocksHotkey(event) {
  if (!event) return false
  if (event.metaKey || event.ctrlKey || event.altKey) return true
  return typingInField(event.target)
}
