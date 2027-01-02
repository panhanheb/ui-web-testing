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

## Admin page

`/admin` changes the profile, work, packages, team, services and skills without a deploy. Every save is a new row in the
Cloudflare D1 database `nheb-panha-site`, and the **History** tab brings back any of the last 50.
Until the first save, or when the database doesn't answer, the site shows the content in this repository.
**After the first save, edits to the files below no longer show on the site.** Use the admin page instead.

Setup, once:

1. Create the tables: `npx wrangler d1 execute nheb-panha-site --remote --file server/database/schema.sql`
2. In Cloudflare, open the Worker, then **Settings → Variables and Secrets**. Add two **Secrets**:
   `NUXT_ADMIN_EMAIL`, the email you log in with, and `NUXT_ADMIN_PASSWORD`, at least 12 characters.
   This repository is public, so never write them in a file here. Changing either one logs everyone out.

To try it on your computer, put `NUXT_ADMIN_EMAIL=...` and `NUXT_ADMIN_PASSWORD=...` in `.env`, which Git ignores, and run `npm run dev`. Saves then go to
`.data`, not to Cloudflare. A static copy from `npm run generate` has no admin page.

[`content.ts`](shared/utils/content.ts) has the rules for every field, used by the page and the server.
[`admin.ts`](server/utils/admin.ts) is the login and [`contentStore.ts`](server/utils/contentStore.ts) the database.
Link pictures are drawn during a build from the files in this repository. New or changed people show the main picture until they are
updated there too.

### Requests

Visitors send an agent skill from GitHub or a package from pub.dev with **Send a skill** and **Send a package** in the footer. It waits under **Requests** in `/admin`
and shows under **From the community** only after **Approve**. That section is hidden while it is empty. **Remove** takes it off again. Only the admin sees the sender's name and message.

**Verify a package** and **Verify a profile** ask for the blue tick in the same way. Nobody is verified by default, team members included. An approved team member gets the tick on their card and profile, and anyone else gets a card under **From the community**. An approved package gets
the tick wherever it is listed, or its own card when it is not listed yet. Link pictures never show the tick, because a build draws them. To show that something is theirs, people put `ui.nhebpanha.cyou` in the bio or website of their GitHub
profile. For a package that is the profile that owns its repository, as checked by pub.dev. Each request says **Owner confirmed** or **Owner not confirmed**; the admin decides.
Sending it again while it waits checks the profile again.

**Join the team** asks for a GitHub username, name and role, and uses the same GitHub check. After **Approve** that person is at the end of the team with their own profile and GitHub page, without the tick.
**Remove** takes them off again. To change their role, add links or give them projects, add them under **Team** with the same GitHub link: that entry then takes the place of the request.

The server reads the name and description from GitHub or pub.dev itself ([`requests.ts`](server/utils/requests.ts)). One address can send 8 in 15 minutes, and at most 100 can wait.
Approval checks a request once: its author can still change it later. After an update of this project, run step 1 above again to add the `requests` table.

## Profile content

These files hold the content from before the first save on the admin page.

Update the creator profile in [`Nheb-Panha.md`](Nheb-Panha.md). Keep the
sections in order and preserve the list and table formats.
[`profile.ts`](app/utils/profile.ts) reads the Markdown at build time and
[`CreatorProfile.vue`](app/components/CreatorProfile.vue) renders the profile.

Team members come from the **Team** section of the Markdown; the role after the
dash is optional. Pictures come from each person's GitHub link and change when they update their GitHub
profile. Nheb Panha's comes from `github` in `profile.ts`. Members without a picture get their initials.
[`TeamProfiles.vue`](app/components/TeamProfiles.vue) shows the cards. Clicking one opens that person's profile, which has
its own address, such as `/team/nheb-panha`. The street maps
behind the cards show seven parts of Phnom Penh; the brightest gold points are its markets, museums and monuments.
[`phnom-penh-map.mjs`](scripts/phnom-penh-map.mjs) draws them from OpenStreetMap into `public/img/phnom-penh`.
The hero uses one of them too. The map license requires the credit in the footer. `profiles` in `CreatorProfile.vue` fills it with their links and
their **Selected work**; `about`, `skills` and `location` are optional and shown only for Nheb Panha so far.

To add social links, put them after the role:
`_[Facebook](https://facebook.com/name) [X](https://x.com/name) [Telegram](https://t.me/name) [GitHub](https://github.com/name)_`. They show as
buttons in the profile.

The Telegram and Email buttons in the footer come from `contact` in
[`profile.ts`](app/utils/profile.ts). Leave one empty to hide its button.

