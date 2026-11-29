// Bir derin bağlantıyı açıp ekran görüntüsü yazar (başsız Edge; README.md). Sahne ve panel denetimi için.
// Kullanım: node shot.mjs <adres#karma> <çıktı.png> [bekleme sn] [genişlik] [yükseklik] [sayfada çalışacak JS]
import { connect } from './cdp.mjs';
const [url, out, wait = '7', w, h, js] = process.argv.slice(2);
const c = await connect();
if (w && h) await c.send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(400);
await c.send('Page.navigate', { url });
for (let i = 0; i < 90; i++) { await c.sleep(1000); if (await c.evalJs(`!!window.__anatomi && !!window.__anatomi.model.loaded.vessel`).catch(() => false)) break; }
await c.sleep(+wait * 1000);
let res = null;
if (js) { res = await c.evalJs(js).catch(e => 'JS hata: ' + e.message); await c.sleep(1500); }
await c.shot(out);
const info = await c.evalJs(`(() => { const i = document.getElementById('info'); return { hash: location.hash, prim: window.__anatomi.state.primary?.type || null, labels: document.querySelectorAll('#labels .lbl').length, panel: (i?.innerText || '').replace(/\s+/g, ' ').slice(0, 300) }; })()`).catch(e => String(e));
console.log(JSON.stringify({ info, res, errors: c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 8) }, null, 1));
if (w && h) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
