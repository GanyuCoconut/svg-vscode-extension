const path = require('path');
// 字体缓存重定向到脚本目录，避免写 home 目录
process.env.XDG_CACHE_HOME = path.join(__dirname, '.cache');
const sharp = require('sharp');
const fs = require('fs');

const root = path.join(__dirname, '..');

async function rasterize(name) {
  fs.mkdirSync(path.join(root, 'images'), { recursive: true });
  const svg = fs.readFileSync(path.join(__dirname, name + '.svg'));
  await sharp(svg, { density: 110 })
    .flatten({ background: '#1e1e1e' })
    .jpeg({ quality: 92 })
    .toFile(path.join(root, 'images', name + '.jpg'));
  console.log('done', name);
}

(async () => {
  await rasterize('vscode-svg-badge');
  await rasterize('vscode-svg-outline');
  console.log('OK');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
