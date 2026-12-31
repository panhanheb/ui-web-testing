export interface TeamPackage {
  /** The name on pub.dev. */
  name: string
  /** A name from the Team section of Nheb-Panha.md. */
  owner: string
  summary: string
  /** What to install, when it is more than the package itself. */
  install?: string
}

/** The packages in the list on the homepage, in order. Versions and scores come from pub.dev. */
export const teamPackages: TeamPackage[] = [
  {
    name: 'mobileapp_scanner', owner: 'Nheb Panha', install: 'mobileapp_scanner material_ui',
    summary: 'QR code and barcode scanning, with ready-made screens to restyle or replace.',
  },
  {
    name: 'typed_flavor_config', owner: 'Im Vannet',
    summary: 'Type-safe settings, feature flags and banners for each app environment.',
  },
  {
    name: 'typed_fcm_config', owner: 'Im Vannet',
    summary: 'Push notifications with Firebase: tokens, topics, permissions and safe navigation.',
  },
  {
    name: 'dialog_smart', owner: 'Im Vannet',
    summary: 'Dialogs, bottom sheets and shop components in iOS, Material 3 and other styles.',
  },
  {
    name: 'datetime_smart', owner: 'Im Vannet',
    summary: 'Date and time pickers, calendars, clocks and time zones, in English and Khmer.',
  },
  {
    name: 'tapform_widget_components', owner: 'Im Vannet',
    summary: 'Themeable buttons and text fields with validation and async actions.',
  },
]
