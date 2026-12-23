<template>
  <div class="landscape" aria-hidden="true">
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stop-color="#ffefba" />
          <stop offset="1" stop-color="#74cec4" />
        </linearGradient>
        <path id="pine" d="M0 0l-6 17 3-1-6 11 4-1-7 13 6-2-9 16h30L6 37l6 2-7-13 4 1-6-11 3 1Z" />
        <g id="grove">
          <use href="#pine" x="0" y="20" />
          <use href="#pine" x="16" y="6" />
          <use href="#pine" x="31" y="14" />
          <use href="#pine" x="49" y="0" />
          <use href="#pine" x="63" y="23" />
        </g>
      </defs>

      <!-- Distant ridges and the lake -->
      <path fill="#b4ddd3" d="M0 80 240 54 310 86 372 70 491 123 566 95 614 110 654 102 793 155 992 87 1070 101 1220 55 1440 98V320H0Z" />
      <path fill="#83c8be" d="M0 68 176 76 258 111 340 95 392 124 460 131 554 172 642 164 765 201 876 140 957 132 1048 77 1125 101 1280 42 1440 72V320H0Z" />
      <path fill="#54aba6" d="M0 33 92 61 181 115 292 134 353 159 448 162 686 218H884L1060 165 1150 160 1325 85 1440 70V320H0Z" />
      <path fill="url(#lake)" d="M0 216H1440V320H0Z" />
      <path stroke="#fff9" stroke-width="2" d="M645 226h127m12 0h52m-153 12h80m-35 15h64m-147 19h75m-25 24h105" />

      <!-- Near shore -->
      <path fill="#218381" d="M0 92Q147 170 312 178L623 224H0ZM1440 94 1240 167 1122 176 864 232H1440Z" />
      <g fill="#115958">
        <use href="#grove" transform="translate(226 176) scale(.8)" />
        <use href="#grove" transform="translate(285 191) scale(.7)" />
        <use href="#grove" transform="translate(1090 194) scale(.8)" />
        <use href="#grove" transform="translate(1145 165)" />
        <path d="M0 142Q341 236 470 242L565 256H0ZM1440 160 1200 215 1052 239 900 261H1440Z" />
      </g>
      <g fill="#093e40">
        <use href="#grove" transform="translate(14 60) scale(2.8)" />
        <use href="#grove" transform="translate(189 137) scale(1.9)" />
        <use href="#grove" transform="translate(310 199) scale(1.2)" />
        <use href="#grove" transform="translate(1130 191) scale(1.5)" />
        <use href="#grove" transform="translate(1230 122) scale(2.2)" />
        <use href="#pine" transform="translate(1410 45) scale(3.2)" />
        <path d="M0 159Q283 246 417 259L657 320H0ZM1440 150Q1310 211 1161 248L816 320H1440Z" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.landscape {
  height: max(10rem, 35svh);
  position: relative;
}

.landscape::before {
  content: '';
  position: absolute;
  width: clamp(5rem, 8vw, 9rem);
  aspect-ratio: 1;
  border-radius: 50%;
  top: 31%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #fffdf1;
  box-shadow: 0 0 5rem 2rem #ffefa1aa;
}

svg {
  display: block;
  position: relative;
  left: 50%;
  transform: translateX(-50%);
  width: max(100%, 34rem);
  height: 100%;
}

.dark .landscape::before { box-shadow: 0 0 4rem #c9e7ff66; }
.dark stop:first-child { stop-color: #bfeaf8; }
.dark svg { filter: hue-rotate(48deg) brightness(0.54); }
</style>
