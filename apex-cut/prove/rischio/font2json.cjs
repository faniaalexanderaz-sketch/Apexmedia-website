// Converte un font TTF/OTF nel formato "typeface" letto da FontLoader di Three.js.
const opentype = require("opentype.js");
const fs = require("fs");
const [src, dst, chars] = process.argv.slice(2);
const font = opentype.loadSync(src);
const round = Math.round;
const scale = 100000 / ((font.unitsPerEm || 2048) * 72);
const glyphs = {};
const wanted = chars ? new Set([...chars]) : null;
for (let i = 0; i < font.glyphs.length; i++) {
  const g = font.glyphs.get(i);
  const codes = g.unicodes && g.unicodes.length ? g.unicodes : g.unicode !== undefined ? [g.unicode] : [];
  for (const code of codes) {
    const ch = String.fromCodePoint(code);
    if (wanted && !wanted.has(ch)) continue;
    const token = { ha: round(g.advanceWidth * scale), x_min: round((g.xMin || 0) * scale), x_max: round((g.xMax || 0) * scale), o: "" };
    for (const c of g.path.commands) {
      let t = c.type.toLowerCase();
      if (t === "c") t = "b";
      token.o += t + " ";
      if (c.x !== undefined && c.y !== undefined) token.o += round(c.x * scale) + " " + round(c.y * scale) + " ";
      if (c.x1 !== undefined && c.y1 !== undefined) token.o += round(c.x1 * scale) + " " + round(c.y1 * scale) + " ";
      if (c.x2 !== undefined && c.y2 !== undefined) token.o += round(c.x2 * scale) + " " + round(c.y2 * scale) + " ";
    }
    glyphs[ch] = token;
  }
}
const out = {
  glyphs, familyName: font.names.fontFamily && (font.names.fontFamily.en || Object.values(font.names.fontFamily)[0]),
  ascender: round(font.ascender * scale), descender: round(font.descender * scale),
  underlinePosition: font.tables.post.underlinePosition, underlineThickness: font.tables.post.underlineThickness,
  boundingBox: { xMin: font.tables.head.xMin, xMax: font.tables.head.xMax, yMin: font.tables.head.yMin, yMax: font.tables.head.yMax },
  resolution: 1000, original_font_information: {},
};
fs.writeFileSync(dst, JSON.stringify(out));
console.log(Object.keys(glyphs).length, "glifi ->", dst, fs.statSync(dst).size, "byte");
