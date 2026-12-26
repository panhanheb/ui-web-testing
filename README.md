# Nheb Panha

Professional profile built with Nuxt 4, Vue 3 and TypeScript. The homepage
and `/about` show the same profile.

[One-page PDF](docs/Nheb-Panha.pdf) · [Desktop preview](docs/nheb-panha.png) ·
[Mobile preview](docs/nheb-panha-mobile.png)

## Development

```sh
npm ci
npm run dev
```

Open the local URL printed by Nuxt, usually http://localhost:3000.

## Profile content

Update the creator profile in [`Nheb-Panha.md`](Nheb-Panha.md). Keep the
sections in order and preserve the list and table formats.
[`profile.ts`](app/utils/profile.ts) reads the Markdown at build time and
[`CreatorProfile.vue`](app/components/CreatorProfile.vue) renders the profile.

Team members come from the **Team** section of the Markdown; the role after the
dash is optional. To use a photo instead of a bot avatar, add it to `public/img/`
and map the name in `teamPhotos` in `CreatorProfile.vue`.

To add social links, put them after the role:
`_[Facebook](https://facebook.com/name) [X](https://x.com/name) [Telegram](https://t.me/name) [GitHub](https://github.com/name)_`. They open from the
round button on the team card, which uses [`liquid-gooey`](https://libraries.dev/gooey.html)
in [`SocialMenu.vue`](app/components/SocialMenu.vue). `npm run dev` also shows accounts
without a link; the published site hides them.

**Selected work** lists everyone's projects. End a work entry with `_by Name_`, using a name from the
**Team** section, to say whose it is. Agent skill entries share one card; other entries get their own.

The hero title, team cards and service cards use [`metal-fx`](https://libraries.dev/metal) through
[`MetalTitle.vue`](app/components/MetalTitle.vue) and
[`MetalSurface.vue`](app/components/MetalSurface.vue). The footer uses circular metal
rings around the social links. [`MetalInk.vue`](app/components/MetalInk.vue)
clips the moving reflections to the logo shapes. Visitors who prefer
reduced motion or lack WebGL2 see the static gradient and icons.

The hero uses a [Three.js particle background](docs/particles.md) in `orbit` mode. Its eight
modes, device limits and motion settings are configurable through Vue props.

The browser tab icon is an animated [`thinking-orbs`](https://libraries.dev/orbs.html)
orb in its `composing` state, drawn by [`orb-favicon.client.ts`](app/plugins/orb-favicon.client.ts).
It pauses while the tab is hidden. Visitors with reduced motion keep the still `favicon.svg`.

The 3D phone in front of the particles is drawn with CSS in
[`PhoneMockup.vue`](app/components/PhoneMockup.vue). It shows a made-up
delivery app in a frosted glass style, with sample content and public domain
pictures from Wikimedia Commons (`public/img/phone/`). The page scrolls by itself, follows the mouse, and stays still for visitors with reduced motion.

The **Selected work** and **View GitHub** buttons use
[`border-beam`](https://libraries.dev/beam.html). Both use the medium colorful
effect at 70% strength and respect reduced motion. The settings live in
[`BeamFrame.vue`](app/components/BeamFrame.vue).

The **AI agent skills** card, [`AgentSkills.vue`](app/components/AgentSkills.vue), shows four
skills by Nheb Panha beside four topics from Im Vannet's skill. Picking a skill shows the files to expect, an example prompt and a code sample. Edit them in
[`skillSamples.ts`](app/utils/skillSamples.ts) when the skills change. Work entries without a link show empty rows.
**Install skill** opens [`SkillInstaller.vue`](app/components/SkillInstaller.vue).
Visitors can review the selected skill on GitHub and copy a [Skills CLI](https://github.com/vercel-labs/skills)
command to run in their own terminal. The default targets Codex in the current project.
To refresh a list, run `npx skills add panhanheb/myskill --list` (or `MrVannet/skills`) and update
the IDs, titles and summaries in [`agentSkills.ts`](app/utils/agentSkills.ts).

The **Technical skills** table uses [`bot-avatars`](https://libraries.dev/bots.html).
Edit `skillBots` in `CreatorProfile.vue` to change the characters. The avatars
respect reduced motion and stay out of the printed profile.

The logo lists above that table are in [`TechHub.vue`](app/components/TechHub.vue). Each
list turns one step at a time through five visible places. To add a tool, save its SVG in
`public/img/tech/` and add it to `lists`, keeping both lists the same length. The logos
come from [Devicon](https://devicon.dev) (MIT). The left list moves up, the right list
moves down, and light runs from left to right through the phone. The lists pause on hover. Visitors with
reduced motion see every logo at once.

To refresh the PDF after editing the Markdown, open `/about`, use the browser's
Print command and save as A4 with browser headers and footers off.

## Checks and builds

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript and Vue templates |
| `npm run lint` | Lint the app and Nuxt configuration with Oxlint |
| `npm run build` | Build the production server |
| `npm run preview` | Preview the production build locally |
| `npm run generate` | Generate static files in `.output/public/` |
