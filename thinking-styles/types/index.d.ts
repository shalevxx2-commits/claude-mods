export type StyleName =
  | 'classic'
  | 'brain'
  | 'hebrew'
  | 'matrix'
  | 'rocket'
  | 'minimal'
  | 'bar'

declare module 'claude-code' {
  interface PluginState {
    'thinking-styles': { style: StyleName; tick: number }
  }
}
