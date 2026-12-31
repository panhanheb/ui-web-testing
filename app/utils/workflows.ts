import {
  Accessibility, ArrowDownUp, BookOpen, CircleHelp, CirclePlay, ClipboardList,
  Component, Crop, FlaskConical, Folder, GitBranch, GitPullRequest, Image,
  Layers, ListOrdered, ListTodo, MapPin, Package, Palette, Smartphone, Tag,
} from '@lucide/vue'

const files = import.meta.glob<string>('../rules/*.md', { query: '?raw', import: 'default', eager: true })

interface WorkflowScreen {
  icon: typeof Smartphone
  /** Title of the sample app screen. Also names its states, such as OrdersLoaded. */
  screen: string
  /** The color of the sample app. White text must be readable on it. */
  tone: string
  /** The bottom menu. The first entry opens the screen in WorkflowScreen.vue, the others a list. */
  tabs: { label: string, icon: typeof Smartphone, rows?: { title: string, detail: string, status: string }[] }[]
  empty: string
  error: string
}

// The sample app, by rule file. The loaded screens are in WorkflowScreen.vue and the rules in app/rules.
const screens: Record<string, WorkflowScreen> = {
  'requirements-analysis': {
    icon: ClipboardList, tone: '#93307f', screen: 'Stories',
    tabs: [
      { label: 'Story', icon: BookOpen },
      { label: 'Backlog', icon: ListTodo, rows: [
        { title: 'Change my address', detail: '3 acceptance criteria', status: 'Ready' },
        { title: 'Order again', detail: '2 acceptance criteria', status: 'Ready' },
        { title: 'Rate a courier', detail: 'Needs criteria', status: 'Draft' },
      ] },
      { label: 'Questions', icon: CircleHelp, rows: [
        { title: 'Can I cancel late?', detail: 'Ask the shop owner', status: 'Open' },
        { title: 'Show courier phone?', detail: 'Only during delivery', status: 'Answered' },
      ] },
    ],
    empty: 'Stories you write will show up here.', error: 'The stories could not be loaded.',
  },
  'flutter-development': {
    icon: Smartphone, tone: '#0b63b8', screen: 'Orders',
    tabs: [
      { label: 'Track', icon: MapPin },
      { label: 'Orders', icon: Package, rows: [
        { title: 'Order 1042', detail: '2 items to Phnom Penh', status: 'On the way' },
        { title: 'Order 1041', detail: '1 item to Siem Reap', status: 'Delivered' },
        { title: 'Order 1038', detail: '3 items to Battambang', status: 'Delivered' },
      ] },
      { label: 'Offers', icon: Tag, rows: [
        { title: 'Free delivery', detail: 'On your next order', status: 'New' },
        { title: 'Lunch set', detail: 'Weekdays until 14:00', status: 'Active' },
      ] },
    ],
    empty: 'Your orders will show up here.', error: 'Check your connection and try again.',
  },
  'clean-architecture': {
    icon: Layers, tone: '#5a40c9', screen: 'Layers',
    tabs: [
      { label: 'Layers', icon: Layers },
      { label: 'Tests', icon: FlaskConical, rows: [
        { title: 'get_orders_test', detail: 'Domain', status: 'Passed' },
        { title: 'orders_cubit_test', detail: 'Presentation', status: 'Passed' },
        { title: 'orders_api_test', detail: 'Data', status: 'Passed' },
      ] },
      { label: 'Imports', icon: ArrowDownUp, rows: [
        { title: 'Presentation', detail: 'Uses Domain', status: 'Allowed' },
        { title: 'Data', detail: 'Uses Domain', status: 'Allowed' },
        { title: 'Domain', detail: 'Uses neither', status: 'Allowed' },
      ] },
    ],
    empty: 'This feature has no layers yet.', error: 'The data layer did not answer.',
  },
  'ui-ux-design': {
    icon: Palette, tone: '#b3286b', screen: 'Theme',
    tabs: [
      { label: 'Theme', icon: Palette },
      { label: 'Parts', icon: Component, rows: [
        { title: 'Order card', detail: 'Image, text and button', status: 'Ready' },
        { title: 'Main button', detail: '48 by 48 touch target', status: 'Ready' },
        { title: 'Status label', detail: 'Text and color', status: 'Review' },
      ] },
      { label: 'Checks', icon: Accessibility, rows: [
        { title: 'Small screens', detail: '320 pixels wide', status: 'Passed' },
        { title: 'Large text', detail: 'Twice the normal size', status: 'Passed' },
        { title: 'Less motion', detail: 'Follows the system', status: 'Passed' },
      ] },
    ],
    empty: 'Colors and components will show up here.', error: 'The theme could not be loaded.',
  },
  'image-processing': {
    icon: Image, tone: '#0a6a78', screen: 'Photos',
    tabs: [
      { label: 'Edit', icon: Crop },
      { label: 'Steps', icon: ListOrdered, rows: [
        { title: 'Resize', detail: '1280 pixels wide', status: 'Done' },
        { title: 'Crop', detail: 'Around the subject', status: 'Done' },
        { title: 'Save', detail: 'As a new file', status: 'Next' },
      ] },
      { label: 'Files', icon: Folder, rows: [
        { title: 'courier.jpg', detail: 'Original', status: 'Kept' },
        { title: 'courier-crop.jpg', detail: 'Cropped copy', status: 'New' },
      ] },
    ],
    empty: 'Take a photo to get started.', error: 'This photo could not be read.',
  },
  'github-workflows': {
    icon: GitPullRequest, tone: '#1a7037', screen: 'Checks',
    tabs: [
      { label: 'Request', icon: GitPullRequest },
      { label: 'Branches', icon: GitBranch, rows: [
        { title: 'main', detail: 'Protected', status: 'Default' },
        { title: 'feature/orders', detail: 'Orders screen', status: 'Open' },
        { title: 'fix/login', detail: 'Login message', status: 'Merged' },
      ] },
      { label: 'Runs', icon: CirclePlay, rows: [
        { title: 'checks', detail: 'feature/orders', status: 'Passed' },
        { title: 'checks', detail: 'fix/login', status: 'Passed' },
        { title: 'release', detail: 'main', status: 'Waiting' },
      ] },
    ],
    empty: 'Open a pull request to run checks.', error: 'The checks could not be loaded.',
  },
}

