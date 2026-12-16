// Immagine di anteprima 1200×630 per i social: foto della camera 201 + targa con il nome.
import sharp from "sharp";
const W = 1200, H = 630;
const foto = await sharp("public/img/camera-201-a.jpg").resize(760, H, { fit: "cover", position: "centre" }).toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#EFE7DA"/>
<text x="64" y="120" font-family="Jost" font-weight="500" font-size="20" letter-spacing="4" fill="#7A6236">ALESSANDRIA · DAL 1871</text>
<text x="60" y="250" font-family="Libre Caslon Display" font-size="92" fill="#23211F">Palazzo</text>
<text x="60" y="345" font-family="Libre Caslon Display" font-size="92" fill="#23211F">Gaia</text>
<text x="64" y="410" font-family="Libre Caslon Text" font-style="italic" font-size="30" fill="#44594A">12 camere in centro</text>
<line x1="64" y1="470" x2="380" y2="470" stroke="#A88A55" stroke-width="1.5"/>
<text x="64" y="512" font-family="Jost" font-size="22" fill="#5D564D">Si sale con l'ascensore del 1912.</text>
<text x="64" y="580" font-family="Jost" font-size="14" letter-spacing="1.6" fill="#5D564D">DEMO · APEX MEDIA · ATTIVITÀ NON REALE</text>
</svg>`;
await sharp(Buffer.from(svg)).composite([{ input: foto, left: W - 760, top: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile("src/app/opengraph-image.jpg");
console.log("ok");
