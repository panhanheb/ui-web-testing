<script setup lang="ts">
import {
  Bike, Car, Coins, Flower2, Heart, House, Inbox, MessageCircle, Package, Pill, ScanLine, ScrollText,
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
const phone = useTemplateRef('phone')

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function tilt(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || motion.matches) return
    phone.value?.style.setProperty('--turn', `${(event.clientX / window.innerWidth - 0.5) * 26}deg`)
    phone.value?.style.setProperty('--lean', `${(0.5 - event.clientY / window.innerHeight) * 16}deg`)
  }
  window.addEventListener('pointermove', tilt, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('pointermove', tilt))
})
</script>

<template>
  <div class="scene" aria-hidden="true">
    <div class="float">
      <div ref="phone" class="phone">
        <i v-for="layer in 9" :key="layer" class="edge" :style="{ '--layer': layer }" />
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
                <div v-for="service in services" :key="service.label">
                  <span><component :is="service.icon" /></span>{{ service.label }}
                </div>
              </div>
              <div class="banner"><div><small>This week</small><b>Tasty meals,<br>30% off</b></div><img src="/img/phone/burger.webp" alt=""></div>
              <b class="label">Special Offers</b>
              <div class="offers">
                <div v-for="offer in offers" :key="offer.label"><img :src="`/img/phone/${offer.photo}.webp`" alt=""><span class="glass">{{ offer.label }}</span></div>
              </div>
              <b class="label">What’s New</b>
              <div class="banner ride"><div><small>Now available</small><b>Book a ride<br>in seconds</b></div><img src="/img/phone/taxi.webp" alt=""></div>
            </div>
          </div>
          <div class="tabs glass">
            <div v-for="tab in tabs" :key="tab.label"><component :is="tab.icon" />{{ tab.label }}</div>
          </div>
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
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  container-type: size;
  perspective: 1100px;
}
.float, .phone { transform-style: preserve-3d; }
.float { font-size: min(10px, 2.05cqh, 3.2cqw); animation: float 7s ease-in-out infinite; }
.phone {
  position: relative;
  width: 21.4em;
  height: 43.6em;
  color: #f4f4f8;
  line-height: 1.3;
  transform: rotateX(calc(8deg + var(--lean, 0deg))) rotateY(calc(-24deg + var(--turn, 0deg))) rotateZ(4deg);
  transition: transform .35s ease-out;
}
.edge, .screen { position: absolute; inset: 0; border-radius: 3.6em; }
.edge { background: #4b4b5c; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: #9a9aae; }
.edge:nth-child(9) { background: #22222c; }
.screen {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: .6em solid #08080c;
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
  padding: 1em 1.7em .7em;
  font-weight: 700;
}
.status span { font-size: 1.05em; }
.island { position: absolute; left: 50%; translate: -50% 0; width: 5.6em; height: 1.6em; border-radius: 1em; background: #050508; }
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
/* The page scrolls by itself: down in two swipes, then back to the top. */
.list { flex: 1; min-height: 0; overflow: hidden; container-type: size; mask-image: linear-gradient(transparent, #000 1.4em); }
.feed { padding-bottom: 6em; animation: scroll 12s infinite; }
.header { padding: 1em 1.1em 1.1em; }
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
.services { gap: 1em 0; margin: 0 1em 1em; padding: 1.1em .2em; border-radius: 1.6em; }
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
@keyframes scroll {
  0%, 14%, 88%, 100% { transform: none; animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  26%, 38% { transform: translateY(calc((100cqh - 100%) * .5)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  50%, 70% { transform: translateY(calc(100cqh - 100%)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
}
@keyframes float { 50% { transform: translateY(-1em) rotateY(5deg); } }
@media (prefers-reduced-motion: reduce) {
  .float, .feed { animation: none; }
  .phone { transition: none; }
}
@media print { .scene { display: none !important; } }
</style>
