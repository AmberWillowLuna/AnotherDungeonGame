// OPTIONAL. Makes every picture in public/assets/rooms exactly 275 x 235.
// (The game page already shows rooms at that size, so you only need this if you want the FILES to match.)
//
//   one time:   npm install sharp
//   then:       node tools/resize-rooms.js            (crops the edges so nothing is stretched)
//               node tools/resize-rooms.js fill       (stretches the picture to fit)
//               node tools/resize-rooms.js contain    (keeps the whole picture, adds empty borders)
//
// The originals are copied to public/assets/rooms_original first.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const W = 275, H = 235;
const fit = ['cover', 'fill', 'contain'].includes(process.argv[2]) ? process.argv[2] : 'cover';
const dir = path.join(__dirname, '..', 'public', 'assets', 'rooms');
const backup = path.join(__dirname, '..', 'public', 'assets', 'rooms_original');

(async () => {
    if (!fs.existsSync(backup)) fs.cpSync(dir, backup, { recursive: true });
    for (const file of fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
        const from = path.join(backup, file);                       // always resize from the ORIGINAL, so you can run it again with another mode
        const to = path.join(dir, file);
        const before = await sharp(from).metadata();
        await sharp(from).resize(W, H, { fit, background: { r: 0, g: 0, b: 0, alpha: 0 } }).toFile(to + '.tmp');
        fs.renameSync(to + '.tmp', to);
        console.log(`${file}: ${before.width}x${before.height} -> ${W}x${H}`);
    }
})();