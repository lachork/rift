/* ===== Answering what they buy =====
   Best for this game and Most winning are planned from the two teams. This file changes that plan for what the enemies have actually bought:
     1. look    each enemy's items, finished ones and parts, added up from Riot's stat lines: armor, magic resist, health, healing, shields, crit, damage
     2. asks    what that calls for, each with a strength from 0 to about 1.2: armor pen, magic pen, damage off their health, anti-heal, staying alive...
                Everything is measured against what's normal at this point of the game (the gold they have in items), so three early Chain Vests count
     3. plan    a small search over the items you haven't bought: swap one in, or move one up. Each change is judged with the same maths as the build (CALC, with
                their real items) plus the asks, and has to be clearly better. An ask names who bought what, so every change comes with its reason
   Every item, changed or not, gets one short plain sentence (REACT.say): who bought what and what the item does about it, or what it does for your champion.
   What stays: items you own, your first item, the item the champion is built around. The changed plan depends on the two teams and their items, not on the
   order things were bought in, and an ask that is on stays on until it has clearly faded, so the path doesn't flip back and forth.
   On a device without League's feed you can say what an enemy is building (game.fb, two taps). It takes the same road as the real items, and the feed replaces it. */
let foeFeed = false; /* League's feed has reported the enemies' items in this match: what you marked by hand no longer counts */
const REACT = (() => {
  const cl = (x, a = 0, b = 1.2) => Math.max(a, Math.min(b, x)), has = (f, t) => (f.f || []).includes(t), tag = (f, t) => ((f.an || []).find(x => x[0] === t) || [0, 0])[1], own1 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /* what you can tell Rift about an enemy, and the items that stand in for it in the maths */
  const MARKS = { ar: ["Armor", "armor"], mr: ["Magic resist", "magic resist"], hp: ["Health", "a big health bar"], heal: ["Healing", "healing"], sh: ["Shields", "shields"], fed: ["Ahead", ""] };
  const STAND = { ar: () => ["Frozen Heart", "Plated Steelcaps"], mr: () => ["Force of Nature", "Mercury's Treads"], hp: () => ["Warmog's Armor", "Giant's Belt"], heal: f => [f.dt === "AP" ? (f.r === "Support" ? "Moonstone Renewer" : "Riftmaker") : "Bloodthirster"], sh: () => ["Locket of the Iron Solari"], fed: f => [...f.core, ...f.lt].slice(0, 3) };
  const marksOf = id => { const m = game.fb && typeof game.fb === "object" && !Array.isArray(game.fb) && own1(game.fb, id) ? game.fb[id] : null; return Array.isArray(m) ? m.filter(t => own1(MARKS, t)) : []; };

  /* ----- 1. each enemy's items added up. by: which item brought what, so a reason can name it ----- */
  function look(f, names, marks){
    const B = { f, names, g: 0, ar: 0, mr: 0, hp: 0, heal: 0, sh: 0, crit: 0, as: 0, leth: 0, ah: 0, off: 0, fed: 0, by: {}, marks }, put = (t, n, v) => { if (v > 0) { B[t] += v; (B.by[t] = B.by[t] || []).push([n, v]); } };
    for (const n of names) { const o = CALC.item(n), g = gold(n); B.g += g;
      for (const t of ["ar", "mr", "hp", "crit", "as", "leth"]) put(t, n, o[t] || 0); put("heal", n, CALC.healOf(n, f)); put("sh", n, CALC.shieldOf(n, f)); if (CALC.AH_ALL.includes(n)) put("ah", n, 1);
      if (!BOOTSN.test(n) && (o.ad || o.ap || o.crit || o.leth || o.as)) put("off", n, g * (o.hp || o.ar || o.mr ? .6 : 1)); }
    for (const t in B.by) B.by[t].sort((p, q) => (gold(q[0]) >= 2100) - (gold(p[0]) >= 2100) || q[1] - p[1]);
    return B;
  }
  const memo = new Map();
  /* the enemies as they are now: { k: a key for caches, m: champion -> items, fw: champion -> weight, L: look() per enemy, avg: gold in items, man: marked by hand }. null when nothing is known */
  function now(foes){
    if (!A || !A.itemMeta || !foes.length || !foes.every(f => (game.foes || []).includes(f.id))) return null;
    const man = !foeFeed, m = {}; if (!man && !liveFoes) return null;
    for (const f of foes) { const l = man ? [...new Set(marksOf(f.id).flatMap(x => STAND[x](f)))].filter(n => A.itemMeta[n]) : [...(liveFoes.m[f.id] || []), ...((liveFoes.p || {})[f.id] || [])]; if (l.length) m[f.id] = l; }
    if (!Object.keys(m).length) return null; const k = (man ? "man" : "") + foes.map(f => f.id + ":" + (man ? marksOf(f.id).join("+") : (m[f.id] || []).join("+"))).join(";") + (!man && liveFoes.s ? JSON.stringify([foes.map(f => liveFoes.s[f.id] || 0), liveFoes.me]) : ""), sc = f => (!man && liveFoes.s && liveFoes.s[f.id]) || [0, 0]; if (memo.has(k)) return memo.get(k);
    /* by hand we only know what you said: everyone counts as a mid-game enemy, and Ahead as one with much more */
    const L = foes.map(f => { const B = look(f, m[f.id] || [], man ? marksOf(f.id) : null); if (man) B.g = B.marks.includes("fed") ? 7600 : 4000; [B.up, B.kb] = sc(f); B.w = Math.max(0, B.g + B.up); return B; }), avg = L.reduce((t, B) => t + B.g, 0) / L.length, fw = {};
    /* ahead: clearly more than the rest of the team, in items, kills and levels */
    for (const B of L) { const o = L.filter(x => x !== B), oa = o.length ? o.reduce((t, x) => t + x.w, 0) / o.length : B.w; B.lead = (B.w + 1200) / (oa + 1200); B.fed = B.w - oa >= 1500 ? cl((B.lead - 1.3) / .7, 0, 1) : 0; fw[B.f.id] = Math.round(cl(B.lead, .7, 1.6) * 20) / 20; }
    const N = { k, m, fw, L, avg, man, lean: man ? 0 : liveFoes.me || 0 }; if (memo.size > 60) memo.clear(); memo.set(k, N); return N;
  }
  /* before anyone has bought anything: the champions alone, so the slot that keeps you alive can still be picked for who is there */
  const blank = foes => ({ k: "", m: {}, fw: {}, L: foes.map(f => look(f, [], [])), avg: 0, man: false, none: true });

  /* ----- words: short and plain. A reason names one enemy and one item, a second one only when it fits ----- */
  let stay = false; /* the item was already in this place: say it stays next, not that it "comes now" */ let row = true; /* boots are second in the row on screen, so later items count one further: the words match the numbers you see */
  const MAX = 96, label = n => n.replace(/^The /, "the "), top1 = (B, t) => (B.by[t] || [[""]])[0][0], nth = i => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh"][i + (i > 0 && row ? 1 : 0)] || "last", when = (i, lock) => i <= lock ? stay ? "is still next" : "comes now" : `${stay ? "stays" : "comes"} ${nth(i)}`;
  const fit = (...l) => l.find(x => x && x.length <= MAX) || l[l.length - 1];
  /* "Darius bought Thornmail and Sejuani Frozen Heart", or "Darius is building armor" when you marked it */
  function who(N, rows, t, word, two){
    const R = rows.filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]), top = R.filter(x => x[1] >= R[0][1] * .5).slice(0, 2); if (!top.length) return "They changed their items";
    if (N.man) return `${nameList(top.map(x => x[0].f.n))} ${top.length > 1 ? "are" : "is"} ${t === "off" ? "ahead" : `building ${word}`}`;
    const a = top1(top[0][0], t), b = two && top[1] ? top1(top[1][0], t) : ""; return a === b ? `${top[0][0].f.n} and ${top[1][0].f.n} bought ${label(a)}` : `${top[0][0].f.n} bought ${label(a)}${b ? ` and ${top[1][0].f.n} ${label(b)}` : ""}`;
  }
  const ahead = (N, B) => { const n = top1(B, "off") || top1(B, "ar"); return N.man || !n ? `${B.f.n} is ahead` : `${B.f.n} is ahead with ${label(n)}`; };
  /* what an item that keeps you alive does, in plain words */
  const DOES = { "Mercurial Scimitar": "breaks you free", "Maw of Malmortius": "shields you from magic", "Wit's End": "adds magic resist to a damage item", "Guardian Angel": "brings you back once", "Immortal Shieldbow": "shields you when you're low", "Zhonya's Hourglass": "makes you untouchable for a moment", "Banshee's Veil": "blocks one ability", "Edge of Night": "blocks one ability", "Death's Dance": "spreads a burst out over time", "Locket of the Iron Solari": "shields your whole team", "Mikael's Blessing": "frees a teammate", "Serpent's Fang": "breaks shields", "Randuin's Omen": "takes 30% off every crit", "Frozen Heart": "slows their attacks" };

  /* ----- who can kill you: hold you still (an ultimate or a long stun), burst you with magic, or burst and dive you with attack damage -----
     A marksman or a mage gets one slot for staying alive, and it answers the one that is really the danger. How far ahead they are counts most */
  function killers(X, me, N){
    const L = N.L.map(B => { const f = B.f, w = N.fw[f.id] || 1, sup = has(f, "tank") || kindOf(f) === "enchanter" ? .4 : (game.pos[f.id] || f.r) === "Support" ? .6 : 1, jump = has(f, "burst") || has(f, "dive"), e = X.st[1].foes.find(x => x.f.id === f.id) || { mg: .5 };
      const lock = tag(f, "qss") >= 1 ? 1 : 0, long = tag(f, "antiCC") >= 1.2 ? 1 : 0;
      const hold = lock ? .58 + .3 * B.fed + .1 * (w - 1) : long ? .15 * w + .3 * B.fed : 0, hit = (jump ? (.16 * w + .5 * B.fed + (tag(f, "stasis") >= 1.2 ? .08 : 0) + Math.min(.18, B.leth / 200)) * sup : .3 * B.fed * sup) + .16 * Math.min(3, Math.max(0, (B.kb || 0) - 1)); /* whoever keeps killing you is the danger, whatever their class says */
      return { B, f, lock, long, hold, hit, mg: e.mg }; });
    const S = { hold: 0, ap: 0, ad: 0 }; for (const x of L) { S.hold += x.hold; S.ap += x.hit * x.mg; S.ad += x.hit * (1 - x.mg); }
    const top = t => [...L].sort((p, q) => t === "hold" ? q.hold - p.hold : q.hit * (t === "ap" ? q.mg : 1 - q.mg) - p.hit * (t === "ap" ? p.mg : 1 - p.mg))[0], t = Object.keys(S).sort((p, q) => S[q] - S[p])[0], o = Object.values(S).sort((p, q) => q - p);
    return { S, t, s: cl(o[0] + .2 * o[1]), top: top(t), L, topOf: top };
  }
  const killSay = (N, x, t) => x.B.kb > 1 ? `${x.f.n} has killed you ${x.B.kb} times` : `${x.B.fed >= .3 ? `${ahead(N, x.B)} and` : x.f.n} can ${t === "hold" ? (x.lock ? "hold you still" : "stun you for a long time") : t === "ap" ? "burst you with magic" : has(x.f, "dive") ? "jump on you" : "kill you in one combo"}`;
  /* "Malzahar can hold you still: this breaks you free" */
  const safeSay = (N, x, t, n) => { const d = DOES[n] || "keeps you alive"; return fit(`${killSay(N, x, t)}: this ${d}`, `${x.f.n} is ahead and dangerous: this ${d}`); };
  /* what keeps each class alive against each kind of killer. Every one is checked against this patch's items by the gate before it's used */
  const SAFE = {
    M: { hold: { "Mercurial Scimitar": 1 }, ap: { "Maw of Malmortius": 1, "Wit's End": .95, "Mercurial Scimitar": .6 }, ad: { "Guardian Angel": .95, "Immortal Shieldbow": .95 } },
    G: { hold: { "Banshee's Veil": 1, "Zhonya's Hourglass": .5 }, ap: { "Banshee's Veil": 1, "Zhonya's Hourglass": .5 }, ad: { "Zhonya's Hourglass": 1 } },
    S: { hold: { "Edge of Night": 1, "Mercurial Scimitar": .8, "Banshee's Veil": 1 }, ap: { "Maw of Malmortius": 1, "Banshee's Veil": 1, "Edge of Night": .6 }, ad: { "Guardian Angel": 1, "Death's Dance": .9, "Zhonya's Hourglass": 1 } },
    E: { hold: { "Mikael's Blessing": 1 }, ap: { "Locket of the Iron Solari": 1 }, ad: { "Locket of the Iron Solari": 1 } } }; SAFE.A = SAFE.G;

  /* ----- 2. what their items call for ----- */
  const PEN = { "Lord Dominik's Regards": 1, "Serylda's Grudge": 1, "Mortal Reminder": .9, "Black Cleaver": .9, "Terminus": .7 }, MPEN = { "Void Staff": 1, "Cryptbloom": .85, "Bloodletter's Curse": .8 }, res = (o, t) => (o[t] || 0) >= 30;
  const isFront = me => { const k = CALC.kitOf(me).k; return k === "T" || k === "F" || (k === "B" || k === "A") && A.base[me.id][9] < 350; };
  function asks(X, X0, me, N, list, lock, was = new Set()){ /* was: the asks that were on a moment ago. They need a little less to stay on */
    const ease = t => was.has(t) ? .7 : 1;
    const k = CALC.kitOf(me).k, L = N.L, foes = X.foes, out = [], it = list.map(CALC.item), nAP = it.filter(o => o.ap).length, nAD = it.filter(o => o.ad || o.crit || o.leth || o.as).length, phys = me.dt === "AD" ? true : me.dt === "AP" ? false : nAD >= nAP, dealer = (phys ? nAD : nAP) >= 2 && k !== "E", front = isFront(me);
    const sum = f => L.reduce((t, B) => t + f(B), 0), rows = f => L.map(B => [B, f(B)]), inc = CALC.incoming(X.st[1].foes), inc0 = CALC.incoming(X0.st[1].foes), add = a => { if (a.s >= .2) out.push(a); };
    /* staying alive: one slot, for the enemy who can really kill you */
    if (!front && SAFE[k] && !(k === "E" && N.none)) { const K = /* an enchanter's plan already weighs who dives and who bursts */ killers(X, me, N), held = ["hold", "ap", "ad"].find(t => was.has("safe" + t)); if (held && held !== K.t && K.S[K.t] < K.S[held] * 1.25) { K.t = held; K.top = K.topOf(held); } /* two dangers about as big: the answer already in the plan stays, instead of changing places every time one of them buys something */ const T = SAFE[k][K.t], x = K.top; add({ t: "safe", kind: K.t, s: K.s, at: Math.max(lock, k === "M" ? (K.s >= (swift() ? .6 : .8) ? 2 : 3) : K.s >= .6 ? 1 : 2), lo: 1, say: (i, n) => safeSay(N, x, K.t, n), ans: n => T[n] || 0 }); }
    /* an enemy who is ahead and can hold a fighter down */
    if (front && k !== "T") { const x = killers(X, me, N).L.filter(y => y.lock && y.B.fed >= .3)[0]; if (x) add({ t: "safe", kind: "hold", s: .6 + .4 * x.B.fed, at: Math.max(lock, 2), lo: 1, say: (i, n) => safeSay(N, x, "hold", n), ans: n => n === "Mercurial Scimitar" ? 1 : 0 }); }
    if (N.none) return out;
    /* armor and magic resist against your damage. An assassin kills the soft ones, so their armor matters most */
    if (dealer) { const t = phys ? "ar" : "mr", wt = B => k === "S" ? (has(B.f, "tank") ? .5 : 1.15) : 1, v = B => Math.min(phys ? 160 : 130, B[t]) * wt(B), S = sum(v), norm = phys ? 60 + .045 * N.avg : 45 + .034 * N.avg, s = S / norm - .1, stack = Math.max(...L.map(B => B[t])) >= cl(18 + N.avg * .011, 28, phys ? 60 : 50) * ease("pen"), word = phys ? "armor" : "magic resist";
      if (stack && S >= (phys ? 60 : 45) * ease("pen")) add({ t: "pen", s: cl(s), at: Math.max(lock, s >= 1 ? 1 : 2), lo: 1, say: i => { const w = phys ? "armor" : "magic", a = two => who(N, rows(v), t, word, two); return fit(`${a(1)}, so ${w} pen ${when(i, lock)} to cut through it`, `${a(1)}, so ${w} pen ${when(i, lock)}`, `${a(0)}, so ${w} pen ${when(i, lock)} to cut through it`, `${a(0)}, so ${w} pen ${when(i, lock)}`); }, ans: n => (phys ? PEN : MPEN)[n] || 0 });
      /* and nobody buying it: pen can wait, damage first */
      if (!N.man && N.avg >= 3000 && S / norm < .35 && !L.some(B => has(B.f, "tank") && B.g > N.avg * .7)) out.push({ t: "nopen", neg: 1, s: .8, at: 2, lo: 0, say: () => `None of them has bought much ${word} yet, so more damage comes before this`, ans: n => n !== "Black Cleaver" && n !== "Terminus" && n !== "Bloodletter's Curse" ? (phys ? PEN : MPEN)[n] || 0 : 0 }); }
    /* big health bars: damage that takes a share of them */
    { const bar = cl(170 + N.avg * .14, 450, 900) * ease("hp"), big = L.some(B => B.hp >= bar) ? L.filter(B => B.hp >= bar * .65) : [], critM = k === "M" && it.filter(o => o.crit).length >= 2, norm = 350 + .2 * N.avg, S = big.reduce((t, B) => t + Math.min(1900, B.hp), 0);
      if (dealer && big.length) add({ t: "hp", s: cl((S - norm) / norm, 0, 1), at: Math.max(lock, critM ? 2 : 1), lo: 0, say: (i, n) => `${who(N, rows(B => big.includes(B) ? B.hp : 0), "hp", "a big health bar")}, and this hurts big health bars most`, ans: n => { const o = CALC.item(n); return critM ? n === "Lord Dominik's Regards" ? 1 : o.cur ? .4 : 0 : o.burn || o.cur ? 1 : n === "Lord Dominik's Regards" ? .6 : 0; } }); } /* a crit marksman answers health with Lord Dominik's, not by leaving crit */
    /* healing they've bought, on top of the champions who heal by themselves */
    { const v = B => Math.min(2.2, B.heal) * cl(N.fw[B.f.id] || 1, .8, 1.4), H = sum(v), C = foes.reduce((t, f) => t + (tag(f, "antiheal") || (has(f, "heal") ? .7 : 0)), 0), s = (.55 * H + .4 * C - .75) * (X.teamAH ? .8 : 1);
      if (H >= .4 && k !== "E") add({ t: "heal", s: cl(s), at: Math.max(lock, s >= .7 ? 1 : 2), lo: 1, say: (i, n) => { const a = who(N, rows(v), "heal", "healing"); return `${a}, so cutting that healing ${when(i, lock)}`; }, /* which part to start with is the shop's to say (liveShopWhy, swap.js) */
        ans: n => CALC.ANTIHEAL.includes(n) ? (n === "Thornmail" && k !== "T" ? .6 : 1) : 0 }); }
    /* for the ones who take the hits: resist for the damage really coming at you, by who is ahead and how the balance moved from what the teams alone suggest */
    const RA = ranked(me).all, pure = n => { const o = CALC.item(n); return !o.ad && !o.ap && !o.as; }, soft = k === "F" && ![...RA].some(n => pure(n) && (CALC.item(n).ar || CALC.item(n).mr)) ? .65 : 1;
    if (front) for (const [t, i, sh, sh0] of [["ar", 0, inc.P, inc0.P], ["mr", 1, inc.M, inc0.M]]) {
      const mg = B => { const e = X.st[1].foes.find(x => x.f.id === B.f.id) || { mg: .5 }; return i ? e.mg : 1 - e.mg; }, v = B => B.off * mg(B) * (.6 + B.fed), F = L.filter(B => B.fed > 0 && mg(B) > .55).sort((p, q) => q.fed - p.fed)[0], fed = F ? F.fed : 0; let s = cl((sh - .5) / .3, 0, 1) * .5 + cl((sh - sh0) / .12, 0, 1) * .4 + .55 * fed; if (N.avg < 900 && !fed) s *= .5;
      add({ t: t + "Def", s: cl(s), at: Math.max(lock, 1), lo: 1, want: sh >= .6 ? 2 : 1, say: (j, n) => { const r = i ? "magic resist" : "armor", d = DOES[n]; return F ? fit(d && `${ahead(N, F)}: this ${d}`, `${ahead(N, F)}, so ${r} ${when(j, lock)}`) : `${Math.round(sh * 100)}% of the damage on you is ${i ? "magic" : "physical"}, so ${r} ${when(j, lock)}`; },
        ans: n => { const o = CALC.item(n), x = ITEMX[n] || {}; return n === "Maw of Malmortius" && i ? 1 : n === "Locket of the Iron Solari" ? .7 : res(o, t) ? (res(o, i ? "ar" : "mr") ? .6 : 1) * (pure(n) ? soft : 1) : (x[i ? "mr" : "armor"] || 0) >= .9 ? .9 : 0; } });
      /* resist against damage that never came */
      if (!N.man && N.avg >= 2500 && sh < .24) out.push({ t: "no" + t, neg: 1, s: .9, at: 9, lo: 0, say: () => `Only ${Math.round(sh * 100)}% of the damage on you is ${i ? "magic" : "physical"}, so this beats more ${i ? "magic resist" : "armor"}`, ans: n => { const o = CALC.item(n); return res(o, t) && !res(o, i ? "ar" : "mr") && !o.ad && !o.ap ? 1 : 0; } }); }
    /* crit and attack speed, for those who can blunt them */
    if (front && inc.P >= .4 && soft === 1) { const c = B => Math.min(100, B.crit) * (N.fw[B.f.id] || 1), a = B => B.as * (N.fw[B.f.id] || 1);
      add({ t: "crit", s: cl((sum(c) - 25) / 60, 0, 1) * (k === "T" ? 1 : .75), at: Math.max(lock, 1), lo: 1, say: (i, n) => `${who(N, rows(c), "crit", "crit")}: this ${DOES[n]}`, ans: n => n === "Randuin's Omen" ? 1 : 0 });
      add({ t: "as", s: cl((sum(a) - 50) / 110, 0, .9) * (k === "T" ? 1 : .4), at: Math.max(lock, 1), lo: 1, say: (i, n) => `${who(N, rows(a), "as", "attack speed")}: this ${DOES[n]}`, ans: n => n === "Frozen Heart" ? 1 : 0 }); }
    /* shields: only a lethality build has the item for them */
    if (it.filter(o => o.leth >= 10).length >= 2) { const v = B => B.sh, S = sum(v), C = foes.filter(f => has(f, "shield")).length; if (S >= .8) add({ t: "sh", s: cl((S + .35 * C - .8) / 1.6), at: Math.max(lock, 2), lo: 1, say: (i, n) => `${who(N, rows(v), "sh", "shields")}: this ${DOES[n]}`, ans: n => n === "Serpent's Fang" ? 1 : 0 }); }
    /* they've bought anti-heal: an item that mostly heals you loses part of its worth */
    { const l = L.filter(B => B.ah); if (l.length >= 2 && !N.man && k !== "E") out.push({ t: "noheal", neg: 1, s: .3 * l.length, at: 9, lo: 0, say: () => `${nameList(l.slice(0, 2).map(B => B.f.n))} cut your healing, so this beats an item that heals you`, ans: n => ["Bloodthirster", "Spirit Visage", "Ravenous Hydra", "Riftmaker"].includes(n) ? 1 : 0 }); }
    return out;
  }

  /* ----- 3. the answer ----- */
  const W = .17, MARGIN = .02, pos = (j, at) => j <= at ? 1 : j === at + 1 ? .6 : j === at + 2 ? .35 : .2;
  /* how well a list meets one ask */
  function meets(a, l, lock){
    if (a.neg) { let v = 0; l.forEach((n, j) => { if (j >= lock && j <= a.at) v -= a.ans(n) * (a.t === "nopen" ? (3 - j) / 3 : 1); }); return v * a.s * .5; }
    const v = l.map((n, j) => a.ans(n) * pos(j, a.at)).filter(x => x > 0).sort((p, q) => q - p); return a.s * ((v[0] || 0) + (a.want > 1 ? (v[1] || 0) * .5 : 0));
  }
  /* the item gate and the build rules on a changed list: nothing you don't own already may break them */
  const KEEPS = Object.keys({ ...SAFE.M.hold, ...SAFE.M.ap, ...SAFE.M.ad }), keepN = l => l.filter(n => KEEPS.includes(n)).length;
  function okSet(me, l, before, own, R){
    if (CALC.kitOf(me).k === "M" && keepN(l) > Math.max(1, keepN(before))) return false; /* one item to stay alive, the rest is damage: a new answer replaces the old one */
    if (new Set(l).size !== l.length || GATE.setFits(me, l, before) || !R.defOK(l) && R.defOK(before)) return false;
    return !l.some((n, i) => !own.includes(n) && !before.includes(n) && GATE.why(me, l.filter((_, j) => j !== i), n));
  }
  /* what ranked players agree on for this champion: the items in their cores, everything they build, and the ones the champion is built around */
  const SIG = ["Guinsoo's Rageblade", "Infinity Edge", "Manamune", "Rod of Ages", "Rabadon's Deathcap", "Trinity Force", "Heartsteel"];
  function ranked(me){ const l = buildsOf(byId[me.id] || me).filter(b => b.n); return { core: new Set(l.flatMap(b => b.core)), all: new Set(l.flatMap(b => [...b.core, ...(b.lt || [])])), sig: SIG.filter(n => l.length && l.every(b => b.core.includes(n))) }; }
  /* boots: Mercury's Treads or Plated Steelcaps by the damage and crowd control really coming at you. A marksman or a mage gives up offensive boots only when the danger is real */
  function boots(X, X0, me, N, b, opt){
    const k = CALC.kitOf(me).k, S = X.st[1].foes, inc = CALC.incoming(S), i0 = CALC.incoming(X0.st[1].foes), MT = "Mercury's Treads", PS = "Plated Steelcaps", tough = isFront(me); if (k === "E" || !b || !A.itemMeta[MT] || !A.itemMeta[PS]) return null;
    const mgOf = B => (S.find(e => e.f.id === B.f.id) || { mg: .5 }).mg, cc = X.foes.reduce((t, f) => t + (tag(f, "qss") >= 1 ? 1.3 : tag(f, "antiCC") >= 1.2 ? 1 : has(f, "cc") ? .5 : 0) * (N.fw[f.id] || 1), 0), jump = B => has(B.f, "dive") || has(B.f, "burst"), F = N.L.filter(B => B.fed >= .35).sort((p, q) => q.fed - p.fed)[0]; let to = null;
    if (tough) { const made = !!opt.core && !opt.keepBoots; if (!made && (N.none || N.avg < 500)) return null; /* Best picked its boots for the two teams already, so only a shift counts there; a ready-made path hasn't */ const mer = i => i.M + .07 * Math.min(4, cc), ste = i => i.P * (.6 + .6 * i.aaP), d = mer(inc) - ste(inc), d0 = mer(i0) - ste(i0), def = b === MT || b === PS;
      if (b !== MT && d >= (made ? .3 : def ? .15 : .35) && (made || d - d0 >= .06)) to = MT; if (b !== PS && d <= (made ? -.3 : def ? -.1 : -.3) && (made && def || !made && d - d0 <= -.05)) to = PS; if (opt.keepBoots && !F) to = null; }
    else { const m = F ? mgOf(F) : .5; if (cc >= (N.none ? 4 : 3.4) && inc.M >= .42 || F && m >= .7 && jump(F) && cc >= 1.8 && inc.M >= .45) to = MT; else if (inc.P >= .7 && (F && m <= .3 && F.fed >= .5 && (jump(F) || k === "M" && has(F.f, "aa")) || !N.none && N.avg >= 1500 && N.L.filter(B => jump(B) && mgOf(B) <= .3 && (N.fw[B.f.id] || 1) >= 1).length >= 2)) to = PS; else if (opt.was && opt.was.has(PS) && inc.P >= .65 && N.L.some(B => jump(B) && mgOf(B) <= .3)) to = PS; else if (opt.was && opt.was.has(MT) && inc.M >= .4 && cc >= 1.8) to = MT; /* boots already advised stay until the danger has clearly faded */ }
    if (!to || to === b) return null;
    const mg = to === MT, f = F && (mgOf(F) >= .5) === mg ? F : null, ccs = X.foes.filter(x => tag(x, "qss") >= 1 || tag(x, "antiCC") >= 1.2 || has(x, "cc")).sort((p, q) => (tag(q, "qss") + tag(q, "antiCC")) - (tag(p, "qss") + tag(p, "antiCC"))).slice(0, 3).map(x => x.n);
    const head = f ? ahead(N, f) : mg && cc >= 3 ? `${nameList(ccs.slice(0, 2))} can stun you` : N.man ? "What you marked shifts their damage" : `${Math.round((mg ? inc.M : inc.P) * 100)}% of the damage on you is ${mg ? "magic" : "physical"}`;
    return { n: to, why: `${head}: ${mg ? "these shorten stuns and cut magic damage" : "these cut the damage of every attack"}.` };
  }
  const shown = new Map(); /* the list last worked out for each plan */
  const live = new Map(); /* which asks are on, per plan: they come on at .35 and stay until they drop under .25 */
  function plan(X, X0, me, v, N, opt){
    row = !!v.b; const own = opt.own, start = [...v.core, ...v.lt], lock = opt.lock, room = start.length, k = CALC.kitOf(me).k, E = k === "E", b0 = v.b || "";
    const mem = live.get(opt.key) || new Set(), on = asks(X, X0, me, N, start, lock, mem).filter(a => a.s >= (mem.has(a.t) ? .25 : .35)); if (live.size > 60) live.clear(); const kept = new Set(on.flatMap(a => a.kind ? [a.t, a.t + a.kind] : [a.t])); live.set(opt.key, kept);
    const out = { list: start, b: b0, why: {}, ch: [], asks: on };
    if (b0 && !opt.boots) { const B = boots(X, X0, me, N, b0, { ...opt, was: mem }); if (B) { kept.add(B.n); out.b = B.n; out.why[B.n] = B.why; out.ch.push({ k: "in", n: B.n, out: b0, why: B.why, boots: 1 }); } } /* boots first: the cheapest answer, unless you already own a pair */
    if (lock >= room) return out; if (!on.length) { shown.set(opt.key, start); return out; }
    X = { ...X, rush: on.some(a => a.t === "safe" && a.at <= Math.max(2, lock)) }; /* the danger is ahead: staying alive may come before the third damage item */
    const sw = swift(), penA = on.find(a => a.t === "pen"), R = CALC.rules(X), RK = ranked(me), st = i => i < 1 ? 0 : i < 3 ? 1 : 2, sc = (l, i, s) => CALC.score(X, [...l.slice(0, i), out.b].filter(Boolean), s);
    /* power from here on: with your next item, the one after, and the finished build */
    const J = l => { if (E) return l.reduce((t, n, j) => t + (CALC.AURA[n] ? CALC.AURA[n](X) : 0) * (1 - .04 * j), 0) * .35; let p = 0; for (let j = lock; j < Math.min(3, l.length); j++) p += CALC.posAdj(X, l[j], j) + (j > 0 && penA && penA.ans(l[j]) ? .09 * Math.min(1, penA.s) : 0); /* the maths holds pen back in the first three; not against armor they really own */
      return (sw ? .4 : .3) * sc(l, lock + 1, st(lock)) + (sw ? .32 : .25) * sc(l, Math.min(lock + 2, room), st(lock + 1)) + (sw ? .28 : .45) * sc(l, room, 2) + .5 * p - .6 * R.rulePen(l) + l.reduce((t, n) => t + (RK.core.has(n) ? .03 : RK.all.has(n) ? .015 : 0), 0); };
    const U = l => J(l) + W * on.reduce((t, a) => t + meets(a, l, lock), 0), need = on.filter(a => !a.neg), neg = on.filter(a => a.neg), swaps = neg.some(a => a.t !== "nopen");
    const fixed = new Set([...own, ...(opt.keep || []), ...RK.sig]); if (!lock) fixed.add(start[0]); /* the first item is the champion's: it stays */
    const from = Math.max(lock, 1), pool = CALC.pool(me, null, false, X).concat(k === "M" && start.some(n => ["Guinsoo's Rageblade", "Kraken Slayer", "Blade of The Ruined King", "Terminus"].includes(n)) ? ["Wit's End"] : []), onhit = v.btype === "onhit" && opt.core, cand = [...new Set(pool)].filter(n => !(onhit && CALC.item(n).crit && n !== "Mortal Reminder") && !start.includes(n) && A.itemMeta[n] && (swaps || need.some(a => a.ans(n) >= .5)) && !(n === "Wit's End" && k === "M" && start.filter(x => CALC.item(x).crit).length >= 2));
    let cur = start, cu = U(cur); const put = (l, n, j) => { const o = [...l]; o.splice(j, 0, n); return o; };
    for (let step = 0; step < 3; step++) {
      let best = null, bu = cu + MARGIN;
      const tryIt = (l0, c) => { const l = CALC.tidyOrder(X, l0, lock), gains = on.map(x => [x, W * (meets(x, l, lock) - meets(x, cur, lock))]).sort((p, q) => q[1] - p[1])[0]; if (gains[1] < .012) return; /* it has to be for something they have, not a shuffle */
        const u = U(l); if (u <= bu || !okSet(me, l, cur, own, R)) return; bu = u; best = { l, a: gains[0], ...c }; };
      for (let i = from; i < room; i++) { const n = cur[i], rest = cur.filter((_, j) => j !== i); if (own.includes(n)) continue;
        if (need.some(a => a.ans(n) >= .5)) for (let j = from; j < i; j++) tryIt(put(rest, n, j), { n }); /* sooner */
        if (neg.some(a => a.ans(n) > 0)) for (let j = i + 1; j < room; j++) tryIt(put(rest, n, j), { n }); /* later */
        if (fixed.has(n)) continue;
        for (const m of cand) { if (cur.includes(m) || !CALC.legal(rest, m) || GATE.unique(rest, m)) continue; const good = need.filter(a => a.ans(m) >= .5);
          if (opt.core && opt.core.includes(n) && !good.some(a => a.s >= .75 || CALC.item(n).apen && CALC.item(m).apen)) continue; /* a ranked path's own core gives way only to something serious */
          for (const at of new Set([i, ...good.map(a => Math.min(Math.max(from, a.at), room - 1))])) tryIt(put(rest, m, at), { n: m, out: n }); } }
      if (!best) { break; } cur = best.l; cu = bu;
    }
    /* the plan you're already following stays unless the new one is clearly better: no flipping back and forth as their items tick in. Taking an answer back out needs
       more than putting one in, because an enemy who was ahead a minute ago is still a danger */
    const met = l => on.reduce((t, a) => t + meets(a, l, lock), 0);
    { const l0 = shown.get(opt.key), l = l0 && [...start.slice(0, lock), ...l0.filter(n => !start.slice(0, lock).includes(n))].slice(0, room); if (l && l.length === room && l.join() !== cur.join() && l.every(n => start.includes(n) || cand.includes(n)) && okSet(me, l, start, own, R) && U(l) > cu - (met(cur) > met(l) + .05 ? .02 : .07)) cur = l; }
    /* an item you're halfway through stays in the plan: its parts are in your bag, and nothing else here can use them */
    { const l0 = shown.get(opt.key), paid = opt.paid || (() => 0), half = l0 && l0.find(n => !cur.includes(n) && !own.includes(n) && (paid(n) >= 1000 || paid(n) >= .4 * gold(n)) && !cur.some(m => !own.includes(m) && paid(m) >= paid(n) - 400)); if (half) { const l = [...start.slice(0, lock), ...l0.filter(n => !start.slice(0, lock).includes(n))].slice(0, room); if (l.length === room && l.includes(half) && okSet(me, l, l, own, R)) cur = l; } }
    if (shown.size > 60) shown.clear(); shown.set(opt.key, cur); out.list = cur;
    /* what changed, start to finish, each with its sentence, written for the place the item ended up in */
    const gone = start.filter(n => !cur.includes(n)), say = (a, n) => a.say(cur.indexOf(n), n) + ".", pick = (l, n) => l.filter(a => a.ans(n) >= .5).sort((p, q) => q.s * q.ans(n) - p.s * p.ans(n))[0];
    cur.forEach((n, i) => { if (i < lock) return; const was = start.indexOf(n), a = pick(need, n); if (was === i && !a) return;
      const up = was < 0 || i < was, x = up ? a || (was < 0 ? neg.find(y => y.t !== "nopen") : null) : was < i ? pick(neg, n) || a : a; if (!x) return;
      if (!x.neg && i > x.at + 1 && was === i) return; stay = was === i; out.why[n] = say(x, n); stay = false; if (was !== i && (up || x.neg)) out.ch.push({ k: was < 0 ? "in" : up ? "up" : "down", n, out: was < 0 ? gone.shift() || null : null, from: was, to: i, why: out.why[n], t: x.t }); });
    return out;
  }
  /* what your own champion can do when someone jumps on them. Only real dashes, knockbacks and holds, by hand for bot laners; anyone else gets the line that is always true */
  const JUMP = { Jinx: ["E", "drop {} at your feet"], Caitlyn: ["E", "save {} to jump back"], Ashe: ["W", "slow them with {} and step back"], MissFortune: ["E", "slow them with {} and step back"], Jhin: ["E", "leave {} at your feet"], Draven: ["E", "save {} to knock them aside"], Ezreal: ["E", "save {} to get away"], Vayne: ["E", "save {} to push them away"], Tristana: ["W", "save {} to get away"], Lucian: ["E", "save {} to get away"],
    Kaisa: ["E", "save {} to run"], Sivir: ["E", "save {} to block it"], KogMaw: ["E", "slow them with {} and step back"], Varus: ["E", "slow them with {} and step back"], Zeri: ["E", "save {} to get away"], Senna: ["W", "save {} to hold them in place"], Ziggs: ["W", "save {} to knock them away"], Xayah: ["R", "save {}: nothing can hit you in it"], Smolder: ["E", "save {} to fly away"] };
  const jumpSay = c => { const j = JUMP[c.id]; return j ? j[1].replace("{}", nameOf(c, j[0])) : (game.pos[c.id] || c.r) === "Support" || isFront(c) ? "stay close to your team" : myPos(c) === "Bot" ? "stand behind your support and save Flash" : "stay close to your team and save Flash"; };
  /* the biggest danger to you right now and what the build does about it, in one line */
  function threatLine(me, foes, v){
    const c = inSeat(me), N = now(foes) || blank(foes), X = nowCtx(me, foes); row = !!v.b; if (!X || !foes.length || !A.base[c.id]) return null;
    const K = killers(X, c, N), k = CALC.kitOf(c).k, sc = x => Math.max(x.hold * (k === "T" ? .4 : 1), x.hit), x = [...K.L].sort((p, q) => sc(q) - sc(p))[0]; if (!x || sc(x) < .1) return null;
    const t = x.hold >= x.hit ? "hold" : x.mg >= .5 ? "ap" : "ad", l = [...v.core, ...v.lt], own = mineNow(me) || [], ans = n => { const o = CALC.item(n); return isFront(c) ? t === "hold" ? (n === "Mercurial Scimitar" || o.ten ? 1 : 0) : res(o, t === "ap" ? "mr" : "ar") ? 1 : 0 : (((SAFE[k] || {})[t] || {})[n] || 0) + (t === "hold" && o.ten ? .3 : 0); };
    const it = l.filter(n => ans(n) >= .5).sort((p, q) => ans(q) - ans(p) || l.indexOf(p) - l.indexOf(q))[0], bt = v.b && (t !== "ad" ? v.b === "Mercury's Treads" : v.b === "Plated Steelcaps") ? v.b : null;
    const does = it ? own.includes(it) ? `your ${label(it)} answers it` : `${label(it)} ${nth(l.indexOf(it))}` : bt ? `${bt}${t === "hold" ? " shorten it" : ""}` : t === "hold" ? "stay behind your team in fights" : has(x.f, "dive") ? jumpSay(c) : "don't walk up alone";
    return { f: x.f, t, it, text: `${killSay(N, x, t)}: ${does}.` };
  }
  /* which items are new in this plan since the enemies' last purchase that mattered: at most two. It stays "new" until the plan changes again or you buy it */
  const fresh0 = new Map();
  function fresh(me, foes){
    const N = now(foes), key = me.id + "|" + foes.map(f => f.id).join() + "|" + me.bid, l = [...me.core, ...me.lt, me.b].filter(Boolean), own = mineNow(me) || []; let G = fresh0.get(key); if (!G) { if (fresh0.size > 40) fresh0.clear(); fresh0.set(key, G = { k: null, l, on: [] }); }
    const k = N && !N.man ? N.k : null; if (k !== G.k) { const ch = l.filter((n, i) => (me.because || {})[n] && !own.includes(n) && (me.react || []).some(c => c.n === n) && (!G.l.includes(n) || i < G.l.indexOf(n))); if (k && ch.length) G.on = ch.slice(0, 2); G.k = k; } G.l = l;
    return G.on.filter(n => l.includes(n) && !own.includes(n));
  }
  /* one short sentence for every item in a path: the enemy it answers, or what it does for your champion. The page shows one of these at a time */
  function say(me, foes, n, i, boots, fr){
    const w = (me.because || {})[n]; if (w) return fr && fr.includes(n) ? fit(`New: ${w}`, w) : w;
    const c = inSeat(byId[me.id]), o = CALC.item(n), k = CALC.kitOf(c).k, what = (ITEM_WHY[n] || "").replace(/\.$/, ""), low = what && what[0].toLowerCase() + what.slice(1), has1 = t => foes.filter(f => has(f, t)).map(f => f.n), two = l => nameList(l.slice(0, 2)), v = l => l.length > 1 ? "" : "s", l = [...me.core, ...me.lt];
    if (boots) return n === "Berserker's Greaves" ? `${me.n} attacks a lot, so attack speed is worth the most.` : n === "Sorcerer's Shoes" ? "These cut through magic resist, so every spell hits harder." : BOOT_WHY[n] || "Boots help you dodge and keep your distance."; if (!foes.length || !KIT || !A.base[c.id]) return what + ".";
    const N = now(foes) || blank(foes), X = nowCtx(me, foes), m = (me.moved || []).find(x => x.n === n), heal = has1("heal"), tanks = has1("tank");
    if (CALC.ANTIHEAL.includes(n) && heal.length) return `${two(heal)} heal${v(heal)} a lot, and this cuts their healing.`;
    if ((PEN[n] || MPEN[n]) && tanks.length && k !== "E") return fit(`${two(tanks)} will buy ${o.ap ? "magic resist" : "armor"}, and ${n === "Terminus" ? "every hit of this" : "this"} cuts through it.`, `Cuts through the ${o.ap ? "magic resist" : "armor"} their front line buys.`);
    if ((o.cur || o.burn) && tanks.length) return `${two(tanks)} ${tanks.length > 1 ? "have" : "has"} a lot of health, and this takes a share of it.`;
    if (n === "Serpent's Fang") { const s = has1("shield"); if (s.length) return `${two(s)} shield${v(s)} a lot, and this breaks shields.`; }
    { const K = killers(X, c, N), T = ((SAFE[isFront(c) ? "S" : k] || {})[K.t] || {})[n]; if (T >= .7 && K.s >= .3) return safeSay(N, K.top, K.t, n) + "."; }
    if (isFront(c) && !o.ad && !o.ap) for (const [t, d, word] of [["mr", "AP", "magic"], ["ar", "AD", "physical"]]) if (res(o, t) && !res(o, t === "mr" ? "ar" : "mr")) { const f = foes.filter(x => x.dt === d).sort((p, q) => (N.fw[q.id] || 1) - (N.fw[p.id] || 1)).map(x => x.n); if (f.length) return fit(DOES[n] && `${two(f)} deal${v(f)} ${word} damage, and this ${DOES[n]}.`, `${two(f)} deal${v(f)} ${word} damage, and this blocks a big part of it.`); }
    if (m && m.t === "poke") return `${two((me.threat && me.threat.src.poke || foes).map(f => f.n))} hit from range, and this heals it back.`;
    if (i === 0 && buildsOf(byId[me.id]).some(b => b.n && b.core[0] === n)) return fit(`Ranked ${me.n} players start with it: ${low}.`, what + ".");
    if (!CALC.FXI[n] || !what) return (what || "The strongest use of this slot against their team") + ".";
    const w2 = CALC.worth(X, l, me.b, n); const hits = w2.dmg >= 4 && w2.dmg >= w2.live && !DOES[n]; /* an item that is there to keep you alive isn't sold by its damage */ return fit(hits && `Adds ${w2.dmg}% damage for ${me.n}: ${low}.`, hits && `Adds ${w2.dmg}% damage: ${low}.`, w2.live >= 4 && /heal|shield|health|armor|resist|block|break|slow|untouch|burst/.test(low) && !o.burn && !o.cur && `You live ${w2.live}% longer: ${low}.`, what + ".");
  }
  /* the items these reasons put into a plan in this match: once you buy one, it's part of that plan */
  const said = new Map(), told = (me, foes, bid) => { const k = me + "|" + foes.map(f => f.id).join() + "|" + bid; if (!said.has(k)) { if (said.size > 60) said.clear(); said.set(k, new Set()); } return said.get(k); };
  /* a look at another version of the game (the normal build) that leaves everything remembered about this one as it was */
  const aside = f => { const M = [live, shown, said, fresh0], was = M.map(m => new Map([...m].map(([k, v]) => [k, v instanceof Set ? new Set(v) : v]))); try { for (const m of M) m.clear(); return f(); } finally { M.forEach((m, i) => { m.clear(); for (const [k, v] of was[i]) m.set(k, v); }); } };
  return { aside, ranked, told, say, fresh, MARKS, marksOf, look, now, blank, asks, killers, plan, threatLine, live, memo, W, reset: () => { live.clear(); memo.clear(); said.clear(); shown.clear(); fresh0.clear(); REPLAN.reset(); } };
})();
/* ----- the rest of the build, searched again -----
   The first plan is made from the ten champions alone. During a match the search runs again on the game as it is: what every enemy owns, who is ahead, how you are doing and what is in
   your bag. The items you own and one you're well into stay; everything after them is open. The new list has to beat the one you're following by a clear margin, so it changes when the
   game does and not every time someone buys a Long Sword */
