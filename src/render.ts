// SVG images for keys (144 x 144) and Stream Deck + dial canvases (200 x 100).
// Everything on the deck is drawn from state, never patched piece by piece.

export function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf8,${encodeURIComponent(svg)}`;
}

export function keySvg(title: string, subtitle: string, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">
  <rect width="144" height="144" rx="20" fill="#111820"/>
  <rect x="5" y="5" width="134" height="134" rx="18" fill="${escapeXml(color)}" opacity="0.82"/>
  <rect x="5" y="5" width="134" height="18" rx="9" fill="#47c7ff"/>
  <text x="72" y="70" text-anchor="middle" font-family="Avenir, Helvetica, Arial, sans-serif" font-size="23" font-weight="800" fill="#eaffff">${escapeXml(title)}</text>
  <text x="72" y="100" text-anchor="middle" font-family="Avenir, Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="#d9ffff">${escapeXml(subtitle)}</text>
</svg>`;
}

export function dialSvg(label: string, value: string, alternate: boolean): string {
  const bg = alternate ? "#26351f" : "#12202b";
  const accent = alternate ? "#a8ff5c" : "#47c7ff";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">
  <rect width="200" height="100" fill="${bg}"/>
  <rect x="0" y="0" width="200" height="5" fill="${accent}"/>
  <text x="12" y="36" font-family="Avenir, Helvetica, Arial, sans-serif" font-size="18" font-weight="800" fill="#dffaff">${escapeXml(label)}</text>
  <text x="12" y="76" font-family="Avenir, Helvetica, Arial, sans-serif" font-size="38" font-weight="800" fill="#ffffff">${escapeXml(value)}</text>
  <text x="188" y="82" text-anchor="end" font-family="Avenir, Helvetica, Arial, sans-serif" font-size="12" font-weight="700" fill="${accent}">${alternate ? "TAP" : "PRESS"}</text>
</svg>`;
}

export const keyImage = (title: string, subtitle: string, color: string): string => svgDataUrl(keySvg(title, subtitle, color));
export const dialImage = (label: string, value: string, alternate: boolean): string => svgDataUrl(dialSvg(label, value, alternate));