When someone sends a link to the site, chat apps show `public/img/share.jpg`. [`share-image.html`](scripts/share-image.html)
is its design and says how to redraw it. The address of the site is set in [`site.ts`](shared/utils/site.ts).
Each GitHub page and team member has their own picture, such as `/share/panhanheb.png` and `/share/team/nheb-panha.png`.
The code in [`server/pictures`](server/pictures) draws them on every build, so deploy again to update their numbers. Restart the dev server after
adding a member. If GitHub doesn't answer during a build, that link shows `share.jpg`. Emoji in names come from [Twemoji](https://github.com/jdecked/twemoji) (CC BY 4.0).

**Selected work** lists everyone's projects. End a work entry with `_by Name_`, using a name from the
**Team** section, to say whose it is. Agent skill entries share one card; other entries get their own.

**Packages** lists the team's packages on pub.dev from [`packages.ts`](shared/utils/packages.ts). Add a line there to list
another one. [`PackageBoxes.vue`](app/components/PackageBoxes.vue) draws one box per package, and picking a box or a row shows
its details. Versions, scores, downloads, platforms and dates come from pub.dev and are at most about an hour old; a static build keeps the
ones from the day it was built.

The hero title uses [`metal-fx`](https://libraries.dev/metal) through
[`MetalTitle.vue`](app/components/MetalTitle.vue). Visitors who prefer
reduced motion or lack WebGL2 see plain white text.

The browser tab icon is [`favicon.svg`](public/favicon.svg). After changing it, raise the `v` number in
`nuxt.config.ts` so browsers drop the old one.

The 3D phone in the hero, modeled on an iPhone 17 Pro Max in Cosmic Orange, is drawn with CSS in
[`PhoneMockup.vue`](app/components/PhoneMockup.vue). It shows a made-up
delivery app in a frosted glass style, with sample content and public domain
pictures from Wikimedia Commons (`public/img/phone/`). In a ten-second loop, the page scrolls to an offer card, which lifts out of the
screen, reacts to a tap, confirms and docks again. The other cards make small moves in the same loop. The phone follows the mouse. The loop pauses offscreen.
Visitors with reduced motion see only the first frame.
The card lines up with its slot through the fixed heights at the top of `.scene`; change them together with the layout.

The **AI agent skills** cards, [`AgentSkills.vue`](app/components/AgentSkills.vue), list four
skills by Nheb Panha and four topics from Im Vannet's skill. Picking one updates the other cards: a skill, prompt and files workflow, the installer and a code sample. Edit them in
[`skillSamples.ts`](app/utils/skillSamples.ts) when the skills change. Work entries without a link show empty rows.
**Install skill** opens [`SkillInstaller.vue`](app/components/SkillInstaller.vue).
Visitors can review the selected skill on GitHub and copy a [Skills CLI](https://github.com/vercel-labs/skills)
command to run in their own terminal. The default targets Codex in the current project.
To refresh a list, run `npx skills add panhanheb/myskill --list` (or `MrVannet/skills`) and update
the IDs, titles and summaries in [`agentSkills.ts`](app/utils/agentSkills.ts).

The **Technical skills** board is [`TechBoard.vue`](app/components/TechBoard.vue). The stack of layers
and the rows beside it both come from the table in the Markdown, and only that table is printed. The layers open in turn
until someone points at a row or picks a layer. Edit `areaIcons`, `logos`, `stack` and `platforms` there to change the
icons, main tools and platform cards. To add a
logo, save its SVG in `public/img/tech/`. The logos come from [Devicon](https://devicon.dev) (MIT).

The `/skills` page shows the example rules in `app/rules/` in an editor,
[`RuleEditor.vue`](app/components/RuleEditor.vue). No page links to it. To add a file, add its name to the **AI coding workflows** list
in the Markdown, which only this page uses, and save a rule file named after it (`UI/UX design` is `ui-ux-design.md`).

The repository links, the GitHub icons of the team and the footer icon open a page such as `/github/panhanheb`, drawn by
[`GithubDashboard.vue`](app/components/GithubDashboard.vue), with links on to GitHub itself.
[`[user].get.ts`](server/api/github/%5Buser%5D.get.ts) reads the public profile and contribution calendar. With
`npm run build` the numbers refresh about every ten minutes. With `npm run generate` they are saved when the site is built, so
rebuild to update them. Add new accounts to [`githubUsers.ts`](shared/utils/githubUsers.ts). If GitHub refuses
the profile lookup, the page leaves out the bio and follower details. People without a GitHub bio get the first paragraph of their profile README instead.
Achievements come from the person's GitHub page. Ranks and the people ranked nearby come from [TopContributor](https://topcontributor.dev), a public leaderboard; people who aren't on it have no rank. To raise its limit, set `NUXT_GITHUB_TOKEN` to a token without any permissions.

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
