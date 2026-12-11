const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const name of ['index.html', 'menu.js', 'victory.js', 'opening.html', 'opening.css', 'opening.js', 'style.css', 'gesture-puzzles.js','levels.js', 'shared-engine.js', 'shared-art.js', 'props-art.js', 'temple-art.js', 'bgm.js', 'progress.js', 'tutorial.js', 'script.js']) {
  fs.copyFileSync(path.join(__dirname, name), path.join(output, name));
}
fs.cpSync(path.join(__dirname, 'assets'), path.join(output, 'assets'), { recursive: true });
console.log('Built game into dist/');
