import { botAvatarPalette, botAvatarTypes } from 'bot-avatars'
import type { BotAvatarProps, BotAvatarShading, BotAvatarType } from 'bot-avatars'

export type StudioBot = Required<Pick<BotAvatarProps,
  'type' | 'state' | 'face' | 'color' | 'hat' | 'glasses' | 'headphones' | 'bowTie' |
  'accessoryColor' | 'speed' | 'turn' | 'jumpHeight' | 'jumpSpin' | 'jumpEvery' |
  'whirl' | 'interactive' | 'paused'
>> & { shading: BotAvatarShading }

export const colors = [
  '#9872FA', '#6495FF', '#51CBF9', '#47D7AA',
  '#FFCF54', '#FF955C', '#FF6F86', '#F48BD5',
]

export const materials = {
  fabric: 'Plush',
  plastic: 'Plastic',
  crisp: 'Crisp',
  smooth: 'Smooth',
  flat: 'Flat',
} as const

export const hats = ['none', 'beret', 'beanie', 'party', 'crown'] as const
export const glasses = ['none', 'round', 'square', 'shades'] as const

export function shapeColor(type: BotAvatarType) {
  return type === 'clover' ? colors[0]! : botAvatarPalette[type]
}

export function newBot(): StudioBot {
  return {
    type: 'clover',
    state: 'default',
    face: 'mouth',
    color: shapeColor('clover'),
    shading: 'fabric',
    hat: 'none',
    glasses: 'none',
    headphones: false,
    bowTie: false,
    accessoryColor: '#292832',
    speed: 1,
    turn: 1,
    jumpHeight: 26,
    jumpEvery: 8,
    jumpSpin: 1,
    whirl: 0,
    interactive: true,
    paused: false,
  }
}

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]!
}

export function randomLook(current: BotAvatarType) {
  return {
    type: pick(botAvatarTypes.filter(type => type !== current)),
    color: pick(colors),
    shading: pick(['fabric', 'plastic', 'fabric'] as const),
    face: pick(['eyes', 'mouth'] as const),
    hat: pick(hats),
    glasses: pick(glasses),
    bowTie: Math.random() < 0.3,
    headphones: Math.random() < 0.25,
  }
}

// Keep the generated JSX short by leaving the library's default settings implicit.
export function avatarCode(bot: StudioBot) {
  const defaults = newBot()
  const required = ['type', 'color', 'face', 'shading', 'state']
  const props = Object.entries({ ...bot, size: 128 })
    .filter(([key, value]) => required.includes(key) || value !== defaults[key as keyof StudioBot])
    .map(([key, value]) => `${key}=${typeof value === 'string' ? JSON.stringify(value) : `{${value}}`}`)
    .join('\n      ')

  return `import { BotAvatar } from 'bot-avatars';

export default function MyBot() {
  return (
    <BotAvatar
      ${props}
    />
  );
}`
}
