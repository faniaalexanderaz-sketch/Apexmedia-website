/* Rilegge una copia di sicurezza scaricata da Vercel Blob:
     LINK_SECRET=... node strumenti/leggi-backup.js copia.json.gz.bgn > copia.json
   Serve lo stesso LINK_SECRET del progetto Vercel (la copia è cifrata). */
const fs = require('fs'), zlib = require('zlib');
const { decifra } = require('../api/_backup');
const file = process.argv[2];
if (!file) { console.error('Uso: node strumenti/leggi-backup.js <file>'); process.exit(1); }
process.stdout.write(zlib.gunzipSync(decifra(fs.readFileSync(file))).toString('utf8'));
