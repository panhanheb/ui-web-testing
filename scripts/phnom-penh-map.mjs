// Draws the Phnom Penh street maps behind the team cards: node scripts/phnom-penh-map.mjs
// Map data © OpenStreetMap contributors (ODbL), so the page must keep its credit line.
// The download is kept in node_modules/.cache. Delete that file to fetch newer streets.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const size = 1040
/** Meters shown from one side of a map to the other. */
const across = 8400
/** The middle of each map. The point of interest sits a little north, above the name on the card. */
const areas = [
  { name: 'Wat Phnom and the riverside', lat: 11.5695, lon: 104.9225 },
  { name: 'Royal Palace and Independence Monument', lat: 11.5525, lon: 104.9305 },
  { name: 'Toul Kork', lat: 11.5695, lon: 104.8955 },
  { name: 'Olympic Stadium', lat: 11.5495, lon: 104.9095 },
  { name: 'Russian Market', lat: 11.5335, lon: 104.9155 },
  { name: 'Koh Pich and Chbar Ampov', lat: 11.5385, lon: 104.9425 },
  { name: 'Chroy Changvar', lat: 11.5865, lon: 104.9270 },
]
/** City light: brightest around the point of interest, darker toward the edges. */
const light = (id, center, middle, edge) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${size / 2}" cy="${size * .32}" r="${size * .62}">`
  + `<stop stop-color="${center}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${edge}"/></radialGradient>`
const cache = 'node_modules/.cache/phnom-penh.json'

async function download() {
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'))
  const box = '11.480,104.840,11.625,104.995'
  const query = `[out:json][timeout:90];(
    way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street)(_link)?$"](${box});
    way[natural=water](${box}); relation[natural=water](${box});
    nwr[tourism~"^(museum|attraction)$"][name](${box});
    nwr[amenity=marketplace][name](${box}); nwr[historic=monument][name](${box});
  );out geom qt;`
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: new URLSearchParams({ data: query }), headers: { 'user-agent': 'map-card-script/1.0' },
  })
  if (!response.ok) throw new Error(`OpenStreetMap answered ${response.status}. Try again in a minute.`)
  const { elements } = await response.json()
  mkdirSync('node_modules/.cache', { recursive: true })
  writeFileSync(cache, JSON.stringify(elements))
  return elements
}

/** Drops points that move a line by less than a pixel or so. */
function simplify(points, limit = 1.2) {
  if (points.length < 3) return points
  const [a, b] = [points[0], points.at(-1)]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  let far = 0
  let at = 0
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const distance = length ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length : Math.hypot(x - a[0], y - a[1])
    if (distance > far) [far, at] = [distance, i]
  }
  return far > limit ? [...simplify(points.slice(0, at + 1), limit).slice(0, -1), ...simplify(points.slice(at), limit)] : [a, b]
}
function path(points, close = '') {
  let [x, y] = points[0].map(Math.round)
  let d = `M${x} ${y}l`
  const steps = []
  for (const point of points.slice(1)) {
    const [nextX, nextY] = point.map(Math.round)
    if (nextX === x && nextY === y) continue
    steps.push(`${nextX - x} ${nextY - y}`)
    ;[x, y] = [nextX, nextY]
  }
  d += steps.join(' ').replaceAll(' -', '-')
  return steps.length ? d + close : ''
}
/** The banks of a big river come in pieces. Join them end to end into rings. */
function rings(parts) {
  const left = parts.map(part => [...part])
  const done = []
  const same = (a, b) => a.lat === b.lat && a.lon === b.lon
  while (left.length) {
    const ring = left.pop()
    for (let i = 0; i < left.length && !same(ring[0], ring.at(-1));) {
      const part = left[i]
      const end = ring.at(-1)
      if (same(part[0], end) || same(part.at(-1), end)) {
        ring.push(...(same(part[0], end) ? part : part.toReversed()).slice(1))
        left.splice(i, 1)
        i = 0
      }
      else i++
    }
    done.push(ring)
  }
  return done
}

const elements = await download()
mkdirSync('public/img/phnom-penh', { recursive: true })
areas.forEach(({ name, lat, lon }, index) => {
  const scale = size / across
  const project = p => [
    size / 2 + (p.lon - lon) * 111_320 * Math.cos(lat * Math.PI / 180) * scale,
    size / 2 - (p.lat - lat) * 110_600 * scale,
  ]
  const visible = points => points.some(([x, y]) => x > -20 && y > -20 && x < size + 20 && y < size + 20)
  const roads = { small: '', middle: '', large: '' }
  let water = ''
  const places = []
  for (const { type, tags = {}, geometry, members, bounds, lat, lon } of elements) {
    if (tags.highway && geometry) {
      const points = geometry.map(project)
      const road = tags.highway.replace('_link', '')
      const width = /motorway|trunk|primary/.test(road) ? 'large' : /secondary|tertiary/.test(road) ? 'middle' : 'small'
      if (visible(points)) roads[width] += path(simplify(points))
    }
    else if (tags.natural === 'water') {
      const banks = type === 'relation' ? rings(members.filter(member => member.geometry && member.role !== 'node').map(member => member.geometry)) : geometry ? [geometry] : []
      for (const bank of banks) {
        const points = bank.map(project)
        const xs = points.map(p => p[0])
        const ys = points.map(p => p[1])
        if (Math.min(...xs) < size && Math.max(...xs) > 0 && Math.min(...ys) < size && Math.max(...ys) > 0) water += path(simplify(points, 2), 'z')
      }
    }
    else if (tags.name) {
      const [x, y] = project(bounds ? { lat: (bounds.minlat + bounds.maxlat) / 2, lon: (bounds.minlon + bounds.maxlon) / 2 } : { lat, lon })
      // Neighbors closer than a dot would only make a blob.
      if (x > 14 && y > 14 && x < size - 14 && y < size - 14 && places.every(p => Math.hypot(p[0] - x, p[1] - y) > 30)) places.push([Math.round(x), Math.round(y)])
    }
  }
  const dots = places.map(([x, y]) => `M${x} ${y}h0`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round">`
    + `<defs>${light('main', '#ffe9a6', '#e9b765', '#8a6638')}${light('side', '#e2b866', '#6f6555', '#3d3e44')}${light('spark', '#ffdf8c', '#e0ad5500', '#e0ad5500')}`
    + `<path id="s" d="${roads.small}"/><path id="l" d="${roads.large}"/></defs>`
    + `<path fill="#070708" d="M0 0h${size}v${size}H0z"/><path fill="#1a1917" fill-rule="evenodd" d="${water}"/>`
    + `<use href="#s" stroke="#3d3e44"/><path stroke="url(#side)" stroke-width="1.7" d="${roads.middle}"/>`
    // Lit windows: short gold dashes along the small streets around the center.
    + `<use href="#s" stroke="url(#spark)" stroke-width="2.6" stroke-dasharray="1 8 3 13 0 6"/>`
    + `<g stroke="url(#main)"><use href="#l" stroke-opacity=".1" stroke-width="16"/><use href="#l" stroke-opacity=".22" stroke-width="8"/><use href="#l" stroke-width="3.6"/></g>`
    + `<path stroke="#ffd97f" stroke-opacity=".22" stroke-width="18" d="${dots}"/><path stroke="#ffe7ad" stroke-width="7.5" d="${dots}"/></svg>\n`
  writeFileSync(`public/img/phnom-penh/${index + 1}.svg`, svg)
  console.log(index + 1, name, `${Math.round(svg.length / 1024)} KB, ${places.length} places`)
})
