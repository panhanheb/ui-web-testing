/** Arrow keys, Home and End move between the tabs of the surrounding tablist. */
export function moveTab(event: KeyboardEvent) {
  const current = (event.target as Element).closest<HTMLElement>('[role=tab]')
  const tabs = Array.from(current?.closest('[role=tablist]')?.querySelectorAll<HTMLElement>('[role=tab]') ?? [])
  if (!current || !tabs.length) return
  const index = tabs.indexOf(current)
  const next = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  tabs[next]?.focus()
  tabs[next]?.click()
}
