// Kullanıcılar penceresi (#users) ve sol paneldeki / telefon çekmecesindeki giriş düğmesi (#user-btn).
// Profiller yalnız bu cihazdadır (src/users.js). Kullanıcı değişince bekleyen yazmalar boşaltılır ve sayfa yeniden
// yüklenir. Pencere index.html'de durur; main.js'teki Geri tuşu katmanı (topLayer, açık dialog) onu da kapatır.
// Bütün adlar esc() ile yazılır. Açılışta: kullanıcı varsa ve kimse açık değilse liste ("Misafir olarak devam et"),
// "Açılışta şifre sor" açık profil için şifre sorulur; kullanıcısı olmayan cihaz bu pencereyi kendiliğinden görmez.
import * as users from './users.js';
import { esc } from './text.js';
import { tx, isEn } from './uilang.js';

const $ = s => document.querySelector(s);
const native = () => !!window.Capacitor?.isNativePlatform?.() || location.protocol === 'capacitor:';
const LOC = isEn() ? 'en' : 'tr';
const day = t => (t ? new Date(t).toLocaleDateString(isEn() ? 'en-US' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const initial = name => [...name][0].toLocaleUpperCase(LOC);
const HONEST = tx('Şifre, bu cihazdaki profilleri birbirinden ayırır. Veriler şifrelenmez, yalnız bu cihazda kalır ve hiçbir yere gönderilmez; bir telefonda oluşturulan profil başka bir cihazda yoktur (taşımak için Dışa aktar / İçe aktar). Başka bir yerde kullandığın şifreyi kullanma. Unutulan şifre kurtarılamaz: profil, adı yazılarak silinebilir.',
  'The password keeps the profiles on this device apart. Data is not encrypted, stays only on this device and is never sent anywhere; a profile created on a phone does not exist on another device (to move it, use Export / Import). Do not use a password you use elsewhere. A forgotten password cannot be recovered: the profile can be deleted by typing its name.');

export function setupUsers({ notify, suggestName } = {}) {
  const dlg = $('#users'), btn = $('#user-btn');
  if (!dlg || !btn) return { open() {} };
  const me = users.current();
  let view = 'main', target = null, msg = '', busy = false, imp = null, exportText = '';
  let start = null;   // 'chooser' | 'unlock': açılışta gösterildi

  // ---------- giriş düğmesi ----------
  const shown = me ? me.name : tx('Misafir', 'Guest');
  btn.querySelector('.u-name').textContent = shown;
  btn.querySelector('.u-av').textContent = me ? initial(me.name) : '?';
  btn.classList.toggle('guest', !me);
  btn.title = tx(`Kullanıcı: ${shown}. Kullanıcılar ve profiller (yalnız bu cihazda)`, `User: ${shown}. Users and profiles (on this device only)`);
  const lbl = btn.querySelector('.u-lbl'); if (lbl) lbl.textContent = tx('Kullanıcı', 'User');
  const owner = $('#progress-owner');
  if (owner) owner.textContent = tx(`Test ilerlemesi bu cihazda saklanır (${shown}).`, `Test progress is stored on this device (${shown}).`);
  btn.addEventListener('click', () => { btn.blur(); open(); });

  // ---------- görünümler ----------
  // ac: autocomplete değeri (şifre yöneticisi doğru alanı tanısın: current-password / new-password / username)
  const field = (label, name, type = 'password', extra = '', ac = 'off') =>
    `<label class="us-field"><span>${label}</span><input name="${name}" type="${type}" autocomplete="${ac}"${type === 'password' ? '' : ' spellcheck="false"'} ${extra}></label>`;
  // şifre yöneticisi için görünmeyen kullanıcı adı alanı (profil adı)
  const userField = name => `<input type="text" name="username" autocomplete="username" value="${esc(name)}" readonly hidden tabindex="-1" aria-hidden="true">`;
  const err = () => (msg ? `<p class="us-msg" role="alert">${esc(msg)}</p>` : '');
  const back = (label = tx('Geri', 'Back')) => `<button type="button" data-a="main">${label}</button>`;
  const submit = label => `<button type="submit" class="pri" data-l="${esc(label)}"${busy ? ' disabled' : ''}>${busy ? tx('Bekle…', 'Wait…') : esc(label)}</button>`;
  const userOf = id => users.list().find(u => u.id === id);
  // kişisel bağlantıdaki ad (src/welcome-ui.js): yalnız cihazda hiç kullanıcı yokken önerilir; şifreyi kişi kendisi belirler
  const suggestion = () => {
    if (!users.available().ok || users.list().length) return '';
    try { const n = users.cleanName(suggestName?.() || ''); return [...n].length <= users.NAME_MAX ? n : ''; } catch { return ''; }
  };

  function mainView() {
    const av = users.available(), list = users.list(), cur = users.current(), pend = users.pendingUnlock();
    let h = '';
    if (!av.ok) {
      h += `<p class="us-note warn">${av.reason === 'nocrypto'
        ? tx('Bu sayfa güvenli bağlantıyla (https) açılmadığı için tarayıcı şifre işlemlerini sunmuyor; kullanıcı profilleri burada kapalı. Uygulama Misafir olarak çalışır.', 'This page was not opened over a secure connection (https), so the browser offers no password functions; user profiles are off here. The app runs as Guest.')
        : tx('Tarayıcı depolaması kapalı (ör. özel pencere ya da site verisi engeli); kullanıcı profilleri kullanılamıyor. Uygulama Misafir olarak çalışır, ilerleme yalnız bu oturumda kalır.', 'Browser storage is off (for example a private window or blocked site data); user profiles cannot be used. The app runs as Guest and progress lasts only for this session.')}</p>`;
      return h + `<p class="us-note">${HONEST}</p>`;
    }
    if (users.corrupt()) h += `<p class="us-note warn">${tx('Bu cihazdaki kullanıcı listesi okunamadı (bozuk kayıt); kullanıcı yokmuş gibi devam ediliyor. Kayıt silinmedi; yeni bir kullanıcı oluşturulursa eski kayıt yedeklenip yerine yenisi yazılır.', 'The user list on this device could not be read (damaged record); continuing as if there were no users. The record was not deleted; if a new user is created, the old record is backed up and replaced.')}</p>`;
    else { const nd = users.damaged(); if (nd) h += `<p class="us-note warn">${tx(`Kullanıcı listesinde okunamayan ${nd} kayıt var; gösterilmiyor ama silinmedi, verileri de yerinde duruyor.`, `The user list has ${nd} unreadable ${nd === 1 ? 'entry' : 'entries'}; not shown, but not deleted either, and their data is still in place.`)}</p>`; }
    if (start === 'unlock' && pend) h += `<p class="us-lead">${tx(`${esc(pend.name)} için açılışta şifre soruluyor.`, `${esc(pend.name)} asks for a password at startup.`)}</p>`;
    else if (start === 'chooser') h += `<p class="us-lead">${tx('Kim çalışıyor?', 'Who is studying?')}</p>`;
    if (cur) {
      h += `<div class="us-me"><div class="us-me-name"><span class="u-av" aria-hidden="true">${esc(initial(cur.name))}</span><div><b>${esc(cur.name)}</b><small>${tx('Açık kullanıcı · ilerleme ve sınav geçmişi bu profilde', 'Signed in · progress and exam history are in this profile')}</small></div></div>
        <div class="us-grid">
          <button type="button" data-a="signout">${tx('Çıkış yap', 'Sign out')}</button>
          <button type="button" data-a="password">${tx('Şifreyi değiştir', 'Change password')}</button>
          <button type="button" data-a="export">${tx('Dışa aktar', 'Export')}</button>
          <button type="button" data-a="import">${tx('İçe aktar', 'Import')}</button>
        </div>
        <label class="us-check"><input type="checkbox" data-a="lock"${cur.lock ? ' checked' : ''}>${tx('Açılışta şifre sor', 'Ask for password at startup')}</label>
        <button type="button" class="us-danger-link" data-a="delete" data-id="${cur.id}">${tx('Kullanıcıyı sil', 'Delete user')}</button></div>`;
    } else if (!start) {
      h += `<p class="us-note">${tx('Şu an <b>Misafir</b>: ilerleme bu cihazda kullanıcısız saklanır.', 'You are a <b>Guest</b>: progress is stored on this device without a user.')}</p>`;
    }
    const others = list.filter(u => u.id !== cur?.id);
    if (others.length) {
      h += `<h3>${cur ? tx('Bu cihazdaki öteki kullanıcılar', 'Other users on this device') : tx('Bu cihazdaki kullanıcılar', 'Users on this device')}</h3><ul class="us-list">`;
      for (const u of others) {
        h += `<li><span class="u-av" aria-hidden="true">${esc(initial(u.name))}</span><span class="us-who"><b>${esc(u.name)}</b>${u.lastLogin ? `<small>${tx('son giriş', 'last sign-in')} ${esc(day(u.lastLogin))}</small>` : ''}</span>
          <button type="button" class="pri" data-a="signin" data-id="${u.id}">${tx('Giriş yap', 'Sign in')}</button>
          <button type="button" class="us-del" data-a="delete" data-id="${u.id}" title="${tx(`${esc(u.name)} kullanıcısını sil`, `Delete user ${esc(u.name)}`)}" aria-label="${tx(`${esc(u.name)} kullanıcısını sil`, `Delete user ${esc(u.name)}`)}">${tx('Sil', 'Delete')}</button></li>`;
      }
      h += '</ul>';
    }
    const sug = suggestion();
    if (sug) h += `<p class="us-note">${tx(`Sana özel not <b>${esc(sug)}</b> için. Bu adla kendine bir kullanıcı oluşturabilirsin; şifreyi sen belirlersin.`, `The personal note is for <b>${esc(sug)}</b>. You can create a user with this name; you choose the password.`)}</p><div class="us-row"><button type="button" class="pri" data-a="create">${tx(`${esc(sug)} adıyla oluştur`, `Create as ${esc(sug)}`)}</button></div>`;
    h += '<div class="us-row">';
    h += `<button type="button" data-a="create">${tx('Yeni kullanıcı', 'New user')}</button>`;
    if (!cur) h += `<button type="button" data-a="import">${tx('İçe aktar', 'Import')}</button>`;
    if (start) h += `<button type="button" data-a="guest">${tx('Misafir olarak devam et', 'Continue as guest')}</button>`;
    h += '</div>';
    return h + err() + `<p class="us-note small">${HONEST}</p>`;
  }

  function signinView() {
    const u = userOf(target); if (!u) { view = 'main'; return mainView(); }
    return `<form data-f="signin"><p class="us-lead">${tx(`${esc(u.name)} olarak giriş`, `Sign in as ${esc(u.name)}`)}</p>
      ${userField(u.name)}${field(tx('Şifre', 'Password'), 'pw', 'password', 'required', 'current-password')}${err()}
      <div class="us-row">${submit(tx('Giriş yap', 'Sign in'))}${back()}</div>
      <button type="button" class="us-link" data-a="forgot" data-id="${u.id}">${tx('Şifremi unuttum', 'Forgot password')}</button></form>`;
  }
  function createView() {
    const first = users.list().length === 0, guest = !users.current() && users.hasGuestData();
    return `<form data-f="create"><p class="us-lead">${tx('Yeni kullanıcı', 'New user')}</p>
      ${field(tx('Ad', 'Name'), 'name', 'text', `required maxlength="${users.NAME_MAX}"${suggestion() ? ` value="${esc(suggestion())}"` : ''}`, 'username')}
      ${field(tx('Şifre', 'Password'), 'pw', 'password', 'required', 'new-password')}
      ${field(tx('Şifre (tekrar)', 'Password (again)'), 'pw2', 'password', 'required', 'new-password')}
      <p class="us-note small">${tx(`En az ${users.MIN_PW} karakter. Başka bir yerde kullandığın şifreyi kullanma. Unutulursa kurtarılamaz.`, `At least ${users.MIN_PW} characters. Do not use a password you use elsewhere. It cannot be recovered if forgotten.`)}</p>
      ${guest ? `<label class="us-check"><input type="checkbox" name="take"${first ? ' checked' : ''}>${tx('Bu cihazdaki mevcut ilerlemeyi bu kullanıcıya aktar (Misafir\'den kaldırılır)', 'Move the current progress on this device to this user (removed from Guest)')}</label>` : ''}
      ${err()}<div class="us-row">${submit(tx('Oluştur ve giriş yap', 'Create and sign in'))}${back()}</div>
      <p class="us-note small">${tx('Profil yalnız bu cihazda oluşturulur; başka cihazda yoktur.', 'The profile is created on this device only; it does not exist on other devices.')}</p></form>`;
  }
  function passwordView() {
    return `<form data-f="password"><p class="us-lead">${tx('Şifreyi değiştir', 'Change password')}</p>
      ${userField(users.current()?.name || '')}${field(tx('Şu anki şifre', 'Current password'), 'old', 'password', 'required', 'current-password')}
      ${field(tx('Yeni şifre', 'New password'), 'pw', 'password', 'required', 'new-password')}
      ${field(tx('Yeni şifre (tekrar)', 'New password (again)'), 'pw2', 'password', 'required', 'new-password')}
      ${err()}<div class="us-row">${submit(tx('Değiştir', 'Change'))}${back()}</div></form>`;
  }
  function deleteView(forgot) {
    const u = userOf(target); if (!u) { view = 'main'; return mainView(); }
    return `<form data-f="delete"><p class="us-lead">${tx(`${esc(u.name)} kullanıcısını sil`, `Delete user ${esc(u.name)}`)}</p>
      ${forgot ? `<p class="us-note">${tx('Şifre kurtarılamaz: hiçbir yerde kopyası yok. Tek yol profili silip yeniden oluşturmaktır (bu cihazın site verisini silebilen herkes bunu zaten yapabilir).', 'The password cannot be recovered: there is no copy anywhere. The only way is to delete the profile and create it again (anyone who can clear this device\'s site data can do that anyway).')}</p>` : ''}
      <p class="us-note warn">${tx('Profil, ilerlemesi ve sınav geçmişi bu cihazdan kalıcı olarak silinir; geri alınamaz. İstersen önce Dışa aktar ile yedekle.', 'The profile, its progress and its exam history are permanently deleted from this device; this cannot be undone. Back it up with Export first if you like.')}</p>
      ${field(tx('Onay için kullanıcının adını yaz', 'Type the user\'s name to confirm'), 'confirm', 'text', 'required')}
      ${err()}<div class="us-row"><button type="submit" class="danger">${tx('Kalıcı olarak sil', 'Delete permanently')}</button>${back(tx('Vazgeç', 'Cancel'))}</div></form>`;
  }
  function exportView() {
    const cur = users.current();
    const n = Object.keys(users.exportData().progress).length;
    let h = `<p class="us-lead">${tx('Dışa aktar', 'Export')}: ${esc(cur ? cur.name : tx('Misafir', 'Guest'))}</p>
      <p class="us-note">${tx(`Dosyada ad, tarih, ${n} soru kaydı, sınav ayarları ve sınav geçmişi bulunur; şifre ya da şifre özeti yoktur. Başka bir cihazda İçe aktar ile yeni profil olarak eklenebilir ya da bir profille birleştirilebilir.`, `The file holds the name, the date, ${n} question ${n === 1 ? 'record' : 'records'}, exam settings and exam history; no password and no password hash. On another device it can be added as a new profile with Import, or merged into a profile.`)}</p>`;
    if (native() || exportText) {
      exportText ||= JSON.stringify(users.exportData());
      h += `${native() ? `<p class="us-note small">${tx('Uygulama sürümünde dosya indirilemiyor: metni kopyalayıp öteki cihazda İçe aktar alanına yapıştır (ya da web sürümünde dosya olarak dışa aktar).', 'The app version cannot download files: copy the text and paste it into the Import field on the other device (or export it as a file in the web version).')}</p>` : ''}
        <textarea class="us-text" readonly rows="6" aria-label="${tx('Profil metni', 'Profile text')}">${esc(exportText)}</textarea>
        <div class="us-row"><button type="button" class="pri" data-a="copy">${tx('Kopyala', 'Copy')}</button>${back()}</div>`;
    } else {
      h += `<div class="us-row"><button type="button" class="pri" data-a="download">${tx('Dosyayı indir', 'Download file')}</button><button type="button" data-a="showtext">${tx('Metin olarak göster', 'Show as text')}</button>${back()}</div>`;
    }
    return h + err();
  }
  function importView() {
    const cur = users.current();
    if (!imp) {
      return `<form data-f="parse"><p class="us-lead">${tx('İçe aktar', 'Import')}</p>
        <p class="us-note">${tx('Dışa aktarılmış bir profil dosyası (.json) seç ya da metnini yapıştır.', 'Choose an exported profile file (.json) or paste its text.')}</p>
        <label class="us-field"><span>${tx('Dosya', 'File')}</span><input name="file" type="file" accept=".json,application/json"></label>
        <label class="us-field"><span>${tx('ya da metin', 'or text')}</span><textarea name="text" class="us-text" rows="4" spellcheck="false"></textarea></label>
        ${err()}<div class="us-row">${submit(tx('Denetle', 'Check'))}${back()}</div></form>`;
    }
    const n = Object.keys(imp.progress).length;
    let h = `<p class="us-lead">${tx('İçe aktar', 'Import')}: ${esc(imp.name)}</p>
      <p class="us-note">${tx(`${n} soru kaydı, ${imp.history.length} sınav`, `${n} question ${n === 1 ? 'record' : 'records'}, ${imp.history.length} ${imp.history.length === 1 ? 'exam' : 'exams'}`)}${imp.exported ? `, ${tx('dışa aktarma', 'exported')} ${esc(day(Date.parse(imp.exported)))}` : ''}.</p>
      <form data-f="impnew"><h3>${tx('Yeni kullanıcı olarak ekle', 'Add as a new user')}</h3>
      ${field(tx('Ad', 'Name'), 'name', 'text', `required maxlength="${users.NAME_MAX}" value="${esc(imp.name)}"`, 'username')}
      ${field(tx('Şifre', 'Password'), 'pw', 'password', 'required', 'new-password')}
      ${field(tx('Şifre (tekrar)', 'Password (again)'), 'pw2', 'password', 'required', 'new-password')}
      <div class="us-row">${submit(tx('Ekle ve giriş yap', 'Add and sign in'))}</div></form>`;
    if (cur) h += `<h3>${tx(`${esc(cur.name)} profiliyle birleştir`, `Merge into profile ${esc(cur.name)}`)}</h3><p class="us-note small">${tx('Her soruda daha çok cevaplanmış kayıt kalır; sınav geçmişleri tekrarsız birleşir.', 'For each question the record with more answers is kept; exam histories are merged without duplicates.')}</p>
      <div class="us-row"><button type="button" data-a="merge"${busy ? ' disabled' : ''}>${tx('Birleştir', 'Merge')}</button></div>`;
    return h + err() + `<div class="us-row">${back()}</div>`;
  }

  function render() {
    const body = view === 'signin' ? signinView() : view === 'create' ? createView() : view === 'password' ? passwordView()
      : view === 'delete' ? deleteView(false) : view === 'forgot' ? deleteView(true) : view === 'export' ? exportView()
      : view === 'import' ? importView() : mainView();
    dlg.innerHTML = `<div class="us-head"><h2 id="users-title">${tx('Kullanıcılar', 'Users')}</h2><button type="button" class="us-x" data-a="close" aria-label="${tx('Kapat', 'Close')}" title="${tx('Kapat (Esc)', 'Close (Esc)')}">×</button></div><div class="us-body">${body}</div>`;
  }
  // görünüm değişince ilk alana odaklan
  function go(v, id = target) {
    view = v; target = id; msg = ''; busy = false;
    if (v !== 'export') exportText = '';
    if (v !== 'import') imp = null;
    render();
    (dlg.querySelector('.us-body input:not([type=checkbox]):not([type=file]):not([hidden]), .us-body textarea:not([readonly])') || dlg.querySelector('.us-body button'))?.focus();
  }
  function open(mode = null) {
    start = mode;
    if (!dlg.open) dlg.showModal();
    if (mode === 'unlock') { const p = users.pendingUnlock(); if (p) return go('signin', p.id); }
    go('main', null);
  }
  // kullanıcı değişti: bekleyen yazmalar, sonra yeniden yükleme (bütün modüller yeni kullanıcının anahtarlarıyla açılır)
  function switchNow() { users.flushAll(); location.reload(); }
  // Hata: form yeniden kurulmaz (ad, kutucuklar, metin ve "ilerlemeyi aktar" seçimi kalır); yalnız ileti yazılır ve
  // şifre alanları boşaltılır. Hatalı alana odaklanılır.
  const fail = (e, form = null) => {
    busy = false; msg = e?.message || String(e);
    const body = dlg.querySelector('.us-body');
    if (!body) { render(); return; }
    for (const b of body.querySelectorAll('button[type=submit]')) { b.disabled = false; if (b.dataset.l) b.textContent = b.dataset.l; }
    for (const b of body.querySelectorAll('[data-a=merge]')) b.disabled = false;
    const p = document.createElement('p'); p.className = 'us-msg'; p.setAttribute('role', 'alert'); p.textContent = msg;
    body.querySelector('.us-msg')?.remove();
    const row = form?.querySelector(':scope > .us-row');
    if (row) row.before(p);
    else { const note = body.querySelector(':scope > .us-note.small:last-child'); if (note) note.before(p); else body.append(p); }
    const scope = form || body;
    scope.querySelectorAll('input[type=password]').forEach(i => { i.value = ''; });
    const el = e?.code === 'name' ? scope.querySelector('input[name=name]') : e?.code === 'confirm' ? scope.querySelector('input[name=confirm]')
      : scope.querySelector('input[type=password]') || scope.querySelector('input:not([type=checkbox]):not([type=file]):not([hidden]), textarea:not([readonly])');
    if (el) { el.focus(); if (e?.code === 'name' || e?.code === 'confirm') el.select?.(); }
  };
  const setBusy = () => { busy = true; msg = ''; const b = dlg.querySelector('button[type=submit]'); if (b) { b.disabled = true; b.textContent = tx('Bekle…', 'Wait…'); } };

  dlg.addEventListener('close', () => {
    // açılış listesi Esc, Geri ya da × ile kapanırsa bu oturum misafir olarak sürer
    if (start) users.continueAsGuest();
    start = null; view = 'main'; imp = null; exportText = ''; msg = ''; busy = false;
    dlg.replaceChildren();   // yazılan şifreler kapalı pencerenin DOM'unda kalmasın (açılınca yeniden kurulur)
  });
  dlg.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a || busy) return;
    const act = a.dataset.a, id = a.dataset.id || null;
    if (act === 'close') { dlg.close(); return; }
    if (act === 'lock') return;   // change olayında
    if (['main', 'signin', 'create', 'password', 'delete', 'forgot', 'export', 'import'].includes(act)) { go(act, id ?? (act === 'password' ? users.activeId() : target)); return; }
    if (act === 'guest') {
      // kilitli profilde (açılışta şifre) çıkış yapılmaz, yalnız bu oturum misafir
      if (users.current()) { try { users.signOut(); switchNow(); } catch (e2) { fail(e2); } return; }
      users.continueAsGuest(); start = null; dlg.close(); return;
    }
    if (act === 'signout') { try { users.signOut(); switchNow(); } catch (e2) { fail(e2); } return; }
    if (act === 'download') { download(); return; }
    if (act === 'showtext') { exportText = JSON.stringify(users.exportData()); render(); dlg.querySelector('.us-text')?.select(); return; }
    if (act === 'copy') { copyText(); return; }
    if (act === 'merge') {
      try { const n = users.importMerge(imp); notify?.(tx(`Birleştirildi: ${n} soru kaydı alındı`, `Merged: ${n} question ${n === 1 ? 'record' : 'records'} taken over`)); switchNow(); } catch (e2) { fail(e2); }
    }
  });
  dlg.addEventListener('change', e => {
    if (e.target.dataset?.a !== 'lock') return;
    try { users.setLock(users.activeId(), e.target.checked); notify?.(e.target.checked ? tx('Açılışta şifre sorulacak', 'Password will be asked at startup') : tx('Açılışta şifre sorulmayacak', 'No password at startup')); } catch (e2) { e.target.checked = !e.target.checked; fail(e2); }
  });
  dlg.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const f = e.target, kind = f.dataset.f, v = n => f.elements[n]?.value ?? '';
    try {
      if (kind === 'signin') { setBusy(); await users.signIn(target, v('pw')); switchNow(); return; }
      if (kind === 'create' || kind === 'impnew') {
        if (v('pw') !== v('pw2')) throw new Error(tx('Şifreler aynı değil.', 'The passwords do not match.'));
        setBusy();
        if (kind === 'create') await users.create(v('name'), v('pw'), { takeGuest: !!f.elements.take?.checked });
        else await users.importNew(imp, v('name'), v('pw'));
        switchNow(); return;
      }
      if (kind === 'password') {
        if (v('pw') !== v('pw2')) throw new Error(tx('Yeni şifreler aynı değil.', 'The new passwords do not match.'));
        setBusy(); await users.changePassword(users.activeId(), v('old'), v('pw'));
        notify?.(tx('Şifre değiştirildi', 'Password changed')); go('main', null); return;
      }
      if (kind === 'delete') {
        const wasMe = target === users.activeId();
        users.remove(target, v('confirm'));
        if (wasMe) { switchNow(); return; }
        notify?.(tx('Kullanıcı silindi', 'User deleted')); go('main', null); return;
      }
      if (kind === 'parse') {
        const file = f.elements.file?.files?.[0];
        let text = v('text').trim();
        if (file) {
          if (file.size > users.IMPORT_MAX) throw new Error(tx('Dosya çok büyük (en çok 2 MB).', 'The file is too large (2 MB at most).'));
          text = await file.text();
        }
        if (!text) throw new Error(tx('Bir dosya seç ya da metni yapıştır.', 'Choose a file or paste the text.'));
        imp = users.parseImport(text); msg = ''; render();
        dlg.querySelector('.us-body input[name=pw]')?.focus();
      }
    } catch (e2) { fail(e2, f); }
  });

  function fileName() {
    const cur = users.current();
    const slug = (cur ? cur.name : tx('misafir', 'guest')).toLocaleLowerCase(LOC).normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || tx('profil', 'profile');
    return `anatomi3d-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
  }
  function download() {
    try {
      const blob = new Blob([JSON.stringify(users.exportData(), null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = fileName(); a.hidden = true;
      dlg.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      notify?.(tx('Profil dosyası indirildi', 'Profile file downloaded'));
    } catch (e) { fail(e); }
  }
  async function copyText() {
    const ta = dlg.querySelector('.us-text'); if (!ta) return;
    try { await navigator.clipboard.writeText(ta.value); notify?.(tx('Kopyalandı', 'Copied')); return; } catch { /* izin yok: seçip eski yolla dene */ }
    ta.focus(); ta.select();
    try { document.execCommand('copy'); notify?.(tx('Kopyalandı', 'Copied')); } catch { msg = tx('Kopyalanamadı: metni seçip elle kopyala.', 'Could not copy: select the text and copy it by hand.'); render(); }
  }

  // Başka sekmede açık kullanıcı silinirse bu sekme ona yazmaya devam etmesin: misafir olarak yeniden aç
  window.addEventListener('storage', e => {
    if (e.key !== users.REG_KEY && e.key !== null) return;
    const id = users.activeId();
    if (id && !users.list().some(u => u.id === id)) { location.reload(); return; }
    if (dlg.open && !busy && view === 'main') render();
  });

  // açılış: şifre bekleyen profil ya da kullanıcı listesi
  if (users.pendingUnlock()) open('unlock');
  else if (users.needsChooser()) open('chooser');

  // Geri tuşu (main.js topLayer): alt görünümden (Yeni kullanıcı, Şifreyi değiştir, Sil, İçe aktar…) önce listeye
  // döner; true dönerse pencere açık kalır. Listedeyken false: pencere kapanır.
  function backNav() {
    if (!dlg.open || busy || view === 'main') return false;
    go('main', null);
    return true;
  }

  return { open, render, back: backNav };
}
