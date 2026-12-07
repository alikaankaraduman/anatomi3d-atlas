# Notice: third-party models, data and software

This file lists the third-party material in this repository (the built app in `site/`): who made it, its licence,
what was changed, and which files contain it. The built app ships the complete list as `site/lisanslar.txt`, including
the author, licence and source of every microscope photo and the full licence texts of the bundled libraries. The
app's About (ⓘ) dialog shows it as well.

The app's own code, texts, questions, cases and drawings are not licensed: all rights reserved (see
[LICENSE](LICENSE)). Not covered by that reservation: the adapted models below, each of which keeps the licence of its
source; the data derived from them or from Z-Anatomy (see "Data" below: the Z-Anatomy names and group tree in
`meta.json`, `holes.json` and the points computed from the models' geometry), which stay under CC BY-SA 4.0 like the
models they come from; and the microscope photos (see "Microscope photos" below).

During the closed test the app's own files in `site/` are encrypted and open only with the testers' password (see the
README). The third-party material listed here is not encrypted, with one exception: the label and route points that sit
inside the encrypted study-mode files. They stay under CC BY-SA 4.0 (see "Data" below), and everyone who has access to
the app may use them under that licence.

## 3D models (`site/models/`)

The `.glb` files are not the original files. They are **adaptations** of the sources below: converted, simplified,
renamed and grouped, and in some cases moved or reshaped. All of them are compressed with meshopt
(`EXT_meshopt_compression`) and quantised.

### Z-Anatomy and the models it includes

- **Z-Anatomy - The libre 3D atlas of anatomy**, Gauthier Kervyn and contributors.
  Licence: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Source: https://www.z-anatomy.com
- Based on **BodyParts3D**, The Database Center for Life Science.
  Licence: [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/).
  Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- According to Z-Anatomy, it also includes and adapts these models (details on their source pages):
  - "Brainder" (Z-Anatomy's name): "Brain for Blender", Anderson Winkler,
    [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), https://brainder.org/brain-for-blender
  - "White matter", University of Washington (no separate licence given; covered by Z-Anatomy's CC BY-SA 4.0)
  - "Cranial Nerves and Foramina", University of Dundee, CAHID (by Sophia Lappe), CC BY 4.0
  - "Anatomy of the Inner Ear", University of Dundee School of Medicine,
    [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (derived from the "3D Ear" model by
    W. Robert J. Funnell, Sam Daniel and Daren Nicolson, McGill University)
  - "Kidney", Lissie Cowley, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

**Files:** `bones.glb`, `muscles.glb`, `nerves.glb`, `vessels.glb`, `organs.glb`, `lymph.glb`, `joints.glb`,
`attach.glb`, `attachm.glb`, `attachf.glb` (muscle attachment areas), `femalejoints.glb` (pelvic joints adapted to
the female pelvis); and inside `female.glb`, the sigmoid colon (with rectum and anal canal) and the ureters.

**Changes:** converted from FBX, simplified, renamed and regrouped. Latin names were corrected, and origin and
insertion areas that the source mislabelled were corrected from textbooks. In the female body, copies of the pelvic
joints, the sigmoid colon, the rectum and the ureters were reshaped to fit the female pelvis and bladder.

**Licence of the adaptations:** CC BY-SA 4.0, **except** for these parts, which may only be used for
non-commercial purposes:
- inner ear parts (cochlea and vestibule, in `nerves.glb`): CC BY-NC-SA 4.0
- kidney parts (in `organs.glb` and `vessels.glb`): CC BY-NC 4.0

### HuBMAP CCF 3D Reference Object Library v1.2

- Kristen Browne, NIAID 3D Printing and Biovisualization; Visible Human Female, U.S. National Library of Medicine.
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source: https://humanatlas.io/3d-reference-library
- **Files:** `female.glb` (female internal genital organs, vagina, bladder), `femalepelvis.glb` (female pelvis).
- **Changes:** simplified and registered to this model's pelvis. The tubes, ovaries and bladder were moved by at most
  1.25 cm so that they do not overlap the model's vessels and muscles.

### HuBMAP Human Reference Atlas, 3D Reference Organ: Breast (mammary gland), Female left / right, v1.1

- Heidi Schlehlein.
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Source: https://doi.org/10.48539/HBM533.BNJL.834 and https://doi.org/10.48539/HBM235.CHRK.259
- **File:** `breasts.glb`.
- **Changes:** simplified, scaled by 1.2, rotated and moved onto the chest wall, with the base bent to fit the chest
  wall. The areola and nipple were lowered onto the fatty tissue.

### Clitoris model V2 (2016)

- Odile Fillod and Philippe Cosentino, Cité des sciences et de l'industrie (Carrefour numérique² FabLab).
- Licence: CC BY-NC-SA (non-commercial use only; adaptations under the same terms). No version is given at the
  source; current text: https://creativecommons.org/licenses/by-nc-sa/4.0/
- The author's original page is no longer online. The file and its licence were checked on the Internet Archive copy
  of that page. Wikimedia Commons marks the same file ("Clitoris.stl") as CC0, but the author's licence is
  CC BY-NC-SA, and that is the licence followed here.
- **File:** `vulva.glb` (clitoris and vestibular bulbs).
- **Changes:** split into parts and placed at real size in this model's female pelvis.

### Drawn for this project

`urethra.glb` (female urethra) and `bartholin.glb` (Bartholin glands) are not in any source. They are schematic
shapes made by code from textbook descriptions and fitted to the model.

### Non-commercial parts

The inner ear (CC BY-NC-SA 4.0), the kidney parts (CC BY-NC 4.0) and the clitoris and vestibular bulbs (CC BY-NC-SA)
may only be used for non-commercial purposes. Because of them, the app is distributed free of charge and without
advertising, and any commercial use would require removing these parts.

## Data (`site/data/`)

- `meta.json` (names and groups): the English names and the group tree come from Z-Anatomy (CC BY-SA 4.0). Latin
  names follow Terminologia Anatomica 2 (from the Z-Anatomy term table), with abbreviations, accents and spelling errors
  corrected for this project. German and Turkish names were translated for this project; Wikidata labels
  ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)) served as hints for German.
- `holes.json` (cap triangles for filled sections) and the label and route points in the study-mode files are computed
  from the adapted models' geometry. Like the English names and the group tree in `meta.json`, they are adaptations
  of CC BY-SA material and stay under CC BY-SA 4.0 (the parts derived from the non-commercial models above keep those
  models' terms). `meta.json` and `holes.json` are not encrypted; the study-mode files are (closed test).
- The cortex parts are parcels of the Destrieux atlas (2009). Their names were checked against position and
  neighbourhood, and nine were corrected.
- `aanki.json`: topic titles and structure follow the Aanki wiki and the "Aanki Arbeitsübersicht" sheet (Fachschaft
  Medizin Aachen). The deck's cards are not included. This is an unofficial mapping: the project has no connection with
  Aanki, Fachschaft Medizin Aachen or RWTH Aachen, and they have not endorsed it.
- The study texts, muscle cards, questions, pathology cases, histology and physiology texts and topic mappings in
  the other data files were written for this project with AI assistance (see the README, "How this was built"). All
  rights reserved (see [LICENSE](LICENSE)). These files are encrypted in `site/`.

## Microscope photos

The real microscope photos in the Micro (histology) views and in the slide test come from Wikimedia Commons. Their
licences are CC0, public domain, CC BY and CC BY-SA. The author, licence and source of each photo are shown below the
photo in the app and listed in `site/lisanslar.txt`. The numbered markers and explanations were added for this app;
the text and arrows on some photos are the labels of the source itself.

## Software

### Inside the web app bundle

All MIT-licensed. Their licence texts are included in the built app's `lisanslar.txt`, because minification strips
licence comments.

| Software | Version | Copyright | Licence |
|---|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) | 0.187.0 | three.js authors | MIT |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | 0.9.18 | Garrett Johnson | MIT |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) decoder (`meshopt_decoder.module.js`, shipped with three.js) | | Arseny Kapoulkine | MIT |
| [Vite](https://github.com/vitejs/vite) module preload helper | 8.3.8 | VoidZero Inc. and Vite contributors | MIT |
| [Capacitor](https://github.com/ionic-team/capacitor) core (in a chunk loaded only inside the Android shell) | 8.6.2 | Drifty Co. | MIT |
| [Capacitor App plugin](https://github.com/ionic-team/capacitor-plugins) (Android back button; loaded only inside the Android shell) | 8.1.2 | Drifty Co. | MIT |

### Build tools (not shipped)

[Vite](https://vite.dev) (build), [glTF-Transform](https://gltf-transform.dev) and
[meshoptimizer](https://github.com/zeux/meshoptimizer) (model conversion). All are MIT-licensed. The app's icons were
drawn for this project.
