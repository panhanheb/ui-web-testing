<script lang="ts">
/** The drawing uses x to the lower right, y to the lower left and z up. */
type Point = [number, number, number]
const flat = ([x, y, z]: Point) => [(x - y) * .866, (x + y) / 2 - z].map(n => n.toFixed(1)).join(' ')
const shape = (...points: Point[]) => `M${points.map(flat).join('L')}Z`
const side = 132
const height = 50
const gapX = 22
const gapY = 48

function place(index: number, columns: number) {
  const x = index % columns * (side + gapX)
  const y = Math.floor(index / columns) * (side + gapY)
  const [X, Y] = [x + side, y + side]
  return {
    top: shape([x, y, height], [X, y, height], [X, Y, height], [x, Y, height]),
    left: shape([x, Y, 0], [X, Y, 0], [X, Y, height], [x, Y, height]),
    right: shape([X, y, 0], [X, Y, 0], [X, Y, height], [X, y, height]),
    seat: shape([x - 6, y - 6, 0], [X + 6, y - 6, 0], [X + 6, Y + 6, 0], [x - 6, Y + 6, 0]),
    /** Lay a 100 by 100 picture on the lid, and text on the side that faces the lower left. */
    lid: `matrix(${[.866, .5, -.866, .5].map(n => n * side / 100).join()},${flat([x, y, height]).replace(' ', ',')})`,
    label: `matrix(.866,.5,0,1,${flat([x, Y, height]).replace(' ', ',')})`,
  }
}
</script>

<script setup lang="ts">
const props = defineProps<{ names: string[], hovered?: string }>()
/** The list beside the drawing offers the same choice to keyboards and screen readers. */
const selected = defineModel<string>({ required: true })
const columns = computed(() => Math.ceil(props.names.length / 2))
const boxes = computed(() => props.names.map((name, i) => ({ name, lines: name.split(/(?<=_)/), ...place(i, columns.value) })))
const size = computed(() => [columns.value * (side + gapX) - gapX, 2 * side + gapY] as const)
const floor = computed(() => {
  const [w, d] = size.value
  return shape([-24, -24, 0], [w + 24, -24, 0], [w + 24, d + 24, 0], [-24, d + 24, 0])
})
const view = computed(() => {
  const [w, d] = size.value
  return [-(d + 48) * .866 - 4, -94, (w + d + 96) * .866 + 8, (w + d) / 2 + 124].map(Math.round).join(' ')
})
</script>

