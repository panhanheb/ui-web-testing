interface SkillLibrary {
  repository: string
  /** Where each skill's folder is on GitHub, after the repository name. */
  folder: string
  skills: {
    id: string
    title: string
    summary: string
    /** Its SKILL.md, when it is not in `folder`. */
    url?: string
    /** The address for the install command, when the repository name is not enough. */
    source?: string
  }[]
}

// Keep the command arguments local. Check each list with `npx skills add <repository> --list`.
const myskill: SkillLibrary = { repository: 'panhanheb/myskill', folder: 'blob/main/skills', skills: [
  {
    id: 'flutter-development', title: 'Flutter development',
    summary: 'Build and test Flutter apps with Riverpod and Material 3.',
  },
  {
    id: 'image-processing', title: 'Image processing',
    summary: 'Resize, analyze and optimize images with Python or Node.js.',
  },
  {
    id: 'nuxt-development', title: 'Nuxt development',
    summary: 'Build Nuxt 4 pages, composables and server routes with Vue and TypeScript.',
  },
  {
    id: 'calm-portfolio-ui', title: 'Calm portfolio UI',
    summary: 'Style a Nuxt portfolio with Tailwind CSS, accessible colors and subtle motion.',
  },
  {
    id: 'portfolio-development', title: 'Portfolio development',
    summary: 'Plan case studies, improve accessibility and deploy a developer portfolio.',
  },
  {
    id: 'flutter-environment-flavors', title: 'Flutter environments and flavors',
    summary: 'Configure separate Flutter builds for testing, staging and production.',
  },
  {
    id: 'cpp-ai-development', title: 'C++ AI development',
    summary: 'Build C++ pipelines for computer vision and model inference.',
  },
  {
    id: 'rea-customer-app', title: 'REA customer app',
    summary: 'Maintain the screens, APIs and native features of the Red Ant Express Flutter app.',
  },
  {
    id: 'rea-scanner-ui', title: 'REA scanner UI',
    summary: 'Build and test QR scanner screens in the Red Ant Express customer app.',
  },
] }

// This collection has several authors. List only the skills by Im Vannet.
const vannetSkills: SkillLibrary = { repository: 'MrVannet/skills', folder: 'blob/master/.agents/skills/MrVannet', skills: [
  {
    id: 'flutter-project-structure', title: 'Flutter project structure',
    summary: 'Set up feature-first Flutter apps with BLoC, Dio and GoRouter.',
  },
] }

const skillLibraries = [myskill, vannetSkills]

export function findSkillLibrary(url?: string) {
  return skillLibraries.find(library => url === `https://github.com/${library.repository}`)
}

export function skillUrl(library: SkillLibrary, id: string) {
  return library.skills.find(skill => skill.id === id)?.url ?? `https://github.com/${library.repository}/${library.folder}/${id}/SKILL.md`
}

export type { SkillLibrary }
