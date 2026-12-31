import { readFile } from 'node:fs/promises'
import { siteUrl } from '#shared/utils/site'
import { readTeam } from '#shared/utils/team'
import { box, draw, ink, picture, readPhoto, svg, verified } from './draw'

/** The link picture of a team member: the map behind their card, their photo, name and role. */
export async function drawTeamCard(id: string) {
  const team = readTeam(await readFile('Nheb-Panha.md', 'utf8'))
  const index = team.findIndex(member => member.id === id)
  const member = team[index]
  if (!member) return
  const [map, photo] = await Promise.all([
    readFile(`public/img/phnom-penh/${index % 7 + 1}.svg`, 'utf8'),
    member.github ? readPhoto(member.github, 460) : null,
  ])
  const initials = member.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  const face = { width: 248, height: 248, borderRadius: 130, border: '5px solid #f6f6fa' }
  return draw({ position: 'relative', background: '#111119' },
    picture(svg(map), 650, { position: 'absolute', right: 0, top: -40 }),
    box({ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, backgroundImage: 'linear-gradient(90deg, #111119 46%, rgba(17,17,25,.1) 80%)' }),
    box({ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, backgroundImage: 'linear-gradient(0deg, #111119 12%, rgba(17,17,25,0) 65%)' }),
    box({ position: 'relative', flexDirection: 'column', width: 1200, padding: '52px 64px 46px' },
      photo
        ? picture(photo, 248, face)
        : box({ ...face, alignItems: 'center', justifyContent: 'center', color: '#c9bcff', background: '#232333', fontSize: 92, fontWeight: 600 }, initials),
      box({ alignItems: 'center', marginTop: 30, color: ink, fontSize: 80, fontWeight: 600, lineHeight: 1.1, letterSpacing: -2.6 },
        box({ marginRight: 20 }, member.name), picture(verified, 62)),
      box({ marginTop: 10, color: '#c9ccda', fontSize: 38 }, member.role),
      box({ alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
        box({ color: ink, fontSize: 27, fontWeight: 600 }, new URL(siteUrl).host),
        box({ fontSize: 17 }, 'Map © OpenStreetMap contributors'))))
}
