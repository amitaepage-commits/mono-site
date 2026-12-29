// Waitlist: saves the email in Firestore (project mono-e46cb), collection "waitlist".
// One document per sign-up with a random id (an email id would let anyone check who
// signed up). Duplicates are possible and harmless. No API key: the Firestore rules in
// firestore.rules let anyone create one entry, and nobody read, change or delete one
// from the web. You read the list in the Firebase console > Firestore > waitlist.
{
  const PROJECT = 'mono-e46cb';
  const ok = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length < 200;

  async function save(email) {
    const url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT +
      '/databases/(default)/documents/waitlist';
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: {
        email: { stringValue: email },
        at: { timestampValue: new Date().toISOString() },
        lang: { stringValue: (navigator.language || '').slice(0, 12) }
      } })
    });
    if (r.ok) return;
    throw new Error('status ' + r.status);
  }

  function wire(formId, inputId, noteId) {
    const f = document.getElementById(formId);
    if (!f) return;
    const input = document.getElementById(inputId);
    const note = document.getElementById(noteId);
    const say = (t, good) => { note.textContent = t; note.classList.toggle('ok', !!good); };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (!ok(email)) return say('That email doesn\u2019t look right.');
      const btn = f.querySelector('button');
      btn.disabled = true;
      say('Saving\u2026');
      try {
        await save(email);
        input.value = '';
        say('You\u2019re on the list. We\u2019ll email you when Mono is out.', true);
      } catch (err) {
        say('Something went wrong. Try again, or email monolauncher@gmail.com.');
      } finally {
        btn.disabled = false;
      }
    });
  }

  wire('join', 'email1', 'note1');
  wire('join2', 'email2', 'note2');
}
