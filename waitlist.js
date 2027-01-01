// Waitlist: saves the email in Firestore (project mono-e46cb), collection "waitlist",
// through Firestore's REST API. One document per sign-up, random id.
// Bot protection, three layers:
//  1. App Check with Fraud Defense (reCAPTCHA Enterprise, invisible, score-based): when firebase-config.js is filled in, every
//     request carries an App Check token. Firestore only refuses requests without one after
//     "Enforce" is switched on in the Firebase console.
//  2. Firestore rules (firestore.rules): valid email only, known fields, fresh timestamp,
//     no throwaway email domains, nobody can read the list from outside.
//  3. A hidden trap field: people never see it, bots fill it. Filled = nothing is sent.
{
  const CFG = window.MONO_FIREBASE || {};
  const PROJECT = CFG.projectId || 'mono-e46cb';
  const TEMP = ['10minutemail.com', '10minutemail.net', 'mailinator.com', 'guerrillamail.com',
    'guerrillamail.net', 'sharklasers.com', 'yopmail.com', 'temp-mail.org', 'temp-mail.io',
    'tempmail.com', 'tempmailo.com', 'trashmail.com', 'getnada.com', 'dispostable.com',
    'maildrop.cc', 'throwawaymail.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com',
    'emailondeck.com'];
  // Letters, digits and . _ % + - before the @; a real-looking domain after it. Same check as firestore.rules.
  const ok = e => /^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) && e.length < 200;
  const temp = e => TEMP.includes(e.split('@')[1]);

  // Typo help: if the domain is one letter away from a big provider (gmial.com,
  // hotmal.com, gmail.con...), suggest the fix once. Any other address goes through.
  const BIG = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com', 'live.com', 'walla.co.il', 'walla.com'];
  const REAL = ['mail.com', 'email.com', 'ymail.com', 'gmx.com', 'me.com', 'mac.com', 'aol.com', 'msn.com', 'live.co.uk', 'yahoo.co.uk', 'hotmail.co.uk', 'hotmail.fr', 'outlook.fr'];
  const TYPOS = { 'gmial.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmaill.com': 'gmail.com',
    'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.om': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmil.com': 'hotmail.com',
    'outlok.com': 'outlook.com', 'outloo.com': 'outlook.com', 'outllok.com': 'outlook.com',
    'yahho.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com',
    'iclod.com': 'icloud.com', 'icoud.com': 'icloud.com', 'iclud.com': 'icloud.com', 'icloud.co': 'icloud.com' };
  // Edit distance of at most one: one letter added, missing, changed, or two swapped.
  const near = (a, b) => {
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  };
  const suggest = e => {
    const [name, dom] = e.split('@');
    if (!dom || BIG.includes(dom) || REAL.includes(dom)) return null;
    const fix = TYPOS[dom] || BIG.find(b => near(dom, b));
    return fix ? name + '@' + fix : null;
  };

  // App Check: load only when the config is filled in, and only once the visitor starts
  // using the form (focus or typing in the email field, or submit). Until then nothing from
  // Google reCAPTCHA loads, so no data goes to Google just for opening the page.
  let appCheck = null, loading = null;
  const ready = () => loading || (loading = (CFG.apiKey && CFG.appId && CFG.recaptchaSiteKey)
    ? Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js')
      ]).then(([app, ac]) => {
        const fb = app.initializeApp({ apiKey: CFG.apiKey, appId: CFG.appId, projectId: PROJECT });
        appCheck = { ac, inst: ac.initializeAppCheck(fb, {
          provider: new ac.ReCaptchaEnterpriseProvider(CFG.recaptchaSiteKey),
          isTokenAutoRefreshEnabled: true
        }) };
      }).catch(() => { appCheck = null; })
    : Promise.resolve());

  // One document per email: its id is the SHA-256 of the email, so the same email can
  // only be created once. Firestore refuses a second create (409), and the rules check
  // that the id really is the email's hash.
  async function idFor(email) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  }

  async function save(email) {
    await ready();
    const headers = { 'Content-Type': 'application/json' };
    if (appCheck) {
      try { headers['X-Firebase-AppCheck'] = (await appCheck.ac.getToken(appCheck.inst, false)).token; }
      catch (e) { /* no token: Firestore decides once App Check is enforced */ }
    }
    const url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT +
      '/databases/(default)/documents/waitlist?documentId=' + (await idFor(email)) +
      (CFG.apiKey ? '&key=' + encodeURIComponent(CFG.apiKey) : '');
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ fields: {
        email: { stringValue: email },
        at: { timestampValue: new Date().toISOString() },
        lang: { stringValue: (navigator.language || '').slice(0, 12) }
      } })
    });
    if (r.ok || r.status === 409) return;   // 409: already on the list, same message as a new sign-up
    throw new Error('status ' + r.status);
  }

  function wire(formId, inputId, noteId) {
    const f = document.getElementById(formId);
    if (!f) return;
    const input = document.getElementById(inputId);
    const note = document.getElementById(noteId);
    const trap = f.querySelector('.hp input');
    for (const ev of ['focus', 'input']) input.addEventListener(ev, () => { ready(); }, { once: true });
    const say = (t, good, bad) => { note.textContent = t; note.classList.toggle('ok', !!good); input.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
    const done = () => { input.value = ''; say('You\u2019re on the list. We\u2019ll email you when Mono is out.', true); };
    let offered = null;
    const offer = fix => {
      note.textContent = 'Did you mean ';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fix'; b.textContent = fix;
      b.addEventListener('click', () => { input.value = fix; offered = null; f.requestSubmit(); });
      note.append(b, '?');
      note.classList.remove('ok');
      input.setAttribute('aria-invalid', 'false');
    };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (trap && trap.value) return done();          // bot: pretend it worked, send nothing
      if (!ok(email)) return say('That email doesn\u2019t look right.', false, true);
      if (temp(email)) return say('Please use your regular email, not a temporary one.', false, true);
      const fix = suggest(email);
      if (fix && offered !== email) { offered = email; return offer(fix); }   // ask once; a second tap sends it as typed
      const btn = f.querySelector('button');
      btn.disabled = true;
      say('Saving\u2026');
      try {
        await save(email);
        done();
      } catch (err) {
        say('Something went wrong. Try again, or email monolauncher@gmail.com.');
      } finally {
        btn.disabled = false;
      }
    });
  }

  wire('join', 'email1', 'note1');
}
