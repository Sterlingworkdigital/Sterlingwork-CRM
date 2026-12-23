/* The front door: password, then authenticator code. The CRM only starts once the session has passed both. */
{
  const box = $('gate'), H = s => { box.innerHTML = `<div class="gc"><div class="gm">sterlingwork<i></i></div>${s}</div>`; box.querySelector('input:not([readonly])')?.focus() };
  const arrived = new URLSearchParams(location.hash.slice(1)), kind = arrived.get('type'), linkError = arrived.get('error_description');
  let needsPassword = kind === 'invite' || kind === 'recovery', note = linkError ? 'That link has expired or was already used. Ask for a new one below.' : '', running = false;
  const msg = t => { const m = $('g-msg'); if (m) m.textContent = t };
  const plain = e => /invalid login/i.test(e.message) ? "That email and password don't match." : /rate|too many|429/i.test(e.message + e.status) ? 'Too many tries. Wait a minute, then try again.' : /invalid.*(totp|code)|mfa/i.test(e.message) ? "That code didn't work. Wait for the next one and try again." : /fetch|network/i.test(e.message) ? "Can't reach the server. Check your connection and try again." : e.message;
  async function submit(e, fn) { e.preventDefault(); const b = e.target.querySelector('.main'); b.disabled = true; msg(''); try { await fn() } catch (x) { msg(plain(x)); b.disabled = false } }
  const ok = ({ data, error }) => { if (error) throw error; return data };
  const code = '<label>6-digit code<input id="g-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required></label>';
  const out = '<button type="button" class="link" id="g-out">Use a different account</button>';
  const bindOut = () => { $('g-out').onclick = signOut };

  function signIn() {
    H(`<h1>Sign in</h1><form id="g-f"><label>Email<input id="g-e" type="email" autocomplete="username" required></label><label>Password<input id="g-p" type="password" autocomplete="current-password" required></label><p id="g-msg" role="alert"></p><button class="btn main">Continue</button></form><button class="link" id="g-forgot">Forgotten your password?</button>`);
    msg(note); note = '';
    $('g-f').onsubmit = e => submit(e, async () => { ok(await sb.auth.signInWithPassword({ email: $('g-e').value.trim(), password: $('g-p').value })); await next() });
    $('g-forgot').onclick = () => { const v = $('g-e').value; H(`<h1>Reset your password</h1><form id="g-f"><label>Email<input id="g-e" type="email" autocomplete="username" required></label><p id="g-msg" role="alert"></p><button class="btn main">Send the link</button></form><button class="link" id="g-back">Back to sign in</button>`); $('g-e').value = v; $('g-back').onclick = signIn;
      $('g-f').onsubmit = e => submit(e, async () => { ok(await sb.auth.resetPasswordForEmail($('g-e').value.trim(), { redirectTo: location.origin + '/' })); note = 'If that email has an account, a reset link is on its way.'; signIn() }) };
  }
  function setPassword() {
    H(`<h1>Choose a password</h1><p>At least 12 characters. Three or four random words work well.</p><form id="g-f"><label>New password<input id="g-p" type="password" autocomplete="new-password" minlength="12" required></label><label>Type it again<input id="g-p2" type="password" autocomplete="new-password" minlength="12" required></label><p id="g-msg" role="alert"></p><button class="btn main">Save password</button></form>`);
    $('g-f').onsubmit = e => submit(e, async () => { if ($('g-p').value !== $('g-p2').value) throw new Error("Those two don't match."); ok(await sb.auth.updateUser({ password: $('g-p').value })); needsPassword = false; await next() });
  }
  async function enroll() {
    for (const f of ok(await sb.auth.mfa.listFactors()).all) if (f.status === 'unverified') await sb.auth.mfa.unenroll({ factorId: f.id });
    const f = ok(await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator ' + new Date().toISOString().slice(0, 16) }));
    H(`<h1>Set up two-step login</h1><p>Scan this with Google Authenticator, 1Password or Apple Passwords, then type the code it shows.</p><img id="g-qr" alt="QR code for your authenticator app" width="168" height="168"><details><summary>Can't scan it?</summary><p>Type this key into the app instead:</p><code id="g-key"></code></details><form id="g-f">${code}<p id="g-msg" role="alert"></p><button class="btn main">Turn it on</button></form>${out}`);
    $('g-qr').src = f.totp.qr_code; $('g-key').textContent = f.totp.secret; bindOut();
    $('g-f').onsubmit = e => submit(e, async () => { ok(await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: $('g-code').value.replace(/\s/g, '') })); await next() });
  }
  function verify(id) {
    H(`<h1>Enter your code</h1><p>Open your authenticator app and type the code for Sterling Work CRM.</p><form id="g-f">${code}<p id="g-msg" role="alert"></p><button class="btn main">Sign in</button></form>${out}`); bindOut();
    $('g-f').onsubmit = e => submit(e, async () => { ok(await sb.auth.mfa.challengeAndVerify({ factorId: id, code: $('g-code').value.replace(/\s/g, '') })); await next() });
  }
  async function next() {
    const { session } = ok(await sb.auth.getSession()); if (!session) return signIn();
    const lvl = ok(await sb.auth.mfa.getAuthenticatorAssuranceLevel());
    if (lvl.nextLevel === 'aal2' && lvl.currentLevel !== 'aal2') return verify(ok(await sb.auth.mfa.listFactors()).totp[0].id);
    if (needsPassword) return setPassword();
    if (lvl.currentLevel !== 'aal2') return enroll();
    const { data, error } = await sb.from('members').select('user_id').limit(1); if (error) throw error;
    if (!data.length) { H(`<h1>You don't have access yet</h1><p>You're signed in as <b id="g-who"></b>, but this account hasn't been added to the CRM.</p><button class="btn" id="g-out">Sign out</button>`); $('g-who').textContent = session.user.email; return bindOut() }
    box.remove(); document.body.classList.remove('locked'); $('signout').title = 'Signed in as ' + session.user.email; $('signout').onclick = signOut;
    if (/access_token|error=/.test(location.hash)) history.replaceState(null, '', location.pathname);
    running = true; start(null);
  }
  async function signOut() { running = false; try { await sb.auth.signOut({ scope: 'local' }) } finally { location.replace(location.pathname) } }
  (async () => {
    let c; try { const r = await fetch('/api/config'); c = await r.json(); if (!r.ok) throw c } catch (e) {
      return H(e?.error === 'wrong_key' ? '<h1>Wrong Supabase key</h1><p>SUPABASE_PUBLISHABLE_KEY in Vercel holds a secret key. Replace it with the publishable one, then make a new secret key in Supabase.</p>' : e?.error ? '<h1>Almost there</h1><p>Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel under Settings, Environment Variables, then redeploy.</p>' : "<h1>Can't reach the CRM</h1><p>Check your connection, then reload the page.</p>") }
    sb = supabase.createClient(c.url, c.key, { auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
    sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && running) location.replace(location.pathname) });
    try { await next() } catch (e) { note = plain(e); signIn() }
  })();
}
