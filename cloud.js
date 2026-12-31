/* Cloud sync — sign-in (username + password, Google, or an old email account) with Firebase. Local storage stays the main copy;
   when signed in, progress is merged with users/{uid} in Firestore so it follows the account to any device.
   The Firebase SDK is only downloaded when someone signs in (or was signed in before), so the app still
   loads fast and works fully offline / where Google is blocked. */
(function () {
  'use strict';
  const CFG = {
    apiKey: 'AIzaSyCfXLR9AATeJOPhuOEuCeBuWOxGioto-mk',
    authDomain: 'hsk-app-f985e.firebaseapp.com',
    projectId: 'hsk-app-f985e',
    storageBucket: 'hsk-app-f985e.firebasestorage.app',
    messagingSenderId: '585486234156',
    appId: '1:585486234156:web:ffd85c1994505a85cd9789'
  };
  const SDK = 'https://www.gstatic.com/firebasejs/12.11.0/';
  const META_KEY = 'hskmm.cloud';
  const PUSH_DELAY = 8000, MIN_PULL_GAP = 60000, LOAD_TIMEOUT = 20000;

  /* Username accounts: Firebase only knows email + password, so "aung123" is kept there as aung123@user.invalid.
     ".invalid" can never be a real mail domain, so nobody can receive a reset mail for it. NEVER change this ending:
     every username account would stop working. A forgotten password is reset with E:\\hsk-app\\tools\\accounts. */
  const UDOM = '@user.invalid', USER_OK = /^[a-z0-9_]{4,20}$/;
  const RESERVED = /^(admin|administrator|teacher|support|system|official|guest|root|user|jade|jadehsk|jadechinese|xuechinese)\d*$/;
  const cleanUser = v => String(v || '').trim().toLowerCase();
  const loginMail = v => { v = cleanUser(v); return v.includes('@') ? v : v + UDOM; };
  const shownLogin = m => String(m || '').endsWith(UDOM) ? m.slice(0, -UDOM.length) : String(m || '');
  const userErr = v => { v = cleanUser(v); return !v ? 'user-missing' : !USER_OK.test(v) ? 'user-bad' : RESERVED.test(v) ? 'user-reserved' : ''; };

  const readMeta = () => { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } };
  const writeMeta = m => { try { if (m) localStorage.setItem(META_KEY, JSON.stringify(m)); else localStorage.removeItem(META_KEY); } catch (e) { } };

  let meta = readMeta();
  // device id (one per browser/app install) and the cached premium state for this account + device
  const DEV_KEY = 'hskmm.devid', PREM_KEY = 'hskmm.prem';
  function devId() { let d = ''; try { d = localStorage.getItem(DEV_KEY) || ''; if (!d) { d = 'd' + Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint32Array(2)), x => x.toString(36)).join(''); localStorage.setItem(DEV_KEY, d); } } catch (e) { d = 'nostore'; } return d; }
  function premWrite(p) { try { if (p) localStorage.setItem(PREM_KEY, JSON.stringify(p)); else localStorage.removeItem(PREM_KEY); } catch (e) { /* ignore */ } }
  // Jade+ = a redeem code or the one-month free trial, on at most MAX_DEV devices of the account
  const MAX_DEV = 2, TRIAL_DAYS = 7;
  /* ONE SWITCH for going live (rules: project doc claude/access-rules.md).
     false = test phase: every lock open, no Jade+ (no trial started, no Jade+ look/benefits/redeem).
     true  = Free/Guest locks + Jade+ (7-day trial, codes, 2 devices) all on at once. */
  const JADE_LIVE = false;
  window.JADE_LIVE = JADE_LIVE;
  function premRead() {
    let p = null; try { p = JSON.parse(localStorage.getItem(PREM_KEY) || 'null'); } catch (e) { /* ignore */ }
    const uid = (user && user.uid) || meta.uid, now = Date.now();
    const none = { active: false, full: false, until: 0, code: '', src: '', trialUntil: 0, devs: [] };
    if (!p || !uid || p.uid !== uid || p.dev !== devId()) return none;
    const live = !!p.src && (p.until === -1 || p.until > now);
    return { active: live && !p.full, full: live && !!p.full, until: p.until, code: p.code || '', src: p.src || '', trialUntil: p.trialUntil || 0, devs: p.devs || [] };
  }
  function devName() {
    const u = navigator.userAgent || '';
    const os = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Device';
    const app = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 'app' : 'browser';
    return os + ' · ' + app;
  }
  let H = null;                 // hooks from app.js: get(), set(state), changed()
  let fb = null, loading = null, auth = null, db = null;
  let user = null;              // firebase user
  let phase = meta.uid ? 'restoring' : 'out';  // out | restoring | busy | ok | error
  let errCode = '', pushT = null, lastPull = 0, syncing = null, again = false;

  /* ---------- merge two saved states (never loses progress from either device) ---------- */
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  function pickCard(a, b) {
    if (!a) return b; if (!b) return a;
    const na = num(a.right) + num(a.wrong), nb = num(b.right) + num(b.wrong);
    if (na !== nb) return na > nb ? a : b;
    return String(a.last || '') >= String(b.last || '') ? a : b;
  }
  function merge(L, R) {
    if (!R) return L; if (!L) return R;
    const la = num(L.resetAt), ra = num(R.resetAt);
    if (la !== ra) {                 // one device pressed "start over": the side that has not seen it is dropped
      const keep = la > ra ? L : R;
      return Object.assign({}, keep, { settings: L.settings || keep.settings });
    }
    const newer = num(L._mt) >= num(R._mt) ? L : R;
    const o = Object.assign({}, R, L);
    o.cards = {};
    new Set([...Object.keys(L.cards || {}), ...Object.keys(R.cards || {})]).forEach(id => { o.cards[id] = pickCard((L.cards || {})[id], (R.cards || {})[id]); });
    o.days = {};
    new Set([...Object.keys(L.days || {}), ...Object.keys(R.days || {})]).forEach(d => {
      const a = (L.days || {})[d] || {}, b = (R.days || {})[d] || {};
      o.days[d] = Object.assign({}, b, a);   // keep every field (study seconds, lessons…), then the counters take the larger side
      ['learned', 'reviewed', 'quiz', 'sec', 'lessons'].forEach(k => { const m = Math.max(num(a[k]), num(b[k])); if (m || k in a || k in b) o.days[d][k] = m; });
    });
    o.xp = Math.max(num(L.xp), num(R.xp));
    o.quizBest = Math.max(num(L.quizBest), num(R.quizBest));
    o.lessonBest = Object.assign({}, R.lessonBest || {});
    Object.entries(L.lessonBest || {}).forEach(([k, v]) => { o.lessonBest[k] = Math.max(num(v), num(o.lessonBest[k])); });
    // lesson progress: practice totals and reviews already done
    o.lessonTot = Object.assign({}, R.lessonTot || {}, L.lessonTot || {});
    o.lrev = Object.assign({}, R.lrev || {}, L.lrev || {});
    o.jadeBest = Object.assign({}, R.jadeBest || {});
    Object.entries(L.jadeBest || {}).forEach(([k, v]) => { o.jadeBest[k] = Math.max(num(v), num(o.jadeBest[k])); });
    // 绕口令 best times (ms): the faster one wins
    if (L.twist || R.twist) { o.twist = Object.assign({}, R.twist || {}); Object.entries(L.twist || {}).forEach(([k, v]) => { o.twist[k] = o.twist[k] ? Math.min(num(v), num(o.twist[k])) : num(v); }); }
    o.inkUsed = Math.max(num(L.inkUsed), num(R.inkUsed)); // ink spent in games (S.xp itself never goes down)
    // game 合字: stars, best scores and lanterns — the higher number wins
    if (L.hezi || R.hezi) { const a = L.hezi || {}, b = R.hezi || {}; o.hezi = Object.assign({}, b, a); if (a.seen || b.seen) o.hezi.seen = 1;
      ['st', 'best', 'col', 'bon', 'buy', 'use', 'own'].forEach(f => { const m = o.hezi[f] = Object.assign({}, b[f] || {}); Object.entries(a[f] || {}).forEach(([k, v]) => { m[k] = Math.max(num(v), num(m[k])); }); }); }
    // game 火车调度: stars, best scores and tickets — the higher number wins
    if (L.huoche || R.huoche) { const a = L.huoche || {}, b = R.huoche || {}; o.huoche = Object.assign({}, b, a);
      ['st', 'best', 'tk', 'buy', 'use', 'own', 'seen'].forEach(f => { const m = o.huoche[f] = Object.assign({}, b[f] || {}); Object.entries(a[f] || {}).forEach(([k, v]) => { m[k] = Math.max(num(v), num(m[k])); }); }); }
    // game 小店老板: stars, money ever earned, things bought, goods sold — the higher number wins
    if (L.xiaodian || R.xiaodian) { const a = L.xiaodian || {}, b = R.xiaodian || {}; o.xiaodian = Object.assign({}, b, a); o.xiaodian.won = Math.max(num(a.won), num(b.won));
      ['st', 'best', 'up', 'kn', 'buy', 'use', 'own', 'seen'].forEach(f => { const m = o.xiaodian[f] = Object.assign({}, b[f] || {}); Object.entries(a[f] || {}).forEach(([k, v]) => { m[k] = Math.max(num(v), num(m[k])); }); }); }
    o.jadeTot = Object.assign({}, R.jadeTot || {}, L.jadeTot || {});
    o.reviewChecks = Object.assign({}, R.reviewChecks || {});
    Object.entries(L.reviewChecks || {}).forEach(([k, v]) => { o.reviewChecks[k] = Object.assign({}, o.reviewChecks[k] || {}, v); });
    const ls = num(L.savedAt), rs = num(R.savedAt);
    o.saved = ls === rs ? [...new Set([...(L.saved || []), ...(R.saved || [])])] : (ls > rs ? L.saved : R.saved) || [];
    o.savedAt = Math.max(ls, rs);
    // bookmarks from the tools: { key: [±time, …] }, minus = taken off; the later change wins
    if (L.marks || R.marks) { o.marks = Object.assign({}, R.marks || {}); Object.entries(L.marks || {}).forEach(([k, v]) => { if (!o.marks[k] || Math.abs(num(v[0])) >= Math.abs(num(o.marks[k][0]))) o.marks[k] = v; }); }
    const lp = L.placement, rp = R.placement;
    o.placement = lp && rp ? (num(lp.at) >= num(rp.at) ? lp : rp) : (lp || rp);
    o.settings = Object.assign({}, newer.settings || L.settings);
    // name and avatar carry their own change time: the later edit wins even if the other device saved something more recently
    const ls2 = L.settings || {}, rs2 = R.settings || {};
    [['nameAt', ['name', 'nameAt']], ['avatarAt', ['avatar', 'avatarAt']]].forEach(([at, keys]) => {
      if (num(ls2[at]) === num(rs2[at])) return;
      const src = num(ls2[at]) > num(rs2[at]) ? ls2 : rs2;
      keys.forEach(k => { if (k in src) o.settings[k] = src[k]; });
    });
    if ('curLv' in newer) o.curLv = newer.curLv;
    if ('azBy' in newer) o.azBy = newer.azBy;
    o._mt = Math.max(num(L._mt), num(R._mt));
    return o;
  }
  const isEmpty = s => !s || (!Object.keys(s.cards || {}).length && !num(s.xp) && !Object.keys(s.lessonBest || {}).length && !Object.keys(s.jadeBest || {}).length && !s.placement);

  /* ---------- Firebase loading ---------- */
  function load() {
    if (fb) return Promise.resolve(fb);
    if (loading) return loading;
    const timeout = new Promise((_, rej) => setTimeout(() => rej({ code: 'load-failed' }), LOAD_TIMEOUT));
    loading = Promise.race([Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]), timeout])
      .then(([A, U, F]) => {
        const app = A.initializeApp(CFG);
        auth = U.getAuth(app);
        db = F.getFirestore(app);
        fb = { U, F };
        U.onAuthStateChanged(auth, u => {
          user = u;
          if (u) {
            meta = { uid: u.uid, email: u.email || '', name: u.displayName || '', provider: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || '', lastSync: meta.uid === u.uid ? meta.lastSync : 0, edited: meta.uid === u.uid ? meta.edited : 0 };
            writeMeta(meta);
            sync(true);
            if (JADE_LIVE) setTimeout(() => window.HSKCloud.premiumCheck().catch(() => { /* offline: keep the cached state */ }), 1500);
          } else {
            meta = {}; writeMeta(null); premWrite(null); phase = 'out'; changed();
          }
        });
        return fb;
      })
      .catch(e => { loading = null; throw (e && e.code) ? e : { code: 'load-failed' }; });
    return loading;
  }
  const changed = () => { if (H && H.changed) H.changed(); };
  function fail(e) {
    const quiet = e && /popup-closed|cancelled-popup|user-cancelled/.test(e.code || '');
    if (!quiet) errCode = (e && e.code) || 'unknown';
    phase = user ? 'ok' : meta.uid ? 'error' : 'out'; changed(); throw e;
  }

  /* ---------- sync: pull → merge → push ---------- */
  function sync(force) {
    if (!user || !fb) return Promise.resolve();
    if (syncing) { again = true; return syncing; }
    if (!force && Date.now() - lastPull < 3000) return Promise.resolve();
    phase = 'busy'; changed();
    const { F } = fb, ref = F.doc(db, 'users', user.uid);
    syncing = F.getDoc(ref).then(snap => {
      lastPull = Date.now();
      let remote = null;
      if (snap.exists()) { try { remote = JSON.parse(snap.data().data); } catch (e) { remote = null; } }
      const local = H.get();
      // the account's copy replaces this device's only at the very first sync after signing in. Later on an account without any
      // study progress yet must be merged too, or a name / avatar / bookmark changed here is put back to the old one
      const merged = !remote ? local : isEmpty(local) && !meta.lastSync && !meta.edited ? Object.assign({}, remote) : merge(local, remote);
      if (JSON.stringify(merged) !== JSON.stringify(local)) H.set(merged);
      return F.setDoc(ref, { data: JSON.stringify(merged), updatedAt: Date.now(), email: user.email || '', v: 1 });
    }).then(() => {
      meta.lastSync = Date.now(); writeMeta(meta); phase = 'ok'; errCode = ''; changed();
    }).catch(e => {
      errCode = (e && e.code) || 'unknown'; phase = 'error'; changed();
    }).finally(() => {
      syncing = null;
      if (again) { again = false; sync(true); }
    });
    return syncing;
  }
  function queue() {
    if (!user) return;
    clearTimeout(pushT);
    pushT = setTimeout(() => sync(true), PUSH_DELAY);
  }
  function flush() { if (user && pushT) { clearTimeout(pushT); pushT = null; sync(true); } }

  /* ---------- public API ---------- */
  const withAuth = fn => { errCode = ''; return load().then(() => fn(fb.U)).catch(fail); };
  window.HSKCloud = {
    init(hooks) {
      H = hooks;
      if (meta.uid) load().catch(e => { errCode = e.code || 'load-failed'; phase = 'error'; changed(); });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flush();
        else if (user && Date.now() - lastPull > MIN_PULL_GAP) sync(true);
      });
      window.addEventListener('online', () => { if (meta.uid && !fb) load().catch(() => { }); else if (user) sync(true); });
    },
    status() { return { phase, err: errCode, email: (user && user.email) || meta.email || '', login: shownLogin((user && user.email) || meta.email), isUser: String((user && user.email) || meta.email || '').endsWith(UDOM), name: (user && user.displayName) || meta.name || '', lastSync: meta.lastSync || 0, signedIn: !!(user || meta.uid), provider: (user && user.providerData && user.providerData[0] && user.providerData[0].providerId) || meta.provider || '' }; },
    queue,
    syncNow() { if (!fb && meta.uid) return load().catch(fail); return sync(true); },
    preload() { if (!fb) load().catch(() => { }); },
    google() {
      const go = U => {
        const p = new U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
        const r = U.signInWithPopup(auth, p);   // opened straight from the tap, so phones don't block the window
        phase = 'busy'; changed();
        return r;
      };
      errCode = '';
      if (fb) return go(fb.U).catch(fail);
      return withAuth(go);
    },
    shownLogin,
    userErr,
    // v = username, or the email of an older account
    signIn(v, pw) {
      if (!cleanUser(v)) return Promise.reject({ code: 'user-missing' });
      if (!pw) return Promise.reject({ code: 'auth/missing-password' });
      return withAuth(U => { phase = 'busy'; changed(); return U.signInWithEmailAndPassword(auth, loginMail(v), pw); });
    },
    signUp(v, pw) {
      const bad = userErr(v) || (!pw ? 'auth/missing-password' : pw.length < 6 ? 'auth/weak-password' : '');
      if (bad) return Promise.reject({ code: bad });
      const name = String(v).trim();
      return withAuth(U => {
        phase = 'busy'; changed();
        return U.createUserWithEmailAndPassword(auth, loginMail(v), pw).then(cr => U.updateProfile(cr.user, { displayName: name }).then(() => { meta.name = name; writeMeta(meta); }, () => { }));
      });
    },
    changePw(oldPw, newPw) {
      if (!oldPw || !newPw) return Promise.reject({ code: 'auth/missing-password' });
      if (newPw.length < 6) return Promise.reject({ code: 'auth/weak-password' });
      return load().then(() => {
        if (!user) throw { code: 'not-signed-in' };
        const { U } = fb;
        return U.reauthenticateWithCredential(user, U.EmailAuthProvider.credential(user.email, oldPw)).then(() => U.updatePassword(user, newPw));
      }).catch(e => { throw { code: /invalid-credential|wrong-password/.test((e && e.code) || '') ? 'pw-old' : (e && e.code) || 'unknown' }; });
    },
    touch() { if (meta.uid) { meta.edited = 1; writeMeta(meta); } },   // name / avatar edited on this device
    setName(name) { if (user && fb) fb.U.updateProfile(user, { displayName: name }).then(() => { meta.name = name; writeMeta(meta); }, () => { }); },
    /* ---------- Jade+: redeem codes + one-month free trial ----------
       codes/{CODE}  { days (0 = no end), note, createdAt, uid, email, claimedAt }  — a code belongs to one ACCOUNT
       trials/{uid}  { start: server time, dev }  — written once, the rules refuse any change
       trialDevs/{device}  { uid, at }  — a device gives a trial to one account only (stops new-account farming)
       members/{uid} { devices: { [deviceId]: { at, nm } } }  — Jade+ works on at most MAX_DEV devices;
                     another device can take over a slot (the oldest one drops out). */
    deviceId() { return devId(); },
    premium() { return JADE_LIVE ? premRead() : { active: false, full: false, until: 0, code: '', src: '', trialUntil: 0, devs: [] }; },
    premiumCheck() {
      return load().then(async () => {
        if (!user) { premWrite(null); return premRead(); }
        const { F } = fb, me = devId(), now = Date.now(), uid = user.uid;
        const mref = F.doc(db, 'members', uid), tref = F.doc(db, 'trials', uid);
        const [qs, ms, ts] = await Promise.all([
          F.getDocs(F.query(F.collection(db, 'codes'), F.where('uid', '==', uid))),
          F.getDoc(mref).catch(() => null), F.getDoc(tref).catch(() => null)]);
        // best code
        let code = '', cUntil = 0;
        qs.forEach(d => { const c = d.data(), u = c.days ? (c.claimedAt || 0) + c.days * 864e5 : -1;
          if (!code || u === -1 || (cUntil !== -1 && u > cUntil)) { code = d.id; cUntil = u; } });
        // trial: start it the first time this account is checked, unless this device already gave a trial to another account
        let tStart = ts && ts.exists() && ts.data().start ? ts.data().start.toMillis() : 0;
        if (ts && !ts.exists()) {
          try {
            const dref = F.doc(db, 'trialDevs', me), ds = await F.getDoc(dref);
            if (!ds.exists() || ds.data().uid === uid) {
              const b = F.writeBatch(db);
              if (!ds.exists()) b.set(dref, { uid, at: F.serverTimestamp() });
              b.set(tref, { start: F.serverTimestamp(), dev: me });
              await b.commit(); tStart = now;
            }
          } catch (e) { /* rules not ready / offline: no trial this time */ }
        }
        const tUntil = tStart ? tStart + TRIAL_DAYS * 864e5 : 0;
        const codeLive = code && (cUntil === -1 || cUntil > now), trialLive = tUntil > now;
        let src = '', until = 0;
        if (codeLive) { src = 'code'; until = cUntil; }
        if (trialLive && until !== -1 && tUntil > until) { src = src || 'trial'; if (!codeLive) until = tUntil; }
        // device slots (only while Jade+ is live)
        let devs = (ms && ms.exists() && ms.data().devices) || {}, full = false;
        if (src && ms) {
          if (devs[me]) { if (now - (devs[me].at || 0) > 6 * 36e5) { devs[me] = { at: now, nm: devName() }; F.setDoc(mref, { devices: devs }, { merge: false }).catch(() => { }); } }
          else if (Object.keys(devs).length < MAX_DEV) { devs[me] = { at: now, nm: devName() }; await F.setDoc(mref, { devices: devs }).catch(() => { }); }
          else full = true;
        }
        const list = Object.keys(devs).map(id => ({ id, at: devs[id].at || 0, nm: devs[id].nm || 'Device', me: id === me })).sort((a, b) => b.at - a.at);
        premWrite({ uid, dev: me, src, code: codeLive ? code : '', until, trialUntil: tUntil, full, devs: list, at: now });
        if (H && H.prem) H.prem();
        return premRead();
      });
    },
    // use Jade+ on this device: frees the slot of the device used longest ago (or the one given)
    premiumTakeover(dropId) {
      return load().then(async () => {
        if (!user) throw { code: 'not-signed-in' };
        const { F } = fb, me = devId(), ref = F.doc(db, 'members', user.uid), snap = await F.getDoc(ref);
        const devs = (snap.exists() && snap.data().devices) || {};
        const ids = Object.keys(devs).filter(id => id !== me).sort((a, b) => (devs[a].at || 0) - (devs[b].at || 0));
        while (ids.length >= MAX_DEV) { const id = dropId && ids.includes(dropId) ? dropId : ids[0]; delete devs[id]; ids.splice(ids.indexOf(id), 1); dropId = null; }
        devs[me] = { at: Date.now(), nm: devName() };
        await F.setDoc(ref, { devices: devs });
        return this.premiumCheck();
      });
    },
    // take a device off the account's Jade+ list
    premiumRemoveDevice(id) {
      return load().then(async () => {
        if (!user) throw { code: 'not-signed-in' };
        const { F } = fb, ref = F.doc(db, 'members', user.uid), snap = await F.getDoc(ref);
        const devs = (snap.exists() && snap.data().devices) || {}; delete devs[id];
        await F.setDoc(ref, { devices: devs });
        return this.premiumCheck();
      });
    },
    redeem(raw) {
      const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      return load().then(() => {
        if (!user) throw { code: 'not-signed-in' };
        if (code.length < 6) throw { code: 'code-not-found' };
        const { F } = fb, ref = F.doc(db, 'codes', code);
        return F.runTransaction(db, async tx => {
          const snap = await tx.get(ref);
          if (!snap.exists()) throw { code: 'code-not-found' };
          const c = snap.data();
          if (c.uid && c.uid !== user.uid) throw { code: 'code-used' };
          if (c.uid === user.uid) return;
          tx.update(ref, { uid: user.uid, email: user.email || '', claimedAt: Date.now() });
        });
      }).then(() => this.premiumCheck(), e => { throw (e && e.code && /^code-|not-signed/.test(e.code)) ? e : { code: (e && e.code) || 'network' }; });
    },
    // admin only (the Firestore rules refuse everyone else)
    adminList() { return load().then(() => { const { F } = fb; return F.getDocs(F.query(F.collection(db, 'codes'), F.orderBy('createdAt', 'desc'), F.limit(300))).then(qs => qs.docs.map(d => Object.assign({ id: d.id }, d.data()))); }); },
    adminCreate(count, days, note) {
      const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', part = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), x => ABC[x % ABC.length]).join('');
      return load().then(() => {
        const { F } = fb, b = F.writeBatch(db), out = [];
        for (let i = 0; i < Math.min(50, count); i++) { const id = 'JADE-' + part() + '-' + part(); out.push(id); b.set(F.doc(db, 'codes', id), { days: days || 0, note: String(note || '').slice(0, 60), createdAt: Date.now(), uid: null, device: null, email: '', claimedAt: 0 }); }
        return b.commit().then(() => out);
      });
    },
    adminReset(id) { return load().then(() => { const { F } = fb; return F.updateDoc(F.doc(db, 'codes', id), { uid: null, device: null, email: '', claimedAt: 0 }); }); },
    adminDevices(uid) { return load().then(() => { const { F } = fb; return F.getDoc(F.doc(db, 'members', uid)).then(d => { const v = (d.exists() && d.data().devices) || {}; return Object.keys(v).map(id => ({ id, at: v[id].at || 0, nm: v[id].nm || 'Device' })); }); }); },
    adminClearDevices(uid) { return load().then(() => { const { F } = fb; return F.setDoc(F.doc(db, 'members', uid), { devices: {} }); }); },
    adminDelete(id) { return load().then(() => { const { F } = fb; return F.deleteDoc(F.doc(db, 'codes', id)); }); },
    // feedback: one document per message in feedback/ (create-only; the Telegram bot forwards and marks it sent)
    feedback(o) {
      return load().then(() => {
        if (!user) throw { code: 'not-signed-in' };
        const { F } = fb;
        return F.addDoc(F.collection(db, 'feedback'), { uid: user.uid, email: shownLogin(user.email), name: user.displayName || meta.name || '', cat: String(o.cat || 'other').slice(0, 20), text: String(o.text || '').slice(0, 2000), ver: String(o.ver || '').slice(0, 40), ua: String(o.ua || '').slice(0, 200), lang: String(o.lang || '').slice(0, 5), ts: Date.now(), sent: false });
      });
    },
    resetPw(email) { return withAuth(U => U.sendPasswordResetEmail(auth, email)); },
    signOut() {
      // the device copy is wiped after sign-out, so the cloud must have everything first
      clearTimeout(pushT); pushT = null;
      if (!user || !fb) return Promise.reject({ code: 'sync-pending' });
      return sync(true).then(() => {
        if (phase === 'error') throw { code: 'sync-pending' };
        return fb.U.signOut(auth);
      }).then(() => { user = null; meta = {}; writeMeta(null); phase = 'out'; changed(); });
    }
  };

  /* ---------- UI strings ---------- */
  const STR = {
    my: {
      acct_user_ph: 'Username (အကောင့်ဟောင်းဆို email)', acct_user_rule: 'Username က အင်္ဂလိပ်စာလုံးနဲ့ ဂဏန်း ၄ လုံးကနေ ၂၀ အထိ။ ဥပမာ aung123', pw_show: 'စကားဝှက် ပြ / ဖျောက်', acct_forgot_user: 'စကားဝှက်မေ့ရင် app ပေးတဲ့ဆရာကို ကိုယ့် username ပြောပြီး စကားဝှက်အသစ် တောင်းပါ။', su_h: 'အကောင့် ဖွင့်ပြီးပါပြီ', su_tx: 'ဒါကို အခု screenshot ရိုက်ထားပါ။ ဖုန်းပြောင်းရင် ဒီနှစ်ခုနဲ့ ပြန်ဝင်ရပါမယ်။ တခြားသူကို မပြပါနဲ့။', su_pw: 'စကားဝှက်', su_ok: 'ရိုက်ပြီးပြီ', pw_old: 'စကားဝှက်ဟောင်း', pw_new: 'စကားဝှက်အသစ် (အနည်းဆုံး ၆ လုံး)', pw_done: 'စကားဝှက် ပြောင်းပြီးပါပြီ', 'cerr_user-missing': 'Username ရိုက်ထည့်ပါ', 'cerr_user-bad': 'Username မှာ အင်္ဂလိပ်စာလုံး၊ ဂဏန်း နဲ့ _ ပဲ သုံးပါ (၄ လုံးကနေ ၂၀ အထိ၊ space မပါရ)', 'cerr_user-reserved': 'ဒီ username ကို သုံးလို့မရပါ — နောက်တစ်ခု ရွေးပါ', 'cerr_pw-old': 'စကားဝှက်ဟောင်း မှားနေတယ်',
      wl_title: 'တရုတ်စာကို မြန်မာလို လေ့လာမယ်', wl_sub: 'စာအုပ်အတိုင်း သင်ခန်းစာ၊ စကားလုံးကတ်၊ quiz',
      wl_login: 'အကောင့်ဝင်မယ်', wl_signup: 'အကောင့်အသစ် ဖွင့်မယ်',
      acct_name: 'နာမည် (app ထဲမှာ ပြမယ့်နာမည်)', acct_need_name: 'နာမည် ရိုက်ထည့်ပါ',
      acct_have: 'အကောင့် ရှိပြီးသားလား?', acct_no: 'အကောင့် မရှိသေးဘူးလား?',
      pf_title: 'ကိုယ်ရေးအချက်အလက်', pf_sub: 'နာမည်၊ အကောင့်၊ စကားဝှက်',
      pf_account: 'အကောင့်', pf_guest: 'အကောင့် မဝင်ရသေးပါ', pf_guest_go: 'အကောင့်ဝင်မယ် / ဖွင့်မယ်',
      pf_method: 'ဝင်ထားတဲ့နည်း', pf_m_google: 'Google', pf_m_password: 'Username + စကားဝှက်',
      pf_pw: 'စကားဝှက် ပြောင်းမယ်', pf_pw_sub: 'စကားဝှက်ဟောင်းကို ရိုက်ပြီး အသစ် သတ်မှတ်ပါ', pf_pw_google: 'Google အကောင့်နဲ့ ဝင်ထားလို့ စကားဝှက်ကို Google မှာပဲ ပြောင်းရပါတယ်',
      acct_title: 'အကောင့်နဲ့ Sync', acct_sub_out: 'ဖုန်းပြောင်းလည်း မှတ်တမ်း မပျောက်အောင်', acct_sub_in: 'Sync ဖွင့်ထားသည် · {email}',
      acct_intro: 'အကောင့်နဲ့ဆိုရင် လေ့ကျင့်ခန်း၊ စကားလုံး၊ ရမှတ်တွေကို သိမ်းထားပေးမယ်။ ဖုန်းပြောင်းရင်လည်း ဒီအကောင့်နဲ့ ပြန်ဝင်လိုက်ရင် အကုန်ပြန်ရမယ်။',
      acct_google: 'Google နဲ့ ဝင်မယ်', acct_or: 'ဒါမှမဟုတ်',
      acct_email: 'Username', acct_pw: 'စကားဝှက် (အနည်းဆုံး ၆ လုံး)',
      acct_in: 'ဝင်မယ်', acct_up: 'အကောင့်အသစ် ဖွင့်မယ်', acct_forgot: 'စကားဝှက် မေ့သွားပြီလား',
      acct_reset_sent: 'စကားဝှက်ပြောင်းဖို့ လင့်ကို email ပို့ပြီးပြီ (Spam ထဲလည်း ကြည့်ပါ)',
      acct_need_email: 'Username အရင် ရိုက်ထည့်ပါ',
      acct_signed: 'ဝင်ထားသော အကောင့်', acct_last: 'နောက်ဆုံး sync: {t}', acct_never: 'မ sync ရသေးပါ',
      acct_sync: 'အခု sync လုပ်မယ်', acct_out: 'အကောင့်မှ ထွက်မယ်',
      acct_out_note: 'ထွက်လိုက်ရင် ဒီဖုန်းထဲက မှတ်တမ်းကို ဖျက်ပါမယ်။ Cloud မှာ သိမ်းပြီးသားမို့ ဒီအကောင့်နဲ့ ပြန်ဝင်ရင် အကုန်ပြန်ရမယ်။',
      'cerr_sync-pending': 'Cloud မှာ မသိမ်းရသေးလို့ အခု ထွက်လို့ မရသေးပါ — အင်တာနက် (ဒါမှမဟုတ် VPN) ချိတ်ပြီး ပြန်စမ်းပါ',
      acct_busy: 'Sync လုပ်နေသည်…', acct_ok: 'Sync ပြီးပါပြီ', acct_restoring: 'ချိတ်ဆက်နေသည်…',
      acct_privacy: 'ကိုယ်ရေးအချက်အလက်: Username (Google ဆိုရင် email နဲ့ နာမည်) နဲ့ app ထဲက လေ့လာမှုမှတ်တမ်း (ကတ်၊ XP၊ ရမှတ်၊ ဆက်တင်) ကိုပဲ Google Firebase မှာ သိမ်းပါတယ်။ မရောင်းပါ၊ မမျှဝေပါ။',
      acct_vpn: 'တရုတ် network (SIM/WiFi) ပေါ်မှာ အကောင့်ဖွင့်တာ၊ ဝင်တာအတွက် VPN လိုပါတယ်။ တစ်ခါဝင်ပြီးရင် VPN မပါလည်း ဆက်လေ့လာလို့ရပြီး၊ မှတ်တမ်းကို အင်တာနက် (VPN) ပြန်ရတဲ့အခါ သိမ်းပေးမယ်။',
      me_cloud_cta: 'အကောင့်ဝင်ပြီး မှတ်တမ်းကို cloud မှာ သိမ်းပါ',
      'cerr_load-failed': 'ချိတ်ဆက်လို့ မရပါ — အင်တာနက် ဒါမှမဟုတ် VPN ကို စစ်ပါ',
      'cerr_auth/network-request-failed': 'အင်တာနက် ချိတ်ဆက်မှု မရပါ',
      'cerr_auth/invalid-credential': 'Username ဒါမှမဟုတ် စကားဝှက် မှားနေတယ်',
      'cerr_auth/wrong-password': 'Username ဒါမှမဟုတ် စကားဝှက် မှားနေတယ်',
      'cerr_auth/user-not-found': 'ဒီ username နဲ့ အကောင့် မရှိသေးပါ',
      'cerr_auth/email-already-in-use': 'ဒီ username ကို တခြားသူ ယူထားပြီ — နောက်တစ်ခု ရွေးပါ (ဥပမာ နောက်မှာ ဂဏန်းထည့်)',
      'cerr_auth/weak-password': 'စကားဝှက် အနည်းဆုံး ၆ လုံး ထားပါ',
      'cerr_auth/invalid-email': 'Username ပုံစံ မှားနေတယ်',
      'cerr_auth/missing-password': 'စကားဝှက် ရိုက်ထည့်ပါ',
      'cerr_auth/too-many-requests': 'ကြိုးစားတာ များသွားလို့ ခဏနေမှ ပြန်စမ်းပါ',
      'cerr_auth/popup-blocked': 'Google ဝင်တဲ့ window ပွင့်မလာပါ — Chrome ဒါမှမဟုတ် Safari မှာ ဖွင့်ပါ၊ ဒါမှမဟုတ် username နဲ့ ဝင်ပါ',
      'cerr_auth/operation-not-supported-in-this-environment': 'ဒီမှာ Google နဲ့ ဝင်လို့ မရပါ — username နဲ့ ဝင်ပါ',
      'cerr_auth/unauthorized-domain': 'ဒီ website ကို Firebase မှာ ခွင့်ပြုမထားသေးပါ',
      'cerr_permission-denied': 'Cloud မှာ သိမ်းခွင့် မရပါ',
      cerr_unavailable: 'အင်တာနက် ချိတ်ဆက်မှု မရပါ — နောက်မှ အလိုလို sync လုပ်ပါမယ်',
      cerr_unknown: 'တစ်ခုခု မှားသွားတယ် — ပြန်စမ်းကြည့်ပါ'
    },
    en: {
      acct_user_ph: 'Username (or email for older accounts)', acct_user_rule: '4 to 20 English letters and numbers, for example aung123', pw_show: 'Show / hide password', acct_forgot_user: 'Forgot your password? Tell the teacher who gave you the app your username and ask for a new password.', su_h: 'Account created', su_tx: 'Take a screenshot of this now. You need both to sign in on another phone. Do not show it to anyone.', su_pw: 'Password', su_ok: 'Done', pw_old: 'Old password', pw_new: 'New password (6+ characters)', pw_done: 'Password changed', 'cerr_user-missing': 'Enter a username', 'cerr_user-bad': 'Use only English letters, numbers and _ (4 to 20, no spaces)', 'cerr_user-reserved': 'This username cannot be used — choose another', 'cerr_pw-old': 'The old password is wrong',
      wl_title: 'Learn Chinese in Burmese', wl_sub: 'Textbook lessons, flashcards, quizzes',
      wl_login: 'Sign in', wl_signup: 'Create account',
      acct_name: 'Name (shown in the app)', acct_need_name: 'Enter your name',
      acct_have: 'Already have an account?', acct_no: "Don't have an account?",
      pf_title: 'Personal details', pf_sub: 'Name, account, password',
      pf_account: 'Account', pf_guest: 'Not signed in', pf_guest_go: 'Sign in / create account',
      pf_method: 'Signed in with', pf_m_google: 'Google', pf_m_password: 'Username + password',
      pf_pw: 'Change password', pf_pw_sub: 'Enter your old password, then a new one', pf_pw_google: 'You signed in with Google, so change your password in your Google account',
      acct_title: 'Account & sync', acct_sub_out: 'Keep your progress when you change phones', acct_sub_in: 'Sync on · {email}',
      acct_intro: 'Your exercises, words and scores are saved to your account. Sign in with it on a new phone and everything comes back.',
      acct_google: 'Continue with Google', acct_or: 'or',
      acct_email: 'Username', acct_pw: 'Password (6+ characters)',
      acct_in: 'Sign in', acct_up: 'Create account', acct_forgot: 'Forgot password?',
      acct_reset_sent: 'Password reset link sent (check Spam too)', acct_need_email: 'Enter your username first',
      acct_signed: 'Signed in as', acct_last: 'Last sync: {t}', acct_never: 'Not synced yet',
      acct_sync: 'Sync now', acct_out: 'Sign out',
      acct_out_note: 'Signing out removes the progress from this phone. It is saved in the cloud, so sign in again to get it all back.',
      'cerr_sync-pending': 'Not saved to the cloud yet, so you cannot sign out — connect to the internet (or VPN) and try again',
      acct_busy: 'Syncing…', acct_ok: 'Synced', acct_restoring: 'Connecting…',
      acct_privacy: 'Privacy: only your username (email and name for Google) and your study progress (cards, XP, scores, settings) are stored in Google Firebase. It is never sold or shared.',
      acct_vpn: 'On Chinese networks you need a VPN to create an account or sign in. After that you can study without it; progress is saved when the connection (VPN) is back.',
      me_cloud_cta: 'Sign in to keep your progress in the cloud',
      'cerr_load-failed': 'Could not connect — check your internet or VPN',
      'cerr_auth/network-request-failed': 'No internet connection',
      'cerr_auth/invalid-credential': 'Wrong username or password', 'cerr_auth/wrong-password': 'Wrong username or password',
      'cerr_auth/user-not-found': 'No account with this username',
      'cerr_auth/email-already-in-use': 'This username is taken — choose another (for example, add a number)',
      'cerr_auth/weak-password': 'Use at least 6 characters', 'cerr_auth/invalid-email': 'Invalid username',
      'cerr_auth/missing-password': 'Enter a password', 'cerr_auth/too-many-requests': 'Too many tries — wait a moment',
      'cerr_auth/popup-blocked': 'The Google window did not open — use Chrome or Safari, or sign in with a username',
      'cerr_auth/operation-not-supported-in-this-environment': 'Google sign-in is not supported here — use a username',
      'cerr_auth/unauthorized-domain': 'This website is not authorised in Firebase yet',
      'cerr_permission-denied': 'Not allowed to save to the cloud', cerr_unavailable: 'Offline — will sync later', cerr_unknown: 'Something went wrong — try again'
    },
    zh: {
      acct_user_ph: '用户名（旧账号请填邮箱）', acct_user_rule: '4 到 20 个英文字母或数字，例如 aung123', pw_show: '显示 / 隐藏密码', acct_forgot_user: '忘记密码时，请把用户名告诉给你应用的老师，请老师重设密码。', su_h: '账号已创建', su_tx: '请现在截图保存。换手机时要用这两项登录。不要给别人看。', su_pw: '密码', su_ok: '已截图', pw_old: '旧密码', pw_new: '新密码（至少 6 位）', pw_done: '密码已修改', 'cerr_user-missing': '请输入用户名', 'cerr_user-bad': '只能用英文字母、数字和 _（4 到 20 位，不能有空格）', 'cerr_user-reserved': '这个用户名不能使用——请换一个', 'cerr_pw-old': '旧密码不对',
      wl_title: '用缅甸语学中文', wl_sub: '课本课文、生词卡、练习',
      wl_login: '登录', wl_signup: '注册新账号',
      acct_name: '名字（在应用里显示）', acct_need_name: '请输入名字',
      acct_have: '已经有账号？', acct_no: '还没有账号？',
      pf_title: '个人信息', pf_sub: '名字、账号、密码',
      pf_account: '账号', pf_guest: '还没登录', pf_guest_go: '登录 / 注册',
      pf_method: '登录方式', pf_m_google: 'Google', pf_m_password: '用户名 + 密码',
      pf_pw: '修改密码', pf_pw_sub: '先输入旧密码，再设置新密码', pf_pw_google: '你用 Google 登录，请在 Google 账号里修改密码',
      acct_title: '账号与同步', acct_sub_out: '换手机也不丢学习记录', acct_sub_in: '同步已开启 · {email}',
      acct_intro: '练习、生词和成绩都会保存在你的账号里。换手机后用同一个账号登录，记录就都回来了。',
      acct_google: '用 Google 登录', acct_or: '或',
      acct_email: '用户名', acct_pw: '密码（至少 6 位）',
      acct_in: '登录', acct_up: '注册新账号', acct_forgot: '忘记密码？',
      acct_reset_sent: '重置密码的链接已发到邮箱（也看看垃圾邮件）', acct_need_email: '请先输入用户名',
      acct_signed: '当前账号', acct_last: '上次同步：{t}', acct_never: '还没有同步',
      acct_sync: '立即同步', acct_out: '退出登录',
      acct_out_note: '退出后会删除这台手机上的记录。记录已保存在云端，用这个账号重新登录就能全部找回。',
      'cerr_sync-pending': '还没保存到云端，暂时不能退出——请连接网络（或 VPN）后再试',
      acct_busy: '正在同步…', acct_ok: '已同步', acct_restoring: '正在连接…',
      acct_privacy: '隐私：只在 Google Firebase 保存你的用户名（Google 登录时为邮箱和名字）和学习记录（卡片、XP、成绩、设置），不会出售或分享。',
      acct_vpn: '在中国网络下，注册和登录需要 VPN。登录一次后，没有 VPN 也能继续学习，网络（VPN）恢复后会自动保存记录。',
      me_cloud_cta: '登录，把学习记录保存到云端',
      'cerr_load-failed': '无法连接——请检查网络或 VPN',
      'cerr_auth/network-request-failed': '网络连接失败',
      'cerr_auth/invalid-credential': '用户名或密码错误', 'cerr_auth/wrong-password': '用户名或密码错误',
      'cerr_auth/user-not-found': '这个用户名还没有账号',
      'cerr_auth/email-already-in-use': '这个用户名已被使用——请换一个（例如加数字）',
      'cerr_auth/weak-password': '密码至少 6 位', 'cerr_auth/invalid-email': '用户名格式不对',
      'cerr_auth/missing-password': '请输入密码', 'cerr_auth/too-many-requests': '尝试次数太多，请稍后再试',
      'cerr_auth/popup-blocked': 'Google 登录窗口没有打开——请用 Chrome 或 Safari，或用用户名登录',
      'cerr_auth/operation-not-supported-in-this-environment': '这里不支持 Google 登录——请用用户名',
      'cerr_auth/unauthorized-domain': '这个网站还没在 Firebase 授权',
      'cerr_permission-denied': '没有权限保存到云端', cerr_unavailable: '网络不可用，稍后会自动同步', cerr_unknown: '出错了，请再试一次'
    }
  };
  Object.keys(STR).forEach(l => { if (window.I18N && window.I18N[l]) Object.assign(window.I18N[l], STR[l]); });
  window.HSKCloud._merge = merge; // for tests
})();
