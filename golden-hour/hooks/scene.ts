// The golden-hour scene: a sunset sky, a setting sun over water,
// and palm silhouettes pinned to both lower corners. Pure vector, slow motion.

const r = (n: number) => Math.round(n)

// One frond pointing right, drooping at the tip, with leaflets along it.
function frond(L: number, droop: number): string {
  const P = (t: number) => [L * t, droop * L * t * t] as const
  const parts: string[] = []
  // the spine, a thin tapered band
  const top: string[] = []
  const bottom: string[] = []
  for (let i = 0; i <= 6; i++) {
    const t = i / 6
    const [x, y] = P(t)
    const w = 4 * (1 - t) + 0.6
    top.push(`${r(x)} ${r(y - w)}`)
    bottom.unshift(`${r(x)} ${r(y + w)}`)
  }
  parts.push(`M${top.join(' L')} L${bottom.join(' L')} Z`)
  // leaflets, longer near the middle, hanging down and a little forward
  for (let i = 1; i <= 11; i++) {
    const t = i / 12
    const [x0, y0] = P(t - 0.025)
    const [x1, y1] = P(t + 0.025)
    const len = L * (0.28 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 0.05)
    const [px, py] = P(t)
    parts.push(`M${r(x0)} ${r(y0)} L${r(px + len * 0.35)} ${r(py + len)} L${r(x1)} ${r(y1)} Z`)
    parts.push(`M${r(x0)} ${r(y0)} L${r(px + len * 0.45)} ${r(py - len * 0.45)} L${r(x1)} ${r(y1)} Z`)
  }
  return parts.join(' ')
}

const FROND_ANGLES = [-62, -38, -14, 10, 34]

function palm(
  baseX: number,
  baseY: number,
  height: number,
  lean: number,
  size: number,
  color: string,
  delay: number,
): string {
  const cx = baseX + lean
  const cy = baseY - height
  const midX = baseX + lean * 0.25
  const midY = baseY - height * 0.5
  const trunk =
    `M${baseX - 13 * size} ${baseY} ` +
    `Q${midX - 9 * size} ${midY} ${cx - 4 * size} ${cy} ` +
    `L${cx + 4 * size} ${cy} ` +
    `Q${midX + 9 * size} ${midY} ${baseX + 13 * size} ${baseY} Z`
  const L = 190 * size
  const leaf = frond(L, 0.55)
  const right = FROND_ANGLES.map(a => `<path transform="rotate(${a})" d="${leaf}"></path>`).join('')
  const left = FROND_ANGLES.map(
    a => `<path transform="scale(-1 1) rotate(${a})" d="${leaf}"></path>`,
  ).join('')
  const top = `<path transform="rotate(-90) scale(0.55)" d="${leaf}"></path>`
  return (
    `<g fill="${color}">` +
    `<path d="${trunk}"></path>` +
    `<g transform="translate(${cx} ${cy})">` +
    `<g class="sway" style="animation-delay:${delay}s">${right}${left}${top}</g>` +
    `</g>` +
    `</g>`
  )
}

const BACK = '#3A1150'
const FRONT = '#14061F'

const leftPalms =
  palm(170, 900, 520, 70, 1.0, BACK, -2) +
  palm(60, 900, 700, 150, 1.25, FRONT, 0) +
  palm(300, 900, 380, -40, 0.8, FRONT, -4)

const rightPalms =
  palm(430, 900, 560, -80, 1.05, BACK, -3) +
  palm(540, 900, 680, -160, 1.2, FRONT, -1)

const reflections = [0, 1, 2, 3, 4, 5]
  .map(i => {
    const y = 660 + i * 34
    const w = 320 - i * 40
    return `<rect class="shine" style="animation-delay:${-i * 0.9}s" x="${800 - w / 2}" y="${y}" width="${w}" height="6" rx="3" fill="#FFC27A"></rect>`
  })
  .join('')

export const SCENE =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">` +
  `<style>` +
  `.sway{transform-box:view-box;transform-origin:0 0;animation:sway 8s ease-in-out infinite alternate}` +
  `@keyframes sway{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}` +
  `.shine{opacity:0.5;animation:shine 5s ease-in-out infinite alternate}` +
  `@keyframes shine{from{opacity:0.3}to{opacity:0.7}}` +
  `.sun{animation:glow 9s ease-in-out infinite alternate}` +
  `@keyframes glow{from{opacity:0.85}to{opacity:1}}` +
  `</style>` +
  `<defs>` +
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="#FF9A1F"></stop>` +
  `<stop offset="0.3" stop-color="#FF5A2E"></stop>` +
  `<stop offset="0.55" stop-color="#F0207A"></stop>` +
  `<stop offset="0.72" stop-color="#7A1FB8"></stop>` +
  `</linearGradient>` +
  `<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="#FFE45C"></stop>` +
  `<stop offset="1" stop-color="#FF3D6E"></stop>` +
  `</linearGradient>` +
  `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="#6A1AA8"></stop>` +
  `<stop offset="1" stop-color="#1A0A2E"></stop>` +
  `</linearGradient>` +
  `</defs>` +
  `<rect width="1600" height="900" fill="url(#sky)"></rect>` +
  `<circle class="sun" cx="800" cy="640" r="190" fill="url(#sun)"></circle>` +
  `<rect y="640" width="1600" height="260" fill="url(#sea)"></rect>` +
  reflections +
  `<svg x="0" y="0" width="1600" height="900" viewBox="0 0 600 900" preserveAspectRatio="xMinYMax meet">${leftPalms}</svg>` +
  `<svg x="0" y="0" width="1600" height="900" viewBox="0 0 600 900" preserveAspectRatio="xMaxYMax meet">${rightPalms}</svg>` +
  `</svg>`