<template>
  <svg class="boxes" :viewBox="view" aria-hidden="true">
    <path class="floor" :d="floor" />
    <g
      v-for="box in boxes" :key="box.name" class="box"
      :class="{ on: box.name === selected, hover: box.name === hovered }" @click="selected = box.name"
    >
      <title>{{ box.name }}</title>
      <path class="seat" :d="box.seat" />
      <g class="body">
        <path class="left" :d="box.left" /><path class="right" :d="box.right" /><path class="top" :d="box.top" />
        <text class="name" :transform="box.label"><tspan v-for="(part, i) in box.lines" :key="i" x="11" :y="28 + (i - (box.lines.length - 1) / 2) * 14">{{ part }}</tspan></text>
        <g class="art" :transform="box.lid">
          <!-- A code in a scanning frame. -->
          <template v-if="box.name === 'mobileapp_scanner'">
            <path d="M14 30V20a6 6 0 0 1 6-6h10M70 14h10a6 6 0 0 1 6 6v10M86 70v10a6 6 0 0 1-6 6H70M30 86H20a6 6 0 0 1-6-6V70" class="bold" />
            <path d="M28 28h15v15H28zM57 28h15v15H57zM28 57h15v15H28z" />
            <path d="M33 33h5v5h-5zM62 33h5v5h-5zM33 62h5v5h-5zM48 28h4v8h-4zM48 41h4v5h-4zM28 48h7v4h-7zM40 48h5v4h-5zM57 57h5v5h-5zM67 57h5v5h-5zM62 62h5v5h-5zM57 67h5v5h-5zM67 67h5v5h-5zM48 57h4v5h-4zM48 67h4v5h-4zM57 48h6v4h-6zM68 48h4v4h-4z" class="solid" />
            <path d="M10 50h80" class="bright" />
          </template>
          <!-- One app in three environments, with one of them on. -->
          <template v-else-if="box.name === 'typed_flavor_config'">
            <g v-for="(flavor, i) in ['dev', 'staging', 'prod']" :key="flavor" :transform="`translate(12 ${15 + i * 25})`">
              <rect width="76" height="20" rx="5" :class="{ plate: i === 2 }" />
              <text x="8" y="13.5">{{ flavor }}</text>
              <rect x="52" y="5" width="18" height="10" rx="5" :class="{ solid: i === 2 }" /><circle :cx="i === 2 ? 65 : 57" cy="10" r="3" :class="i === 2 ? 'cut' : 'solid'" />
            </g>
          </template>
          <!-- A bell and the message it announces. -->
          <template v-else-if="box.name === 'typed_fcm_config'">
            <path d="M34 46c5-5 5-10 5-17a11 11 0 0 1 22 0c0 7 0 12 5 17zM46 51a4.5 4.5 0 0 0 8 0" class="bold" />
            <circle cx="62" cy="19" r="6" class="spot" />
            <rect x="12" y="60" width="76" height="26" rx="6" class="plate" /><rect x="18" y="66" width="14" height="14" rx="4" class="solid" /><path d="M39 70h28M39 77h40" class="bold" />
          </template>
          <!-- A dialog with two buttons over a screen. -->
          <template v-else-if="box.name === 'dialog_smart'">
            <rect x="10" y="10" width="80" height="80" rx="8" /><path d="M10 22h80M18 16h.01M24 16h.01M30 16h.01" />
            <rect x="21" y="32" width="58" height="46" rx="7" class="plate" /><path d="M35 42h30M30 49h40M34 55h32" class="bold" />
            <rect x="27" y="62" width="21" height="10" rx="4" /><rect x="52" y="62" width="21" height="10" rx="4" class="spot" />
          </template>
          <!-- A month with one day picked. -->
          <template v-else-if="box.name === 'datetime_smart'">
            <rect x="12" y="16" width="76" height="72" rx="8" class="plate" /><path d="M12 34h76" /><path d="M31 10v12M69 10v12" class="bold" />
            <template v-for="row in 4" :key="row"><rect v-for="day in 6" :key="day" :x="8.5 + day * 11.5" :y="29 + row * 11.5" width="6.5" height="6.5" rx="1.5" :class="row === 3 && day === 4 ? 'spot' : 'solid'" /></template>
          </template>
          <!-- A text field being typed in, a checked one and a button. -->
          <template v-else-if="box.name === 'tapform_widget_components'">
            <rect x="12" y="14" width="76" height="20" rx="5" class="plate" /><path d="M20 24h22M47 19v10" class="bold" />
            <rect x="12" y="40" width="76" height="20" rx="5" /><path d="M20 50h34M71 50l4 4 7-8" class="bold" />
            <rect x="12" y="67" width="76" height="20" rx="6" class="spot" /><path d="M38 77h24" class="cut-line" />
          </template>
          <path v-else d="M42 0v100M58 0v100" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.boxes { display: block; width: 100%; height: auto; fill: none; stroke-width: 1.2; stroke-linejoin: round; stroke-linecap: round; }
.floor { fill: #0b0a09; stroke: #2e2620; }
.box { --edge: #6b5b4c; --draw: #ab9a88; --name: #d3c8bc; cursor: pointer; }
.body { transition: transform .38s cubic-bezier(.2, .8, .25, 1); }
.body path, .body rect, .body circle, .body text { transition: fill .2s, stroke .2s; }
.seat { fill: #080706; stroke: #2a231d; }
.top { fill: #1f1a16; stroke: var(--edge); }
.left { fill: #171310; stroke: var(--edge); }
.right { fill: #100d0b; stroke: var(--edge); }
.art { stroke: var(--draw); }
.art .bold { stroke-width: 2.4; }
.art .solid { fill: var(--draw); stroke: none; }
.art .plate { fill: #302720; }
.art .spot { fill: #dccfc0; stroke: none; }
.art .bright { stroke: #dccfc0; stroke-width: 2.4; }
.art .cut { fill: #1f1a16; stroke: none; }
.art .cut-line { stroke: #1f1a16; stroke-width: 3; }
text { fill: var(--name); stroke: none; font-weight: 640; }
.name { font-size: 13px; letter-spacing: .01em; }
.art text { fill: var(--draw); font-size: 10px; }
.box:is(:hover, .hover) { --edge: #a68c72; --draw: #dccab6; --name: white; }
.box:is(:hover, .hover) .body { transform: translateY(-6px); }
.box.on { --edge: #e6bd94; --draw: #f0d3b2; --name: white; }
.box.on .body { transform: translateY(-24px); }
.box.on .seat { fill: #e6bd9430; stroke: #e6bd94; }
.box.on .top { fill: #49341f; }
.box.on .left { fill: #372716; }
.box.on .right { fill: #261a0f; }
.box.on .art .plate { fill: #6e4f33; }
.box.on .art .spot { fill: white; }
.box.on .art .bright { stroke: white; }
.box.on .art .cut { fill: #49341f; }
.box.on .art .cut-line { stroke: #49341f; }
@media (prefers-reduced-motion: reduce) { .body, .body * { transition: none; } }
</style>
