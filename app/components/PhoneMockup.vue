<script setup lang="ts">
import {
  Bike, Car, Check, Coins, Flower2, Heart, House, Inbox, MessageCircle, Package, Pill, ScanLine, ScrollText,
  Search, ShoppingBasket, ShoppingCart, Soup, Store, Ticket, TicketPercent, Wallet,
} from '@lucide/vue'

// A made-up delivery app with sample content, not a real product.
// The photos in public/img/phone are public domain, from Wikimedia Commons.
const actions = [
  { label: 'Favorites', icon: Heart },
  { label: 'Wallet', icon: Wallet },
  { label: 'Coins', icon: Coins },
  { label: 'Coupons', icon: TicketPercent },
]
const services = [
  { label: 'Food', icon: Soup },
  { label: 'Grocery', icon: ShoppingBasket },
  { label: 'Express', icon: Package },
  { label: 'Shop', icon: Store },
  { label: 'Taxi', icon: Car },
  { label: 'Booking', icon: Ticket },
  { label: 'Flower', icon: Flower2 },
  { label: 'Pharmacy', icon: Pill },
]
const offers = [
  { label: 'Free delivery', photo: 'delivery' },
  { label: 'Fresh food', photo: 'noodles' },
  { label: 'Groceries', photo: 'vegetables' },
]
const tabs = [
  { label: 'Home', icon: House },
  { label: 'Cart', icon: ShoppingCart },
  { label: 'Order', icon: ScrollText },
  { label: 'Inbox', icon: Inbox },
  { label: 'Search', icon: Search },
]
const scene = useTemplateRef('scene')
const phone = useTemplateRef('phone')
const onScreen = ref(true)

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver(([entry]) => { onScreen.value = entry?.isIntersecting ?? true })
  if (scene.value) observer.observe(scene.value)
  function tilt(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || motion.matches) return
    phone.value?.style.setProperty('--turn', `${(event.clientX / window.innerWidth - 0.5) * 26}deg`)
    phone.value?.style.setProperty('--lean', `${(0.5 - event.clientY / window.innerHeight) * 16}deg`)
  }
  window.addEventListener('pointermove', tilt, { passive: true })
  onBeforeUnmount(() => {
    window.removeEventListener('pointermove', tilt)
    observer.disconnect()
  })
})
</script>

<template>
  <div ref="scene" class="scene" :class="{ away: !onScreen }" aria-hidden="true">
    <div class="float">
      <div ref="phone" class="phone">
        <i v-for="layer in 12" :key="layer" class="edge" :style="{ '--layer': layer }" />
        <i class="key" /><i class="key camera-control" />
        <div class="screen">
          <div class="status">
            <span>9:41</span><i class="island" />
            <div class="network">
              <svg viewBox="0 0 18 12"><path d="M0 8h3v4H0zM5 5.5h3V12H5zM10 3h3v9h-3zM15 0h3v12h-3z" /></svg>
              <svg viewBox="0 0 18 13"><path d="M1.5 5a10.6 10.6 0 0 1 15 0M4.2 7.9a6.8 6.8 0 0 1 9.6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /><circle cx="9" cy="11" r="1.7" /></svg>
              <i class="battery" />
            </div>
          </div>
          <div class="list">
            <div class="feed">
              <div class="header">
                <div class="place">
                  <div><small>Your location</small><b>Phnom Penh</b></div>
                  <span class="logo"><Bike /></span>
                </div>
                <div class="search glass"><Search /><span>What would you like to eat?</span><ScanLine /></div>
                <div class="grid actions">
                  <div v-for="action in actions" :key="action.label"><component :is="action.icon" />{{ action.label }}</div>
                </div>
              </div>
              <div class="grid services glass">
                <div v-for="(service, i) in services" :key="service.label" :style="{ '--i': i }">
                  <span><component :is="service.icon" /></span>{{ service.label }}
                </div>
              </div>
              <div class="slot">
                <div class="banner meal"><div><small>This week</small><b>Tasty meals,<br>30% off</b><span class="use">Use offer</span></div><img src="/img/phone/burger.webp" alt=""></div>
              </div>
              <b class="label">Special Offers</b>
              <div class="offers">
                <div v-for="(offer, i) in offers" :key="offer.label" :style="{ '--i': i }"><img :src="`/img/phone/${offer.photo}.webp`" alt=""><span class="glass">{{ offer.label }}</span></div>
              </div>
              <b class="label">What’s New</b>
              <div class="banner ride"><div><small>Now available</small><b>Book a ride<br>in seconds</b></div><img src="/img/phone/taxi.webp" alt=""></div>
            </div>
          </div>
          <div class="tabs glass">
            <div v-for="tab in tabs" :key="tab.label"><component :is="tab.icon" />{{ tab.label }}</div>
          </div>
        </div>
        <!-- The screen clips its content, so this copy takes the card's place while it is out. -->
        <div class="banner lifted">
          <div><small>This week</small><b>Tasty meals,<br>30% off</b><span class="use">Use offer</span></div><img src="/img/phone/burger.webp" alt="">
          <div class="applied"><span><Check /></span><div><b>Offer applied</b><small>30% off your next meal</small></div></div>
          <i class="tap" />
        </div>
        <img class="parcel" src="/img/phone/parcel.webp" alt="">
        <div class="chat"><span class="glass"><MessageCircle /></span><b>Live Chat</b></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Every size is in em, so the phone scales with the space the hero gives it. */
