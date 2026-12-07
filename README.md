# Anatomi 3D

A 3D anatomy atlas for medical students that runs in the browser:
**https://alikaankaraduman.github.io/anatomi3d-atlas/**

The app is in a **closed test**. It opens only with a password that the testers receive. The app's own files (its
code, texts, questions and cases) are stored encrypted on the server. Search engines are asked not to index the site.

## What this repository contains

Only the built web app that GitHub Pages serves (`site/`) and the workflow that publishes it. The app's own files in
`site/` are encrypted. **The source code is not public.**

Not encrypted, because their licences require it or because the lock needs them: the 3D models and the data derived
from them (`site/models/`, `site/data/meta.json`, `site/data/holes.json`), the microscope photos
(`site/models/histo/`), the licence list (`site/lisanslar.txt`), the privacy notice (`site/gizlilik.html`), the lock
page with its script and style, the service worker, the icons and the web app manifest.

## Rights

© 2026 the owner of this repository (GitHub account alikaankaraduman). The app's own code, texts, questions, cases and
drawings are **not licensed: all rights reserved**. Copying, modifying, republishing or selling them, in whole or in
part, needs written permission. Access to the app does not grant any of these rights. See [LICENSE](LICENSE).

Third-party material keeps its own licence: the 3D models (adapted from Z-Anatomy / BodyParts3D, HuBMAP and other
sources; mostly CC BY-SA 4.0 or CC BY 4.0, some parts for non-commercial use only), the data derived from them, the
microscope photos (Wikimedia Commons; CC0, public domain, CC BY, CC BY-SA) and the bundled libraries (MIT). Details:
[NOTICE.md](NOTICE.md) and `site/lisanslar.txt`, which the app also shows in its About (ⓘ) dialog.

## How this was built

This project was built with an AI coding agent, [Claude Code](https://claude.com/claude-code) by Anthropic. The
repository owner, a medical student, set the goals, chose the features and made the product and publishing decisions.
The AI agent wrote the code and the study material, and separate AI reviewer agents checked it.
**No anatomist or physician has reviewed the texts**, so errors are possible: when in doubt, your textbook and your
teachers are the reference.

## Medical disclaimer and privacy

Anatomi 3D is for learning and revision only. Do not use it for diagnosis, treatment, procedure planning or patient
care. The app collects no personal data: settings, progress and profiles stay in the browser storage of the device.
After the password has been entered, the key that opens the app's files is kept on the device as well; the password
itself is not stored and nothing is sent anywhere. Privacy notice: `site/gizlilik.html`.

## Feedback

Corrections and bug reports: [Issues](https://github.com/alikaankaraduman/anatomi3d-atlas/issues).

---

## Türkçe özet

Anatomi 3D, tıp öğrencileri için tarayıcıda çalışan bir 3B anatomi atlasıdır:
https://alikaankaraduman.github.io/anatomi3d-atlas/. Uygulama kapalı testtedir: yalnız test edenlere verilen şifreyle
açılır, kendi dosyaları (kod, metinler, sorular, vakalar) sunucuda şifreli durur. Bu depoda yalnız GitHub Pages'in
sunduğu derlenmiş uygulama (`site/`) vardır; kaynak kod herkese açık değildir. Uygulamanın kendi kodu, metinleri,
soruları, vakaları ve çizimleri: tüm hakları saklıdır ([LICENSE](LICENSE)). 3B modeller, onlardan türetilen veriler,
mikroskop fotoğrafları ve kütüphaneler kendi lisanslarını taşır ve şifreli değildir ([NOTICE.md](NOTICE.md)). Proje bir
yapay zekâ kodlama ajanıyla (Claude Code) yapıldı; metinleri bir anatomi uzmanı ya da hekim gözden geçirmedi.
Uygulama yalnız öğrenme içindir.
