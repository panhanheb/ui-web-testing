/** Arrow keys (up and down in a vertical list), Home and End move between the tabs of the surrounding tablist. */
export function moveTab(event: KeyboardEvent) {
  const current = (event.target as Element).closest<HTMLElement>('[role=tab]')
  const tabs = Array.from(current?.closest('[role=tablist]')?.querySelectorAll<HTMLElement>('[role=tab]') ?? [])
  if (!current || !tabs.length) return
  const index = tabs.indexOf(current)
  const vertical = current.closest('[role=tablist]')?.getAttribute('aria-orientation') === 'vertical'
  const next = {
    [vertical ? 'ArrowDown' : 'ArrowRight']: (index + 1) % tabs.length,
    [vertical ? 'ArrowUp' : 'ArrowLeft']: (index - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  tabs[next]?.focus()
  tabs[next]?.click()
}
