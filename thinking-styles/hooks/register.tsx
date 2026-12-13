import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { StyleName } from '../types'

type Mode = 'requesting' | 'responding' | 'thinking' | 'tool-input' | 'tool-use'

const STYLES: Record<StyleName, string> = {
  classic: 'The original look (no change)',
  brain: '🧠 Emoji per step, keeps the timer and tokens',
  hebrew: 'Hebrew words per step: חושב, כותב, מריץ כלי…',
  matrix: 'Green terminal look: > thinking_',
  rocket: '🚀 Colourful, a different colour for each step',
  minimal: 'Just a quiet dim dot',
  bar: 'Moving bar + Hebrew: ▱▱▰▰▰▱▱▱▱▱ חושב… (12s)',
}

const style = atom({ plugin: 'thinking-styles', key: 'style' } as const, 'bar' as StyleName)
const tick = atom({ plugin: 'thinking-styles', key: 'tick' } as const, 0)

// Fills one block at a time, step after step, then starts over:
// ▱▱▱▱▱▱▱▱▱▱ → ▰▱▱▱▱▱▱▱▱▱ → ▰▰▱▱▱▱▱▱▱▱ → … → ▰▰▰▰▰▰▰▰▰▰ → empty again.
const BAR_CELLS = 10
function barFrame(n: number): string {
  const filled = n % (BAR_CELLS + 1)
  return '▰'.repeat(filled) + '▱'.repeat(BAR_CELLS - filled)
}

let timer: { cancel: () => void } | undefined

const isStyle = (s: string): s is StyleName => s in STYLES

const BRAIN: Record<Mode, string> = {
  requesting: '📡 Connecting',
  thinking: '🧠 Thinking',
  responding: '✍️ Writing',
  'tool-input': '🛠️ Preparing a tool',
  'tool-use': '⚙️ Running a tool',
}

const HEBREW: Record<Mode, string> = {
  requesting: 'שולח בקשה',
  thinking: 'חושב',
  responding: 'כותב תשובה',
  'tool-input': 'מכין כלי',
  'tool-use': 'מריץ כלי',
}

const ROCKET: Record<Mode, { label: string; color: string }> = {
  requesting: { label: '🛰️ Launching', color: '#4FC3F7' },
  thinking: { label: '🚀 Thinking hard', color: '#BA68C8' },
  responding: { label: '🌟 Writing', color: '#FFD54F' },
  'tool-input': { label: '🔧 Gearing up', color: '#FF8A65' },
  'tool-use': { label: '🛸 On a mission', color: '#81C784' },
}

function listText(current: StyleName): string {
  const rows = (Object.keys(STYLES) as StyleName[]).map(
    name => `${name === current ? '●' : '○'} **${name}** — ${STYLES[name]}`,
  )
  return [
    `Current style: **${current}**`,
    '',
    ...rows,
    '',
    'Switch with `/thinking-style <name>`, e.g. `/thinking-style brain`.',
  ].join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // Bring back the style chosen in an earlier session.
    const saved = await $.store.get('style')
    if (typeof saved === 'string' && isStyle(saved)) {
      await update($, style, () => saved)
    }
    await $.command.register({
      name: 'thinking-style',
      description: 'Pick how the "thinking" line looks (no argument lists the styles)',
    })
    return next(e)
  })

  on('command.run', { command: 'thinking-style' }, async ($, e) => {
    const wanted = e.args.trim().toLowerCase()
    const current = await read($, style)
    if (wanted === '') return { text: listText(current) }
    if (!isStyle(wanted)) {
      return { text: `No style named "${wanted}".\n\n${listText(current)}` }
    }
    await update($, style, () => wanted)
    await $.store.set('style', wanted)
    return { text: `Thinking style set to **${wanted}** — ${STYLES[wanted]}` }
  })

  // Animate the bar only while a turn runs.
  on('turn.start', async ($, e, next) => {
    if (!timer && (await read($, style)) === 'bar') {
      timer = $.clock.every(250, () => {
        void update($, tick, n => (n + 1) % 1000)
      })
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    timer?.cancel()
    timer = undefined
    return next(e)
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const current = await read($, style)
    const mode = e.props.mode as Mode

    switch (current) {
      case 'bar': {
        const n = await read($, tick)
        const { Box, Text } = $.ui.resolve(e)
        // Orange bar drawn by us, then the engine's own line (label + timer).
        const rest = await next({
          ...e,
          props: { ...e.props, message: HEBREW[mode] ?? 'עובד' },
        })
        return (
          <Box flexDirection="row">
            <Text color="#E8916B" weight="bold">{`${barFrame(n)} `}</Text>
            {rest}
          </Box>
        )
      }

      case 'brain':
        return next({ ...e, props: { ...e.props, message: BRAIN[mode] ?? e.props.word } })

      case 'hebrew':
        return next({ ...e, props: { ...e.props, message: HEBREW[mode] ?? 'עובד' } })

      case 'matrix': {
        const { Text } = $.ui.resolve(e)
        return (
          <Text color="#00FF66" weight="bold" mono>
            {`> ${mode.replace('-', '_')}_`}
          </Text>
        )
      }

      case 'rocket': {
        const { Text } = $.ui.resolve(e)
        const { label, color } = ROCKET[mode] ?? ROCKET.thinking
        return (
          <Text color={color} weight="bold">
            {`${label}…`}
          </Text>
        )
      }

      case 'minimal': {
        const { Text } = $.ui.resolve(e)
        return <Text dimColor>·</Text>
      }

      default:
        return next(e)
    }
  })
}
