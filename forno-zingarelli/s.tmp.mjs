import sharp from 'sharp';
const B='/tmp/claude-0/s/364060762249/scratchpad/big/';
const cx=1008,cy=720,rx=893,ry=648;
const left=cx-rx-6, top=cy-ry-6, w=2*rx+12, h=2*ry+12;
const mask=Buffer.from(`<svg width="${w}" height="${h}"><defs><filter id="f"><feGaussianBlur stdDeviation="2.5"/></filter></defs><ellipse cx="${w/2}" cy="${h/2}" rx="${rx}" ry="${ry}" fill="#fff" filter="url(#f)"/></svg>`);
const cut=await sharp(B+'1751200884901-c1c6f43ae1d6.jpg').extract({left,top,width:w,height:h}).toBuffer(); await sharp(cut).composite([{input:mask,blend:'dest-in'}]).resize(1400).webp({quality:80,alphaQuality:90}).toFile('public/img/pizza-ritaglio.webp');
await sharp('public/img/pizza-ritaglio.webp').resize(500).flatten({background:'#D7261E'}).jpeg().toFile('/tmp/claude-0/s/364060762249/scratchpad/rit.jpg');
