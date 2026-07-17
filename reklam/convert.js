const sharp = require('C:/kobi-cashflow/reklam/node_modules/sharp');
sharp('C:/kobi-cashflow/reklam/musavir-1x1-print.svg', { density: 144 })
  .resize(1080, 1080)
  .png()
  .toFile('C:/kobi-cashflow/reklam/musavir-1x1.png')
  .then(() => console.log('OK -> musavir-1x1.png'))
  .catch((e) => { console.error(String(e)); process.exit(1); });
