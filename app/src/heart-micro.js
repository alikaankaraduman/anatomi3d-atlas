// Kalp modunun "Mikro" sekmesi: kalbin mikroskobik anatomisi (Histologie), makrodan sarkomere inen basamaklar.
// Görünümün kendisi organdan bağımsızdır (micro-view.js: basamaklar, şematik 3B sahne, etiketler, tıklama, panel, gerçek
// preparat fotoğrafları); bu dosya yalnız kalbe özgü olanı verir: sahneler (heart-micro-scenes.js), veri adresleri
// (data/heart-micro.json: tools/heart-micro-build.mjs; data/heart-slides.json: tools/heart-slides-build.mjs), etiket kısa
// adları, çizim notları, iki ek tablo (kas dokularının karşılaştırması, enfarktüsün histolojik zaman çizelgesi) ve kalbin
// modeldeki karşılığı: ilk basamakta (duvar katmanları) kalp saydam olarak sahnenin yanında durur ve sol karıncık
// duvarındaki büyüteç halkasından sahneye iki çizgi gider; öbür basamaklarda kalp gizlenir.
import * as THREE from 'three';
import { esc } from './text.js';
import { tx } from './uilang.js';
import { centerOf, anchorOf } from './study.js';
import { createMicroView } from './micro-view.js';
import { SCENES } from './heart-micro-scenes.js';

// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> metin): çizim verideki genel anlatımdan dar olduğunda
const DRAWN = {
  conduct: tx('Çizimde dört örnek yan yana durur; gerçekte kalbin farklı yerlerindedirler.', 'The drawing shows four examples side by side; in reality they lie in different parts of the heart.'),
  valve: tx('Çizilen: bir Segelklappe (AV kapak) ve tutunduğu Anulus fibrosus. Elastik tabaka burada kulakçık yüzündedir (Lamina atrialis), Fibrosa karıncık yüzünde; Taschenklappen\'de elastik tabaka karıncık yüzündedir (Lamina ventricularis), Fibrosa arter yüzünde.', 'Drawn: one Segelklappe (AV valve) and the Anulus fibrosus it attaches to. Here the elastic layer faces the atrium (Lamina atrialis) and the Fibrosa faces the ventricle; in Taschenklappen the elastic layer faces the ventricle (Lamina ventricularis) and the Fibrosa faces the artery.'),
};
// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad kullanılır
const LAB = {
  endothel: 'Endokard', epikard: 'Epikard', cavum: 'Perikardhöhle', parietal: 'Lamina parietalis', subepi: 'Tela subepicardialis',
  myocyte: 'Kardiomyozyt', nucleus: 'Zellkern', disc: 'Glanzstreifen', branch: 'Verzweigung', capillary: 'Kapillare',
  desmo: 'Desmosom', nexus: 'Nexus (Gap Junction)', long: 'Pars longitudinalis',
  sarcomere: 'Sarkomer', ttub: 'T-Tubulus', sr: 'SR', dyad: 'Diade', mito: 'Mitochondrien', glyco: 'Glykogen', lipofuscin: 'Lipofuszin', anp: 'ANP-Granula',
  sa: 'Sinusknotenzellen', purkinje: 'Purkinje-Fasern', worker: 'Arbeitsmyokard', his: 'His-Bündel',
  cover: 'Endokardüberzug', ventricularis: 'Lamina atrialis (elastisch)', avascular: 'gefäßfrei', anulus: 'Anulus fibrosus', trigonum: 'Trigonum fibrosum', isolation: 'elektrische Isolation',
};
// kalbe özgü ek tablolar (Herzmuskelgewebe basamağının altında): verideki compare ve infarct alanlarından
const compareHTML = D => {
  const rows = D.compare?.rows || []; if (!rows.length) return '';
  return `<details class="mk-more"><summary lang="de">Vergleich: Skelett-, Herz-, glatte Muskulatur</summary>
      <div class="mk-scroll"><table class="mk-cmp" lang="de"><tr><th></th><th>Skelett</th><th>Herz</th><th>glatt</th></tr>
      ${rows.map(r => `<tr><td>${esc(r.de)}</td><td>${esc(r.skelett)}</td><td class="hz">${esc(r.herz)}</td><td>${esc(r.glatt)}</td></tr>`).join('')}</table></div></details>`;
};
const infarctHTML = D => {
  const rows = D.infarct || []; if (!rows.length) return '';
  return `<details class="mk-more"><summary lang="de">Myokardinfarkt: histologischer Zeitverlauf</summary>
      <table class="cnfacts mk-clin">${rows.map(r => `<tr><td lang="de">${esc(r.t_de)}</td><td><span lang="de">${esc(r.de || '')}</span>${r.tr ? `<br><small data-content>${esc(r.tr)}</small>` : ''}</td></tr>`).join('')}</table></details>`;
};

// sets(): heart.js'in yapı kümeleri ({ all: kimlikler, core: kalp ve koronerler, chambers: odacık duvarları })
export function createMicro({ stage, model, state, recs, root, labels, ui, refresh, isOn, reapply, sets, facts }) {
  return createMicroView({
    stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, name: 'kalp',
    dataUrl: 'data/heart-micro.json', slidesUrl: 'data/heart-slides.json', scenes: SCENES, lab: LAB, drawn: DRAWN,
    extrasHTML: (k, D) => (k === 'tissue' ? compareHTML(D) + infarctHTML(D) : ''),
    ctx: {
      all: () => sets().all, core: () => sets().core, ghost: () => sets().chambers,
      // sahne kalbin ortasından 16,5 cm solda (ekranda sağda), 1,35 kat büyük
      beside: { dx: 16.5, scale: 1.35 },
      // büyüteç: sol karıncığın serbest duvarı
      lensAt() {
        const lv = recs(['Left ventricle']); if (!lv.length) return null;
        const c = centerOf(lv);
        return anchorOf(lv, new THREE.Vector3(c.x + 4, c.y - 0.5, c.z + 2));
      },
    },
  });
}