.scene {
  /* Fixed heights let the lifted card line up with its slot in the page. */
  /* Whole pixels: browsers round borders down, which would shift the slot. */
  --bezel: round(down, .5em, 1px);
  --status: 3.1em;
  --header: 12.9em;
  --services: 11.7em;
  --scroll: 17em;
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  container-type: size;
  perspective: 1100px;
}
.float, .phone { transform-style: preserve-3d; }
.float { font-size: min(10px, 2cqh, 3.2cqw); animation: float 7s ease-in-out infinite; }
.phone {
  position: relative;
  /* iPhone 17 Pro Max: 78 by 163.4 mm and 8.75 mm thick, in Cosmic Orange. */
  width: 21.4em;
  height: 44.8em;
  color: #f4f4f8;
  line-height: 1.3;
  transform: rotateX(calc(8deg + var(--lean, 0deg))) rotateY(calc(-24deg + var(--turn, 0deg))) rotateZ(4deg);
  transition: transform .35s ease-out;
}
.edge, .screen { position: absolute; inset: 0; border-radius: 3.6em; }
.edge { inset: -.2em; border-radius: 3.8em; background: #d9703a; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: linear-gradient(115deg, #ffc09a, #e07a42 30% 70%, #ffb185); }
.edge:nth-child(2) { background: #f0935f; }
.edge:nth-child(n + 11) { background: #a94f22; }
/* The side button and Camera Control sit on the right side of the frame. */
.key {
  position: absolute;
  top: 12.4em;
  left: calc(100% + .26em);
  width: .9em;
  height: 5em;
  margin-left: -.45em;
  border-radius: .45em;
  background: linear-gradient(90deg, #f3a477, #c9622f);
  box-shadow: 0 0 0 .08em #8a3d18;
  transform: translateZ(-1.3em) rotateY(90deg);
}
.camera-control { top: 24.6em; height: 3.8em; background: linear-gradient(90deg, #a94f22, #c9622f); }
.screen {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: var(--bezel) solid #050508;
  color: #26262e;
  background:
    radial-gradient(circle at 95% 12%, #d42f3633, transparent 42%),
    radial-gradient(circle at 0 45%, #ff8a4c26, transparent 45%),
    radial-gradient(circle at 100% 72%, #d42f3626, transparent 48%),
    radial-gradient(circle at 10% 100%, #ff8a4c26, transparent 40%),
    white;
}
.phone small { display: block; font-size: .85em; opacity: .8; }
.phone b { font-weight: 700; letter-spacing: -.02em; }
.phone svg { width: 1.5em; height: 1.5em; }
/* Frosted panels: they blur whatever is behind them and catch light on the top edge. */
.glass {
  border: 1px solid #ffffffd9;
  background: linear-gradient(135deg, #ffffffb3, #ffffff66);
  box-shadow: 0 .4em 1.6em #5a14202e, 0 0 0 1px #5a14200f, inset 0 1px 0 white;
  -webkit-backdrop-filter: blur(10px) saturate(1.6);
  backdrop-filter: blur(10px) saturate(1.6);
}
.status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--status);
  padding: 1em 1.7em .7em;
  font-weight: 700;
}
.status span { font-size: 1.05em; }
.island { position: absolute; left: 50%; translate: -50% 0; width: 6em; height: 1.75em; border-radius: 1em; background: #050508; }
.network { display: flex; align-items: center; gap: .35em; margin-right: -.5em; }
.network svg { width: auto; height: .9em; fill: currentColor; }
.battery {
  position: relative;
  width: 2em;
  height: 1em;
  padding: .15em;
  border: .1em solid #26262e80;
  border-radius: .32em;
  background: linear-gradient(#26262e, #26262e) no-repeat 0 / 80% content-box;
}
.battery::after {
  content: '';
  position: absolute;
  left: calc(100% + .2em);
  top: 28%;
  width: .14em;
  height: 44%;
  border-radius: 0 .14em .14em 0;
  background: #26262e80;
}
/* One ten-second loop: scroll to the offer, lift it, tap it, confirm, dock it, scroll back. */
.list { flex: 1; min-height: 0; overflow: hidden; container-type: size; mask-image: linear-gradient(transparent, #000 1.4em); }
.feed { padding-bottom: 6em; animation: scroll 10s infinite; }
.header { height: var(--header); padding: 1em 1.1em 1.1em; }
.place { display: flex; align-items: end; justify-content: space-between; }
.place b { font-size: 1.25em; }
.logo { display: grid; place-items: center; width: 3.4em; height: 3.4em; border-radius: 1.1em; color: white; background: #d42f36; }
.phone .logo svg { width: 2.1em; height: 2.1em; }
.search {
  display: flex;
  align-items: center;
  gap: .5em;
  margin: .7em 0 .9em;
  padding: .7em .9em;
  border-radius: 2em;
  color: #6b6b76;
}
.search span { flex: 1; font-size: .95em; white-space: nowrap; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; }
.grid > div { display: grid; justify-items: center; gap: .35em; font-size: .9em; font-weight: 600; }
.services { height: var(--services); gap: 1em 0; margin: 0 1em 1em; padding: 1.1em .2em; border-radius: 1.6em; }
.services span { display: grid; place-items: center; width: 3em; height: 3em; border-radius: 1.1em; color: white; background: linear-gradient(135deg, #f0565b, #d42f36); box-shadow: 0 .3em .8em #d42f364d; }
.banner {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 8.6em;
  margin: 0 1em;
  padding: 0 1.3em;
  border: 1px solid #ffffff59;
  border-radius: 1.6em;
  color: white;
  background: linear-gradient(120deg, #e2323b, #ff9a4c);
}
.banner b { font-size: 1.45em; line-height: 1.2; white-space: nowrap; }
.banner div { position: relative; z-index: 1; }
.banner img { flex: none; width: 8em; margin-right: -.8em; filter: drop-shadow(0 .5em .5em #00000059); }
.use { display: block; width: max-content; margin-top: .55em; padding: .3em .9em; border-radius: 1em; color: #b3222a; background: white; font-size: .95em; font-weight: 700; }
.slot { margin: 0 1em; border-radius: 1.6em; background: #26262e0f; box-shadow: inset 0 .2em .7em #26262e2e; }
.slot .meal { margin: 0; animation: leave 10s infinite; }
.lifted {
  position: absolute;
  top: calc(var(--bezel) + var(--status) + var(--header) + var(--services) + 1em - var(--scroll));
  left: calc(var(--bezel) + 1em);
  right: calc(var(--bezel) + 1em);
  margin: 0;
  /* Let the confirmation cover the border too. */
  overflow: clip;
  overflow-clip-margin: border-box;
  opacity: 0;
  animation: lift 10s infinite;
}
/* A band of light across the glass while the card is out. */
.lifted::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, transparent 35%, #ffffff4d 50%, transparent 65%); transform: translateX(-100%); animation: shine 10s infinite; }
.lifted .use { animation: press 10s infinite; }
.banner .applied {
  position: absolute;
  z-index: 2;
  inset: -1px;
  display: flex;
  align-items: center;
  gap: 1em;
  padding: 0 1.3em;
  background: linear-gradient(120deg, #0b7a55, #14875f);
  clip-path: circle(0 at 4.5em 6.8em);
  animation: sweep 10s infinite;
}
.applied > span { flex: none; display: grid; place-items: center; width: 3.6em; height: 3.6em; border-radius: 50%; color: #0b7a55; background: white; animation: pop 10s infinite; }
.phone .applied svg { width: 2.1em; height: 2.1em; stroke-width: 3; }
.applied small { margin-top: .2em; white-space: nowrap; }
.tap { position: absolute; z-index: 3; left: 4.5em; top: 6.8em; width: 2.8em; height: 2.8em; margin: -1.4em; border: .15em solid white; border-radius: 50%; background: #26262e59; opacity: 0; animation: tap 10s infinite; }
.ride::before { content: ''; position: absolute; z-index: 1; inset: 0; background: linear-gradient(90deg, #1d1d28 25%, #1d1d2899 52%, transparent 80%); }
.ride img { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; object-fit: cover; filter: none; }
.label { display: block; margin: .9em .8em .55em; font-size: 1.25em; }
.offers { display: flex; gap: .8em; padding-left: 1em; }
.offers div { flex: none; position: relative; overflow: hidden; width: 7.8em; height: 7.8em; border-radius: 1.4em; font-size: .95em; font-weight: 600; }
.offers img { width: 100%; height: 100%; object-fit: cover; }
.offers span { position: absolute; inset: auto .4em .4em; padding: .3em 0; border-radius: 1em; text-align: center; font-size: .9em; background: #ffffffb3; }
.tabs {
  position: absolute;
  inset: auto .8em .8em;
  display: flex;
  justify-content: space-between;
  padding: .4em;
  border-radius: 2.4em;
}
.tabs > div { display: grid; justify-items: center; gap: .15em; font-size: .85em; font-weight: 600; }
.tabs > div { padding: .3em .55em; border-radius: 1.4em; }
.tabs > :first-child { background: #26262e1a; }
/* These sit in front of the glass to give the interface depth. */
.parcel, .chat { position: absolute; }
.parcel { left: -4em; bottom: 3.5em; width: 7.5em; filter: drop-shadow(0 .8em .8em #00000073); transform: translateZ(4.5em) rotate(-8deg); }
.chat { right: -2.6em; bottom: 10em; display: grid; justify-items: center; transform: translateZ(3em); }
.chat span {
  display: grid;
  place-items: center;
  width: 4.4em;
  height: 4.4em;
  border-radius: 50%;
  color: #26262e;
  background: linear-gradient(135deg, #fffffff2, #e4e4ebd9);
}
.phone .chat svg { width: 2.1em; height: 2.1em; }
.chat b { position: relative; z-index: 1; margin-top: -.8em; padding: .15em .5em; border-radius: .5em; color: white; background: #d42f36; font-size: .95em; }
/* The other cards move in the same loop. --i starts each one a little after the last. */
.services span { animation: hop 10s calc(var(--i) * 70ms) infinite; }
.offers div { animation: deal 10s calc(var(--i) * 120ms) infinite backwards; }
.offers img { animation: zoom 10s calc(var(--i) * 120ms) infinite backwards; }
.ride { animation: rise 10s infinite; }
.ride img { animation: drive 10s infinite; }
.lifted > img { animation: toss 10s infinite; }
.chat span { animation: nudge 10s infinite; }
@keyframes hop {
  0%, 1%, 7%, 100% { transform: none; }
  3.5% { transform: translateY(-.35em) scale(1.12); }
}
@keyframes deal {
  0%, 10%, 98%, 100% { transform: translateX(5em) rotate(5deg); animation-timing-function: cubic-bezier(.2, .8, .2, 1); }
  22%, 56%, 64%, 89% { transform: none; animation-timing-function: ease-in-out; }
  60% { transform: translateY(-.5em) scale(1.05); animation-timing-function: ease-in-out; }
}
@keyframes zoom {
  0%, 12%, 98%, 100% { transform: scale(1.25); }
  60%, 88% { transform: none; }
}
@keyframes rise {
  0%, 12%, 98%, 100% { transform: translateY(3em) scale(.94); animation-timing-function: cubic-bezier(.2, .8, .2, 1); }
  25%, 89% { transform: none; animation-timing-function: ease-in; }
}
@keyframes drive {
  0%, 12%, 98%, 100% { transform: scale(1.18) translateX(6%); }
  85% { transform: scale(1.18) translateX(-6%); }
}
@keyframes toss {
  0%, 27%, 41%, 100% { transform: none; }
  33% { transform: translateY(-.7em) rotate(-9deg) scale(1.1); }
  37% { transform: translateY(.1em) rotate(3deg); }
}
@keyframes nudge {
  0%, 68%, 76%, 100% { transform: none; }
  70% { transform: rotate(-10deg) scale(1.08); }
  72% { transform: rotate(9deg) scale(1.08); }
  74% { transform: rotate(-5deg); }
}
@keyframes scroll {
  0%, 8% { transform: none; animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  19%, 88% { transform: translateY(calc(var(--scroll) * -1)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  98%, 100% { transform: none; }
}
/* The card in the page and the lifted copy swap places while they overlap exactly. */
@keyframes leave {
  0%, 20.99%, 87%, 100% { opacity: 1; }
  21%, 86.99% { opacity: 0; }
}
@keyframes lift {
  0%, 20.99% { opacity: 0; transform: none; }
  21%, 22% { opacity: 1; transform: none; box-shadow: 0 0 0 #0000; animation-timing-function: cubic-bezier(.3, 0, .1, 1); }
  34% { opacity: 1; transform: translate3d(-1em, -1.4em, 9em) rotateY(9deg) rotateZ(-2deg); box-shadow: 0 3em 3em -1em #0006; animation-timing-function: ease-in-out; }
  67% { opacity: 1; transform: translate3d(-1em, -2em, 10em) rotateY(5deg) rotateZ(-1deg); box-shadow: 0 3.4em 3.4em -1em #0006; animation-timing-function: cubic-bezier(.5, 0, .15, 1); }
  79%, 86.99% { opacity: 1; transform: none; box-shadow: 0 0 0 #0000; }
  87%, 100% { opacity: 0; transform: none; }
}
@keyframes shine {
  0%, 27% { transform: translateX(-100%); }
  40%, 100% { transform: translateX(100%); }
}
@keyframes tap {
  0%, 38% { opacity: 0; transform: scale(1.6); }
  42% { opacity: 1; transform: none; }
  43.5% { opacity: 1; transform: scale(.75); }
  48%, 100% { opacity: 0; transform: scale(1.7); }
}
@keyframes press {
  0%, 42%, 46%, 100% { transform: none; }
  43.5% { transform: scale(.92); }
}
@keyframes sweep {
  0%, 43.5% { clip-path: circle(0 at 4.5em 6.8em); animation-timing-function: cubic-bezier(.4, 0, .2, 1); }
  53%, 80% { clip-path: circle(17em at 4.5em 6.8em); animation-timing-function: cubic-bezier(.4, 0, .2, 1); }
  86.5%, 100% { clip-path: circle(0 at 4.5em 6.8em); }
}
@keyframes pop {
  0%, 48% { transform: scale(0); animation-timing-function: cubic-bezier(.3, 1.6, .5, 1); }
  55%, 100% { transform: none; }
}
@keyframes float { 50% { transform: translateY(-1em) rotateY(5deg); } }
.away *, .away ::after { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  /* Hold the first frame. */
  .scene *, .scene ::after { animation-play-state: paused !important; }
  .phone { transition: none; }
}
@media print { .scene { display: none !important; } }
</style>
