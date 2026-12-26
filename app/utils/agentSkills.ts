export const skillRepository = 'panhanheb/myskill'

// Keep the command arguments local. Check the list with `npx skills add panhanheb/myskill --list`.
export const installableSkills = [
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
] as const