const REPLAN = (() => {
  const last = new Map(), MARGIN = .025;
  function run(X, c, v, N, own, paid, key){
    if (!N || N.man || N.avg < 900 || CALC.kitOf(c).k === "E") return v; const best = v.bid === "best", start = [...v.core, ...v.lt], have = own.filter(n => !BOOTSN.test(n) && start.includes(n)), room = start.length; if (have.length >= room) return v;
    const J = l => CALC.staged(X, l, v.b) - CALC.rules(X).rulePen(l), was = last.get(key), old = was && [...have, ...was.filter(n => !have.includes(n))].slice(0, room), good = old && old.length === room && old.every((n, i) => GATE.available(n) && !GATE.unique(old.filter((_, j) => j !== i), n)); let cur = good ? old : start;
    const half = cur.find(n => !have.includes(n) && (paid(n) >= 1000 || paid(n) >= .4 * gold(n))), keep = [...new Set([...have, ...(half ? [half] : []), ...(best ? have.length || half ? [] : [cur[0]] : v.core.slice(0, 3))])].slice(0, room); /* a ready-made path keeps the three items that make it that path */
    if (keep.length < room) { let R = CALC.solve(X, { keep, boots: v.b || undefined, room }); if (R) R = gateR(c, X, R, own); const l = R && [...have, ...(half ? [half] : []), ...R.order.filter(n => !have.includes(n) && n !== half)]; if (l && l.length === room && J(l) > J(cur) + MARGIN) cur = l; }
    if (last.size > 40) last.clear(); last.set(key, cur); if (cur.join() === start.join()) return v;
    /* each item that came in says what it is better at than the one that went, in this game */
    const gone = start.filter(n => !cur.includes(n)), re = {}; for (const n of cur) { if (start.includes(n)) continue; const o = gone.shift(), rest = cur.filter(x => x !== n), r = l => CALC.rate(X, [...l, v.b].filter(Boolean)), a = r(cur), b = r([...rest, o]), d = pctMore(a.kill, b.kill), s = pctMore(a.live, b.live);
      re[n] = { out: o, why: d >= 2 && d >= s ? `Against what they have now, ${d}% more damage than ${o}.` : s >= 2 ? `Against what they have now, you live ${s}% longer than with ${o}.` : `Fits this game better now than ${o}.` }; }
    return { ...v, core: cur.slice(0, 3), lt: cur.slice(3), fixed: cur.slice(1), re };
  }
  return { run, reset: () => last.clear() };
})();
/* ----- the last check, on every pick -----
   Whatever a plan says, an item the shop won't sell you isn't in it: one that is out of the game, or one that can't be owned with something you already have (also when what you have
   isn't part of the plan). The strongest item you can still buy takes its place */