/** The workflows in Nheb-Panha.md that have a rule file named after them. */
export const workflows = creator.skills.entries.flatMap(({ label = '', description }) => {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const source = files[`../rules/${id}.md`]?.replaceAll('\r\n', '\n').trim()
  const screen = screens[id]
  if (!source || !screen) return []
  return [{ id, label, description, source, rule: source.match(/^- (.+)$/m)?.[1], ...screen }]
})

export type MarkdownBlock =
  | { kind: 'h1', text: string } | { kind: 'h2', text: string } | { kind: 'p', text: string } | { kind: 'quote', text: string }
  | { kind: 'list', lines: string[] } | { kind: 'code', lines: string[], prose: boolean }

/** Read the small part of Markdown that the rule files use. */
export function markdownBlocks(source: string) {
  const blocks: MarkdownBlock[] = []
  let code: string[] | undefined
  let prose = false
  for (const line of source.split('\n')) {
    if (line.startsWith('```')) {
      if (code) blocks.push({ kind: 'code', lines: code, prose })
      else prose = line === '```md'
      code = code ? undefined : []
    } else if (code) code.push(line)
    else if (line.startsWith('- ')) {
      const last = blocks.at(-1)
      if (last?.kind === 'list') last.lines.push(line.slice(2))
      else blocks.push({ kind: 'list', lines: [line.slice(2)] })
    } else if (line.startsWith('## ')) blocks.push({ kind: 'h2', text: line.slice(3) })
    else if (line.startsWith('# ')) blocks.push({ kind: 'h1', text: line.slice(2) })
    else if (line.startsWith('> ')) blocks.push({ kind: 'quote', text: line.slice(2) })
    else if (line) blocks.push({ kind: 'p', text: line })
  }
  return blocks
}
