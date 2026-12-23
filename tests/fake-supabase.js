/* Stand-in for the Supabase library, used only by tests/browser.test.py */
{ const L = k => JSON.parse(sessionStorage.getItem(k) || 'null'), P = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
  const DB = window.__rows = L('rows') || {}, st = () => L('st') || {}, up = o => P('st', { ...st(), ...o }), R = (data, error = null) => Promise.resolve({ data, error });
  const user = { email: 'hello@sterlingwork.co.uk' }; let feed;
  window.__push = (e, r) => feed({ eventType: e, new: e === 'DELETE' ? {} : r, old: r });
  const factors = () => st().factor || [];
  const table = t => { const q = { f: {}, op: 'select' };
    const run = () => { if (t === 'members') return R(st().stranger ? [] : [{ user_id: 'a' }]);
      if (st().aal !== 'aal2' || window.__down) return R(null, { code: window.__down ? 'offline' : '42501', message: 'x' });
      if (q.op === 'upsert') { [].concat(q.rows).forEach(r => { DB[r.collection + '/' + r.id] = structuredClone(r.data) }); P('rows', DB); return R([].concat(q.rows).map(r => ({ id: r.id }))) }
      if (q.op === 'delete') { delete DB[q.f.collection + '/' + q.f.id]; P('rows', DB); return R(null) }
      return R(Object.entries(DB).slice(q.from, q.to + 1).map(([k, data]) => ({ collection: k.split('/')[0], id: k.split('/')[1], data }))) };
    const o = { select: () => o, order: () => o, limit: () => o, range: (a, b) => { q.from = a; q.to = b; return o }, eq: (k, v) => { q.f[k] = v; return o }, upsert: r => { q.op = 'upsert'; q.rows = r; return o }, delete: () => { q.op = 'delete'; return o }, then: (a, b) => run().then(a, b) }; return o };
  window.supabase = { createClient: () => { if (/type=(invite|recovery)/.test(location.hash)) { up({ in: true, aal: 'aal1' }); location.hash = '' } return {
    from: table, channel: () => { const c = { on: (a, b, f) => { feed = f; return c }, subscribe: f => { setTimeout(() => f('SUBSCRIBED'), 5); return c } }; return c },
    auth: { onAuthStateChange() {}, getSession: () => R({ session: st().in ? { user } : null }), signOut: () => { up({ in: false, aal: null }); return R({}) },
      signInWithPassword: ({ password }) => password === 'right-password' ? (up({ in: true, aal: 'aal1' }), R({})) : R(null, { message: 'Invalid login credentials' }),
      resetPasswordForEmail: () => R({}), updateUser: ({ password }) => { window.__pw = password; return R({}) },
      mfa: { getAuthenticatorAssuranceLevel: () => R({ currentLevel: st().aal, nextLevel: factors().some(f => f.status === 'verified') ? 'aal2' : 'aal1' }), listFactors: () => R({ all: factors(), totp: factors().filter(f => f.status === 'verified') }),
        unenroll: ({ factorId }) => { up({ factor: factors().filter(f => f.id !== factorId) }); return R({}) }, enroll: () => { up({ factor: [...factors(), { id: 'f' + factors().length, status: 'unverified' }] }); return R({ id: factors().at(-1).id, totp: { qr_code: 'data:image/svg+xml;utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><path d="M1 1h3v3h-3zM5 1h3v3h-3zM1 5h3v3h-3zM5 5h1v1h-1zM7 7h1v1h-1z"/></svg>', secret: 'TESTONLYKEY' } }) },
        challengeAndVerify: ({ factorId, code }) => code === '123456' ? (up({ aal: 'aal2', factor: factors().map(f => f.id === factorId ? { ...f, status: 'verified' } : f) }), R({})) : R(null, { message: 'Invalid TOTP code entered' }) } } } } } }