function canBuy(me, foes, v){
  if (!v || !A || !A.itemMeta || !KIT || !A.base || !A.base[v.id]) return v; const live = me.id === game.me, bag = live && liveInv && liveInv.c === me.id ? liveInv.names : [], own = live ? mineNow(me) || [] : [], song = bag.includes("Bloodsong") ? ["Bloodsong"] : [];
  const l = [...(v.core || []), ...(v.lt || [])], bad = n => !own.includes(n) && (!GATE.available(n) || !!GATE.unique([...own, ...song].filter(x => !BOOTSN.test(x)), n)), sit = (v.sit || []).filter(([, n]) => !bad(n)), or = (v.or || []).filter(n => !bad(n)); let out = v;
  if (l.some(bad)) { const c = inSeat(me), X = foes.length ? nowCtx(me, foes) : gameCtx(c, foes), E = CALC.kitOf(c).k === "E", o = [...l];
    const P = v.strict ? LETHAL.listFor(c, v.pure).concat(CALC.pool(c, null, false, X)) : CALC.pool(c, null, false, X);
    for (let i = 0; i < o.length; i++) { if (!bad(o[i])) continue; const rest = [...new Set([...own, ...song, ...o.filter((n, j) => j !== i && !bad(n))])], sc = n => E ? (CALC.AURA[n] ? CALC.AURA[n](X) : 0) : CALC.score(X, [...rest.filter(x => A.itemMeta[x] && x !== "Bloodsong"), n], 2), can = P.filter(n => GATE.available(n) && !GATE.unique(rest, n)), n = can.filter(x => !GATE.setFits(c, [...rest, x], rest)).concat(can).slice(0, 60).sort((p, q) => sc(q) - sc(p))[0]; if (n) o[i] = n; else o.splice(i--, 1); }
    out = { ...v, core: o.slice(0, 3), lt: o.slice(3), ...(v.fixed ? { fixed: o.slice(1) } : {}) }; }
  /* the support item is yours to choose, so it makes way for a Spellblade item in the build, not the other way round */
  const q = out.q === "Bloodsong" && !song.length && GATE.unique([...out.core, ...out.lt], "Bloodsong") ? "Solstice Sleigh" : out.q;
  return out === v && q === v.q && sit.length === (v.sit || []).length && or.length === (v.or || []).length ? v : { ...out, q, sit: sit.filter(([, n]) => !out.core.includes(n) && !out.lt.includes(n)), or };
}
/* a plan after what the enemies have bought. react: the changes ({ n, out, why }), because: item -> its reason */
function reactView(me, foes, v){
  if (!v || !foes.length || !v.fixed || v.pure || v.std || !KIT || !A || !A.base || foes.some(f => !A.base[f.id])) return v; const src = buildsOf(byId[me.id] || me).find(x => x.id === v.bid); if (src && src.fun) return v;
  const N = REACT.now(foes), c = inSeat(me), k = bestKey(c, foes) + "|" + v.bid + "|re|" + v.core.join() + v.lt.join() + v.b + "|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
  let out = v;
  try { needKit([c, ...foes]); const X0 = (bestFor(me, foes) || {}).X || gameCtx(c, foes), X = N ? nowCtx(me, foes) : X0, own = mineNow(me) || [], paid = n => liveInv && liveInv.c === me.id ? bkParts(n, liveInv.names.filter(x => !finished(x))).reduce((t, p) => t + p.paid, 0) : 0, v0 = v; if (v.bid !== "mine") v = REPLAN.run(X, c, v, N, own, paid, me.id + "|" + foes.map(f => f.id).join() + "|" + v.bid); out = v;
    const o = [...v.core, ...v.lt], lk = o.findIndex(n => !own.includes(n)), best = v.bid === "best";
    const P = REACT.plan(X, X0, c, v, N || REACT.blank(foes), { key: me.id + "|" + foes.map(f => f.id).join() + "|" + v.bid, own, paid, lock: lk < 0 ? o.length : lk, boots: own.some(n => BOOTSN.test(n)), keep: v.mine ? o.slice(0, v.mine) : [], core: best ? null : v.core.slice(0, 3), keepBoots: v.bid === "mine" });
    const l = P.list; for (const [n, x] of Object.entries(v.re || {})) if (l.includes(n) && !P.why[n]) { P.why[n] = x.why; P.ch.push({ k: "in", n, out: x.out, from: -1, to: l.indexOf(n), why: x.why, t: "plan" }); } /* a change of order alone needs no sentence of its own */
    for (const x of P.ch) if (x.k === "in" && x.t !== "boots") REACT.told(me.id, foes, v.bid).add(x.n); out = { ...v, core: l.slice(0, 3), lt: l.slice(3), fixed: l.slice(1), b: P.b, moved: (v.moved || []).filter(m => l.includes(m.n) && l.indexOf(m.n) < m.from && !P.why[m.n]), react: P.ch, because: P.why, asks: P.asks.map(a => ({ t: a.t, s: a.s })), sit: (v.sit || []).filter(([, n]) => !l.includes(n)) }; } catch (e) { out = v; }
  return keepBest(k, out);
}
/* ----- without League's feed: tap an enemy, then what they're building ----- */
let foeOpen = null;
function foeMarksHTML(foes){
  if (foeFeed || !foes.length) return ""; const on = foes.find(f => f.id === foeOpen), M = REACT.MARKS;
  return `<section class="sec fbuy" aria-label="What the enemies are building"><span class="fbuy-h">What are they building? Tap an enemy and the build follows.</span><div class="fbuy-r">${foes.map(f => { const m = REACT.marksOf(f.id); return `<button type="button" data-fbuy="${esc(f.id)}" aria-expanded="${f === on}" aria-label="${esc(f.n)}${m.length ? `: ${esc(m.map(t => M[t][0]).join(", "))}` : ""}. Say what they're building">${champPic(f, 36)}${m.length ? `<small>${m.length === 1 ? esc(M[m[0]][0]) : `${m.length} things`}</small>` : ""}</button>`; }).join("")}</div>
    ${on ? `<div class="fbuy-c" role="group" aria-label="What ${esc(on.n)} is building">${Object.entries(M).map(([t, [w]]) => `<button type="button" class="chip" data-fmark="${t}" aria-pressed="${REACT.marksOf(on.id).includes(t)}">${w}</button>`).join("")}</div>` : ""}</section>`;
}
/* what an enemy has bought, as small pictures (in Who to watch) */
const foeItemsHTML = f => { const N = foeFeed ? REACT.now(foesNow()) : null, B = N && N.L.find(x => x.f.id === f.id); return B && B.names.length ? `<span class="ebx" role="img" aria-label="${esc(f.n)} has ${esc(nameList(B.names))}">${B.names.filter(n => gold(n) >= 300).sort((a, b) => gold(b) - gold(a)).slice(0, 7).map(n => `<span title="${esc(n)}">${itemIco(n, 20)}</span>`).join("")}</span>` : ""; };
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-fbuy],[data-fmark]"); if (!b) return; e.preventDefault();
  if (b.dataset.fbuy) foeOpen = foeOpen === b.dataset.fbuy ? null : b.dataset.fbuy;
  else if (foeOpen && (game.foes || []).includes(foeOpen)) { const m = REACT.marksOf(foeOpen), t = b.dataset.fmark, n = m.includes(t) ? m.filter(x => x !== t) : [...m, t]; if (!game.fb || typeof game.fb !== "object" || Array.isArray(game.fb)) game.fb = {}; if (n.length) game.fb[foeOpen] = n; else delete game.fb[foeOpen]; saveGame(); }
  keepScroll(); const q = document.querySelector(b.dataset.fbuy ? `[data-fbuy="${CSS.escape(b.dataset.fbuy)}"]` : `[data-fmark="${CSS.escape(b.dataset.fmark)}"]`); if (q) q.focus({ preventScroll: true });
});
/* a new game: nothing the enemies bought, you bought or you marked carries over */
function planReset(){ liveFoes = null; foeFeed = false; liveInv = null; REACT.reset(); FINAL.reset(); foeOpen = null; }
