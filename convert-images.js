// Usage: node convert-images.js <path-to-installed-sharp-module>
// Converts source images losslessly, preserving dimensions and transparency.
const fs = require('node:fs');
const path = require('node:path');
async function convert() {
  const sharp = require(process.argv[2] || 'sharp');
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'dist', 'node_modules'].includes(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else files.push(file);
    }
  }
  walk(__dirname);
  const replacements = [];
  let before = 0, after = 0;
  for (const file of files.filter(file => /\.(png|jpe?g|bmp|tiff?|gif|avif)$/i.test(file))) {
    const target = file.replace(/\.[^.]+$/, '.webp');
    const original = await sharp(file).metadata();
    if ((original.pages || 1) > 1) throw new Error('Animated image needs separate conversion: ' + file);
    await sharp(file).webp({ lossless: true, effort: 6 }).toFile(target);
    const converted = await sharp(target).metadata();
    if (original.width !== converted.width || original.height !== converted.height || Boolean(original.hasAlpha) !== Boolean(converted.hasAlpha)) {
      throw new Error('Image verification failed: ' + file);
    }
    const a = await sharp(file).ensureAlpha().raw().toBuffer();
    const b = await sharp(target).ensureAlpha().raw().toBuffer();
    // WebP may discard RGB values of fully transparent pixels; visible pixels
    // and every alpha value must remain identical.
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] !== b[i + 3] || (a[i + 3] && (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]))) {
        throw new Error('Pixel verification failed: ' + file);
      }
    }
    before += fs.statSync(file).size;
    after += fs.statSync(target).size;
    replacements.push([path.relative(__dirname, file).replaceAll('\\', '/'), path.relative(__dirname, target).replaceAll('\\', '/')]);
  }
  for (const file of files.filter(file => /\.(js|html|css)$/i.test(file) && file !== __filename)) {
    const text = fs.readFileSync(file, 'utf8');
    let updated = text;
    for (const [from, to] of replacements) updated = updated.split(from).join(to);
    if (updated !== text) fs.writeFileSync(file, updated);
  }
  for (const [from] of replacements) fs.unlinkSync(path.join(__dirname, from));
  console.log(JSON.stringify({ count: replacements.length, before, after, savedPercent: Math.round((1 - after / before) * 100), files: replacements.map(pair => pair[1]) }, null, 2));
}
convert().catch(error => { console.error(error); process.exitCode = 1; });
