import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Golden hour: a sunset sky from gold through coral and pink to violet,
// with palm silhouettes in the corners (the scene lives in scene.ts).
const SCENE_NAME = 'golden-hour'

const { theme, problems } = makeColors({
  label: 'Golden hour',
  roles: {
    accent: '#E2508A',
    danger: '#C7362F',
    success: '#3F8A4A',
    warning: '#C27A12',
    pro: '#7B4FC0',
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#F6E3D3',
        'surface-1': '#FAEBDF',
        'surface-2': '#FFF4EA',
        'text-primary': '#2E1A14',
        'text-secondary': '#5A3B30',
        'text-muted': '#6E4C40',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1C1024',
        'surface-1': '#24152E',
        'surface-2': '#2B1A37',
        'surface-3': '#331F40',
        'text-primary': '#FBE9DD',
        'text-secondary': '#E2C9BC',
        'text-muted': '#C2A79C',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  // Always dark: the panels over the sky become deep violet, not cream.
  overrideColorScheme: 'dark',
  // Almost no frosting, so the sky and palms show clearly as in the preview.
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#2A1538', opacity: 0 } },
  style: {
    UserMessage: {
      backgroundColor: '#FFF3E8',
      color: '#4A2212',
      radius: 16,
      padding: 12,
      shadow: { x: 0, y: 2, blur: 8, color: '#6B3FA033' },
    },
    AssistantMessage: {
      backgroundColor: '#2A1538F2',
      color: '#FFE6D4',
      radius: 16,
      padding: 14,
      shadow: { x: 0, y: 2, blur: 10, color: '#2A153855' },
    },
    ToolUse: {
      color: '#FFE6D4',
      backgroundColor: '#2A1538E6',
      radius: 10,
      paddingX: 8,
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(`golden-hour: ${unpainted}`)
    }

    try {
      const set = await $.theme.set(LOOK)
      if (!set.isDrawn) $.ui.status(set.reason)
    } catch (error) {
      // An older build may refuse `style`: keep the scene and colors anyway.
      $.ui.log(String(error))
      const { style: _style, ...plain } = LOOK
      await $.theme.set(plain)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.scene !== SCENE_NAME) return next(e)

    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="A sunset over the sea with palm trees" />
  })
}
