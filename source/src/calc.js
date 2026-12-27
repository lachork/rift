/* ===== Rift's calculator =====
   Scores item sets for one champion against the five champions actually in the game. Nothing here looks at popularity or win rates.
   Base stats per level (A.base) and item stats (A.itemMeta) come from Riot's data files. What an item's effect is worth (FXI) and how a champion
   deals damage (KIT, kits.json) are Rift's own numbers, written from the ability and item descriptions, so every result is an estimate. */
let KIT = null, FIX = null;
const CALC = (() => {
  const SK = { "Attack Damage": "ad", "Ability Power": "ap", "Critical Strike Chance": "crit", "Critical Strike Damage": "cd", "Attack Speed": "as", "Health": "hp", "Armor": "ar", "Magic Resist": "mr", "Ability Haste": "ah", "Lethality": "leth", "Mana": "mana", "Life Steal": "ls", "Omnivamp": "ov", "Move Speed": "ms", "Tenacity": "ten", "Heal and Shield Power": "hsp" };
  /* oh on-hit magic, ohap on-hit % AP, ohp on-hit physical, cur % of current health on-hit, k3 every third hit, sb spellblade [% base AD, % AP, magic?], burn % max health a second,
     pr magic damage per rotation [flat, % AP], pa physical per rotation [flat, % AD], tr true per rotation, once [flat, % AP, % AD] once a fight, amp all damage, aba ability damage, aaa attack damage,
     sh shield or heal once, heal a second, ehp tougher overall, ep/em tougher against physical/magic, sa armor shred, sm magic resist shred, asx extra attack speed, uh ultimate haste, aoe hits more than one */
  const FXI = {
    "Blade of The Ruined King": { cur: 8 }, "Kraken Slayer": { k3: 210 }, "Guinsoo's Rageblade": { oh: 30, asx: 28, ohx: 1.3 }, "Terminus": { oh: 30, apen: 17, mpen: 17, ar: 13, mr: 13 }, "Wit's End": { oh: 45 }, "Nashor's Tooth": { oh: 15, ohap: 15 },
    "Statikk Shiv": { oh: 20, ohap: 4, aoe: .06 }, "Stormrazor": { oh: 16 }, "Rapid Firecannon": { oh: 7, rng: 1 }, "Runaan's Hurricane": { aoe: .1 }, "Yun Tal Wildarrows": { asx: 15, crit: 25 }, "Hexoptics C44": { aaa: .07 }, "Navori Flickerblade": { cdr: .18 }, "Fiendhunter Bolts": { uh: 30, asx: 12 },
    "Infinity Edge": {}, "The Collector": { amp: .035 }, "Lord Dominik's Regards": { giant: .15 }, "Bloodthirster": { sh: 250 }, "Immortal Shieldbow": { sh: 520 }, "Essence Reaver": { sb: [130, 0, 0] }, "Trinity Force": { sb: [200, 0, 0] }, "Iceborn Gauntlet": { sb: [110, 0, 0], ehp: .03 }, "Lich Bane": { sb: [75, 45, 1] }, "Dusk and Dawn": { sb: [90, 10, 1], heal: 14, sbhit: 1 },
    "Black Cleaver": { sa: 24 }, "Eclipse": { sh: 420 }, "Spear of Shojin": { ah: 22, aba: .09 }, "Sundered Sky": { sh: 420, pa: [60, 40] }, "Death's Dance": { ep: .16, em: .06, sh: 120 }, "Sterak's Gage": { adb: 45, shp: .6, ls0: 1 }, "Maw of Malmortius": { shm: 520 }, "Guardian Angel": { ehp: .2 }, "Overlord's Bloodmail": { hpad: 2.5, adx: .05 }, "Endless Hunger": { ahad: .12 },
    "Titanic Hydra": { ohhp: 1.1, oncehp: 6 }, "Ravenous Hydra": { pa: [0, 55], aoe: .05 }, "Profane Hydra": { pa: [0, 70], aoe: .04 }, "Stridebreaker": { pa: [0, 55], aoe: .05 }, "Hullbreaker": { ohbase: 22 }, "Experimental Hexplate": { asx: 12, uh: 30 }, "Manamune": { ad: 24, ohp: 18, pa: [45, 4] }, "Voltaic Cyclosword": { cur1: 10, leth: 6 }, "Opportunity": { leth: 6 }, "Hubris": { ad: 14 }, "Axiom Arc": { uh: 25 }, "Bastionbreaker": { tr: 60 }, "Umbral Glaive": { once: [80, 0, 0] }, "Youmuu's Ghostblade": {}, "Edge of Night": { ehp: .06 }, "Serylda's Grudge": {}, "Serpent's Fang": {}, "Chempunk Chainsword": {}, "Mercurial Scimitar": { ehp: .03 }, "Mortal Reminder": {}, "Phantom Dancer": {},
    "Rabadon's Deathcap": { apx: .3 }, "Shadowflame": { ama: .08 }, "Stormsurge": { once: [150, 15, 0] }, "Luden's Echo": { once: [185, 14, 0], aoe: .05 }, "Blackfire Torch": { burnf: [19, 2.6], apx: .055, aoe: .04 }, "Liandry's Torment": { burn: 1.8, aba: .04, aoe: .04 }, "Malignance": { uh: 24, onceu: [200, 17, 0], sm0: 8, aoe: .03 }, "Horizon Focus": { aba: .01 }, "Cosmic Drive": {}, "Riftmaker": { amp: .06, hpap: 2, ov: 6 }, "Actualizer": { aba: .08, ah: 12 }, "Void Staff": {}, "Cryptbloom": {}, "Bloodletter's Curse": { sm: 24 }, "Archangel's Staff": { ap: 16, sh: 230 }, "Rod of Ages": { hp: 100, ap: 30, heal: 8 }, "Zhonya's Hourglass": { ehp: .14 }, "Banshee's Veil": { ehp: .06 }, "Rylai's Crystal Scepter": { aba: .03, ehp: .03 }, "Morellonomicon": {}, "Hextech Gunblade": { once: [215, 30, 0] }, "Hextech Rocketbelt": { once: [125, 10, 0], ehp: .02 }, "Imperial Mandate": { amp: .02 },
    "Sunfire Aegis": { im: [22, 1] }, "Hollow Radiance": { im: [20, 1] }, "Unending Despair": { im: [8, .35], heal: 16 }, "Heartsteel": { hp: 260, oncehp: 7, o70: 1 }, "Warmog's Armor": { hpx: .12 }, "Jak'Sho, The Protean": { res: .22 }, "Spirit Visage": { healx: .25 }, "Kaenic Rookern": { shmp: .16 }, "Force of Nature": { mr: 40 }, "Frozen Heart": { aaRed: .2 }, "Randuin's Omen": { critRed: .3, ehp: .02 }, "Thornmail": { thorns: 1 }, "Dead Man's Plate": { oh0: 1, ms: 6 }, "Abyssal Mask": { mamp: .12 }, "Winter's Approach": { hp: 130, sh: 220 }, "Protoplasm Harness": { sh: 520 }, "Locket of the Iron Solari": { sh: 330 }, "Knight's Vow": { heal: 10 }, "Zeke's Convergence": {}, "Bandlepipes": {}
  };
  const BOOTS = { "Berserker's Greaves": { as: 25 }, "Sorcerer's Shoes": { mpf: 12 }, "Plated Steelcaps": { ar: 25, aaRed: .1 }, "Mercury's Treads": { mr: 20, ten: 30 }, "Ionian Boots of Lucidity": { ah: 10 }, "Boots of Swiftness": { ms: 8 }, "Gluttonous Greaves": { ov: 4 } };
  const UT = ["antiheal","stasis","spellshield","antiCC","qss","antiShield","antiDive","antiKite"];
  const cache = new Map(); let sd = 7; const rnd = () => (sd = sd * 48271 % 2147483647) / 2147483647;
  /* one item as plain numbers: the stat line plus its effect */
  function item(n){
    let o = cache.get(n); if (o) return o; o = { n };
    if (BOOTS[n]) Object.assign(o, BOOTS[n]);
    else {
      for (const m of ((A.itemMeta[n] && A.itemMeta[n].s) || "").matchAll(/(\d+)(%?) ((?:Base )?[A-Z][a-z]+(?: (?:and )?[A-Z][a-z]+)*)/g)) {
        const k = m[3]; if (k === "Armor Penetration") o.apen = (o.apen || 0) + +m[1]; else if (k === "Magic Penetration") { if (m[2]) o.mpen = (o.mpen || 0) + +m[1]; else o.mpf = (o.mpf || 0) + +m[1]; } else if (SK[k]) o[SK[k]] = (o[SK[k]] || 0) + +m[1];
      }
      const f = FXI[n] || {}; for (const k in f) o[k] = typeof f[k] === "number" && typeof o[k] === "number" ? o[k] + f[k] : f[k];
    }
    o.add = ["ad","ap","crit","cd","as","hp","ar","mr","ah","leth","mpf","ls","ov","ms","ten","hsp","mana","asx","uh","aoe","heal","sh","shm","sa","sm","aaRed","critRed","cdr"].filter(q => o[q]); o.mul = ["ehp","ep","em","amp","aba","aaa","ama","apx"].filter(q => o[q]);
    o.grow = !!(o.hpad || o.hpap || o.ahad || o.shp); o.hits = ["oh","ohap","ohp","cur","k3","ohhp","ohbase","sb","burn","burnf","im","pa","mh","tr","cur1","once","onceu","oncehp"].some(q => o[q]);
    const x = (typeof ITEMX !== "undefined" && ITEMX[n]) || {}; o.ut = UT.map((t, i) => x[t] ? [i, x[t]] : 0).filter(Boolean); o.ah1 = !!x.antiheal; o.nudge = (FIX && FIX[n] || 0) * .018;
    o.stick = n === "Stridebreaker" || n === "Iceborn Gauntlet" || n === "Serylda's Grudge"; o.notDmg = !(o.ad || o.ap || o.as || o.crit); o.panic = n === "Zhonya's Hourglass" || n === "Banshee's Veil" || n === "Guardian Angel"; o.gp = n === "Lord Dominik's Regards" || n === "Mortal Reminder";
    o.id = Math.floor(rnd() * 2 ** 24) * 2 ** 25 + Math.floor(rnd() * 2 ** 25); /* a set of items is told apart by the sum of these, which is far quicker than joining names */
    cache.set(n, o); return o;
  }
  const ADG = { M: 2.9, A: 2.8, S: 3.6, F: 4.1, T: 3.5, G: 2.8, B: 3, E: 2.9 }, grow = l => (l - 1) * (.7025 + .0175 * (l - 1));
  const base = (c, l) => { const b = A.base[c.id], k = KIT[c.n], g = grow(l); return { hp: b[0] + b[1] * g, ar: b[2] + b[3] * g, mr: b[4] + b[5] * g, ad: b[6] + (ADG[k.k] || 3) * g, as: b[7], asg: b[8] * g, rng: b[9] }; };
  /* totals for a champion wearing these items */
  function totals(c, l, items){
    const b = base(c, l), k = KIT[c.n], s = { ad: 0, ap: 0, crit: 0, cd: 0, as: 0, hp: 0, ar: 0, mr: 0, ah: 0, leth: 0, apen: 0, mpen: 0, mpf: 0, ls: 0, ov: 0, ms: 0, ten: 0, hsp: 0, mana: 0, asx: 0, uh: 0, aoe: 0, heal: 0, sh: 0, shm: 0, ehp: 1, ep: 1, em: 1, amp: 1, aba: 1, aaa: 1, ama: 1, sa: 0, sm: 0, apx: 1, aaRed: 0, critRed: 0, healx: 1, cdr: 0, hpx: 0, res: 0, shmp: 0, m3: 0, m5: 0, stick: false, rngx: false, big: false, grow: false, HP: 0, AR: 0, MR: 0, AD: 0, AS: 0, bad: 0, over: 0, critMul: 0, baseAD: 0, rng: 0, melee: false, fx: [] };
    let pA = 1, pM = 1;
    for (const n of items) { const o = item(n); s.fx.push(o);
      for (const q of o.add) s[q] += o[q]; if (o.mana >= 300) { s.m3++; if (o.mana >= 500) s.m5++; } if (o.stick) s.stick = true; if (o.rng) s.rngx = true; if (o.giant) s.big = true; if (o.grow) s.grow = true;
      if (o.apen) pA *= 1 - o.apen / 100; if (o.mpen) pM *= 1 - o.mpen / 100;
      for (const q of o.mul) s[q] *= 1 + o[q];
      if (o.healx) s.healx += o.healx; if (o.adb) s.ad += b.ad * o.adb / 100; if (o.hpx) s.hpx = o.hpx; if (o.res) s.res = o.res; if (o.shmp) s.shmp = o.shmp; }
    if (s.hpx) s.hp *= 1 + s.hpx;
    if (s.grow) for (const o of s.fx) { if (!o.grow) continue; if (o.hpad) s.ad += s.hp * o.hpad / 100; if (o.hpap) s.ap += s.hp * o.hpap / 100; if (o.ahad) s.ah += s.ad * o.ahad; if (o.shp) s.sh += s.hp * o.shp * .8; }
    s.bad = s.ad; s.ap *= s.apx; s.apen = 1 - pA; s.mpen = 1 - pM; s.HP = b.hp + s.hp;
    s.AR = b.ar + s.ar; s.MR = b.mr + s.mr; if (s.res) { s.AR += s.ar * s.res; s.MR += s.mr * s.res; }
    s.AD = b.ad + s.ad; if (c.n === "Yasuo" || c.n === "Yone") s.crit *= 2; if (c.n === "Tryndamere") s.crit += 30; if (c.n === "Senna") s.crit += 30;
    s.over = Math.max(0, s.crit - 100); s.crit = Math.min(100, s.crit); if (c.n === "Yasuo" || c.n === "Yone") s.AD += s.over * .4;
    s.critMul = (c.n === "Yasuo" || c.n === "Yone" ? 1.6 : 1.75) + s.cd / 100; s.baseAD = b.ad; s.rng = b.rng; s.melee = b.rng < 350;
    s.AS = Math.min(2.5, b.as * (1 + (b.asg + s.as + s.asx + k.as * .7 + (k.u > .6 ? 15 : 5)) / 100)); if (c.n === "Jhin") { s.AD *= 1 + .004 * s.crit + .0025 * s.as; s.AS = .7; }
    return s;
  }
  const WIN = { S: 4.5, G: 6, B: 9, A: 9, M: 9, F: 9, T: 10, E: 8 };
  const cut = r => r >= 0 ? 100 / (100 + r) : 1;
  /* damage over a normal fight. Most of it is the same against everyone, so that half is worked out once per set of items (hitter) and each enemy only adds their health and resists (damage) */
  function hitter(c, s, l, up = 1){
    const k = KIT[c.n], T = WIN[k.k], lv = Math.max(0, Math.min(1, (l - 3) / 13)), bs = .45 + .55 * lv;
    const hits = s.AS * T * Math.min(1, k.u * up), rot = 1 + T * .8 / (k.cd * (1 - s.cdr) * 100 / (100 + s.ah)), casts = rot * 2.6, ult = l < 6 ? 0 : 1 + s.uh / 400;
    const cm = 1 + s.crit / 100 * (s.critMul - 1);
    let aa = hits * s.AD * cm * s.aaa, ohp = 0, ohm = hits * (k.oh[0] * bs + k.oh[1] / 100 * s.ap), per = k.oh[2] / 100, ab = (k.r[0] * bs + k.r[1] / 100 * s.AD + k.r[2] / 100 * s.ap) * rot, hpd = k.hp / 100 * bs * rot;
    const uB = (k.ul[0] * bs + k.ul[1] / 100 * s.AD + k.ul[2] / 100 * s.ap) * ult;
    if (k.c) ab *= 1 + (cm - 1) * k.c;
    const abHits = k.n * rot; let on = hits + abHits, mag = 0, phy = 0, tru = 0, ohx = 1, phyH = 0, burn0 = 0, burnH = 0; for (const o of s.fx) if (o.ohx) ohx = o.ohx;
    const rg = s.melee ? 1 : .68; let sbDone = false;
    for (const o of s.fx) { if (!o.hits) continue;
      if (o.oh) mag += o.oh * on * ohx; if (o.ohap) mag += o.ohap / 100 * s.ap * on * ohx; if (o.ohp) phy += o.ohp * on; if (o.cur) phyH += o.cur / 100 * (s.melee ? 1.1 : .75) * .55 * on * ohx;
      if (o.k3) phy += o.k3 * bs * (s.melee ? 1.15 : .92) * on / 3 * 1.2; if (o.ohhp) phy += o.ohhp / 100 * (s.melee ? 1 : .5) * s.HP * on; if (o.ohbase) phy += o.ohbase / 100 * s.baseAD * on;
      if (o.sb && !sbDone) { sbDone = true; const n = Math.min(rot * 2, hits * .7, T / 1.9), v = o.sb[0] / 100 * s.baseAD + o.sb[1] / 100 * s.ap; if (o.sb[2]) mag += v * n; else phy += v * n; if (o.sbhit) ohm += n * (k.oh[0] * bs + k.oh[1] / 100 * s.ap); }
      if (o.burn) burnH += o.burn / 100 * Math.min(T, 8); if (o.burnf) burn0 += (o.burnf[0] + o.burnf[1] / 100 * s.ap) * Math.min(T, 8); if (o.im) mag += (o.im[0] + o.im[1] / 100 * s.hp) * T * .8 * 1.25;
      if (o.pa) phy += (o.pa[0] + o.pa[1] / 100 * s.AD) * Math.max(1, T / 8) * (s.melee ? 1 : .6); if (o.mh) phyH += o.mh / 100 * rg * T / 6; if (o.tr) tru += o.tr * bs * rot; if (o.cur1) phyH += o.cur1 / 100 * rg * .6 * T / 5;
      if (o.once) { mag += o.once[0] * bs + o.once[1] / 100 * s.ap; } if (o.onceu && l >= 6) mag += o.onceu[0] * bs + o.onceu[1] / 100 * s.ap; if (o.oncehp) phy += o.oncehp / 100 * s.HP * (o.o70 ? .55 : 1);
    }
    ohp += per * (1 + s.ap / 1500) * on; /* kits that hit for a share of health */
    ab *= s.aba;
    const ty = k.t, split = (x) => ty === "p" ? [x, 0, 0] : ty === "m" ? [0, x, 0] : ty === "t" ? [x * .5, 0, x * .5] : [x * .55, x * .45, 0];
    const [a1, a2, a3] = split(ab + uB * s.aba), [h1, h2, h3] = split(hpd);
    return { s, T, aa, ohp, ohm, mag, phy, tru, phyH, burn0, burnH, a1, a2, a3, h1, h2, h3, ad: ty === "p" || ty === "x", trueOn: c.n === "Vayne" || c.n === "Fiora" || c.n === "Camille", giant: s.big };
  }
  function damage(h, e){
    const s = h.s, { T, aa, ohm, tru, trueOn } = h, last = Math.max(.6, Math.min(1.3, e.HP / 3300)); /* a burn needs a target that lives long enough to feel it */
    const mag = h.mag + (h.burn0 + h.burnH * e.HP) * last, phy = h.phy + h.phyH * e.HP, p1 = h.a1 + h.h1 * e.HP, m1 = h.a2 + h.h2 * e.HP, t1 = h.a3 + h.h3 * e.HP, hpT = h.ohp * e.HP;
    const armor = Math.max(0, e.AR * (1 - s.sa / 100) * (1 - s.apen) - s.leth), mres = Math.max(0, e.MR * (1 - s.sm / 100) * (1 - s.mpen) - s.mpf);
    const P = cut(armor), M = cut(mres), giant = 1 + (h.giant ? .15 * Math.min(1, e.bhp / 1500) : 0);
    const dP = (aa + phy + p1 + (trueOn || !h.ad ? 0 : hpT)) * P, dM = (ohm + mag + m1 + (trueOn || h.ad ? 0 : hpT)) * M * s.ama, dT = tru + t1 + (trueOn ? hpT : 0);
    return { all: (dP + dM + dT) * s.amp * giant, aa: aa * P, T };
  }
  /* one enemy as this game will see them: their usual items, their health, armor, magic resist and the kind of damage they deal */
  function foeAt(f, l, n, real){
    /* their real items (during a match) come first, parts included; their usual items fill the gold they haven't spent yet at this stage */
    let its = [...f.core, ...f.lt].slice(0, n), bt = f.b, own = [];
    if (real && real.length) { own = real.filter(x => !BOOTS[x] && A.itemMeta[x]); its = [...own]; let left = n * 2900 - own.reduce((t, x) => t + gold(x), 0); for (const x of [...f.core, ...f.lt]) { if (left < 1700) break; if (own.includes(x)) continue; its.push(x); left -= gold(x); } bt = real.find(x => BOOTS[x]) || bt; }
    const s = totals(f, l, bt && n ? [...its, bt] : its), k = KIT[f.n];
    const dummy = { HP: 2600, AR: 90, MR: 60, bhp: 800 }, aad = k.u * s.AS * s.AD * 8, d = damage(hitter(f, s, l), dummy).all;
    let mg = f.dt === "AP" ? .88 : f.dt === "Mix" ? .5 : .1;
    if (own.length >= 2) { const g = t => own.reduce((v, x) => v + (t(item(x)) ? gold(x) : 0), 0), ap = g(o => o.ap), ad = g(o => o.ad || o.crit || o.leth); if (ap >= 2500 && ap > ad * 2) mg = Math.max(mg, .8); else if (ad >= 2500 && ad > ap * 2) mg = Math.min(mg, .15); } /* an AP Varus or an AD Kai'Sa shows in what they spend on */
    return { f, HP: s.HP + s.sh * .5, AR: s.AR, MR: s.MR, bhp: s.hp, dps: d / WIN[k.k], mg, aaS: Math.min(.85, aad / Math.max(1, d)), crit: s.crit, rng: s.rng, pen: s.leth * .6 + s.apen * 70, mpen: s.mpf + s.mpen * 60, k: k.k };
  }
  const STAGE = [[8, 1, 1], [12, 3, 2], [17, 5, 4]]; /* level, your items, their items: early, mid, late */
  const utm = new Float64Array(UT.length);
  const KW = { M: .8, S: .86, G: .86, A: .78, B: .56, F: .5, T: .22, E: .5 };
  /* how much healing an item brings, read from its stat line (life steal, omnivamp, heal power) plus the ones that heal by effect. 1 = a Bloodthirster. Starter items don't count */
  const HEALFX = { "Sundered Sky": .7, "Spirit Visage": .6, "Moonstone Renewer": .9, "Echoes of Helia": .8, "Redemption": .3, "Death's Dance": .3, "Unending Despair": .4, "Dusk and Dawn": .3, "Endless Hunger": .2 }, SHIELDFX = { "Locket of the Iron Solari": 1, "Sterak's Gage": .8, "Immortal Shieldbow": .8, "Maw of Malmortius": .5, "Kaenic Rookern": .4, "Eclipse": .5, "Archangel's Staff": .5, "Protoplasm Harness": .2, "Bloodthirster": .3, "Whispering Circlet": .3 };
  const healOf = (n, f) => { const o = item(n); if (BOOTS[n] || gold(n) < 600) return 0; return (o.ls || 0) / 15 + (o.ov || 0) / 9 + (f && !(f.f || []).includes("heal") && !HEALFX[n] ? 0 : (o.hsp || 0) / 14) + (HEALFX[n] || 0); };
  const shieldOf = (n, f) => (SHIELDFX[n] || 0) + (f && (f.f || []).includes("shield") ? (item(n).hsp || 0) / 14 : 0);
  /* items that cut healing, finished or as the cheap part */
  const AH_ALL = ["Chempunk Chainsword","Morellonomicon","Thornmail","Mortal Reminder","Executioner's Calling","Oblivion Orb","Bramble Vest"];
  function ctx(me, foes, opt = {}){
    const tags = {}, live = opt.live || {}, ahThem = foes.length ? foes.filter(f => (live[f.id] || []).some(n => AH_ALL.includes(n))).length / foes.length : 0; /* how many of them cut your healing */
    /* healing they've actually bought counts toward anti-heal, on top of what their champions do */
    for (const f of foes) { let h = 0, sh = 0; for (const x of live[f.id] || []) { h += healOf(x, f); sh += shieldOf(x, f); } if (h) tags.antiheal = (tags.antiheal || 0) + .6 * Math.min(2.4, h); if (sh) tags.antiShield = (tags.antiShield || 0) + .6 * Math.min(2, sh); } for (const f of foes) { const seen = new Set(); for (const [t, w] of f.an || []) { tags[t] = (tags[t] || 0) + w; seen.add(t); } if ((f.f || []).includes("heal") && !seen.has("antiheal")) tags.antiheal = (tags.antiheal || 0) + .7; if ((f.f || []).includes("shield") && !seen.has("antiShield")) tags.antiShield = (tags.antiShield || 0) + .4; if ((f.f || []).includes("cc") && !seen.has("antiCC")) tags.antiCC = (tags.antiCC || 0) + .4; }
    const dive = foes.filter(f => (f.f || []).includes("dive") || ((f.f || []).includes("burst") && (f.f || []).includes("stealth"))).length;
    const al = opt.team || [], gap = 4 - al.length, /* teammates you haven't added yet: assume the usual carry and one caster */
      need = { pro: al.some(c => KIT[c.n] && (KIT[c.n].k === "M")) || (gap > 0 && me.r !== "Bot" && !al.some(c => c.r === "Bot")), apA: al.filter(c => KIT[c.n] && ["G","B","S","A"].includes(KIT[c.n].k) && c.dt === "AP").length + (gap > 1 ? 1 : 0), carry: al.find(c => KIT[c.n] && KIT[c.n].k === "M") };
    const front = al.some(c => (c.f || []).includes("tank")), peel = al.filter(c => KIT[c.n] && KIT[c.n].k === "E").length, apT = al.filter(c => c.dt === "AP").length;
    /* a teammate who usually buys anti-heal covers some of it for you */
    const teamAH = al.some(c => { const b = c.r !== "Support" && typeof BLD !== "undefined" && BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].b[0]; return b && [...b.core, ...(b.lt || [])].slice(0, 3).some(n => ANTIHEAL.includes(n)); });
    if (teamAH && tags.antiheal) tags.antiheal *= .75;
    /* your lane opponent is the one you fight most before the first big fights: they count double early and half again more mid-game */
    const opp = opt.opp && foes.includes(opt.opp) ? opt.opp : null, OW = [2, 1.5, 1];
    return { me, foes, tags, ahThem, dive, adA: al.filter(c => c.dt === "AD").length, front, peel, apT, teamAH, team: al, need, opt, opp, st: STAGE.map(([l, n, e], i) => ({ l, n, foes: foes.map(f => ({ ...foeAt(f, l, e, live[f.id]), ow: (f === opp ? OW[i] : 1) * ((opt.fw || {})[f.id] || 1) })) })) }; /* fw: an enemy who is ahead (more gold in items) weighs more, one who is behind less */
  }
  /* what their team throws at you, the same for every build: worked out once per stage */
  function incoming(foes){
    let P = 0, M = 0, aaP = 0, cr = 0, pen = 0, mp = 0, tot = 0; for (const e of foes) { const x = e.dps * (e.ow || 1); tot += x; M += x * e.mg; P += x * (1 - e.mg); aaP += x * e.aaS; cr += x * (e.crit / 100) * e.aaS * .45; pen += x * e.pen; mp += x * e.mpen; }
    tot = tot || 1; return { P: P / tot, M: M / tot, aaP: aaP / tot, cr: cr / tot, pen: pen / tot, mp: mp / tot };
  }
  function score(X, names, stage, detail){
    const { me } = X, k = kitOf(me), S = X.st[stage], s = totals(me, S.l, names), n = S.foes.length || 1;
    if (X.pure && !detail) { let g = 0; const h = hitter(me, s, S.l, 1); for (const e of S.foes) g += Math.log(damage(h, e).all / e.HP + .02); return g / n + Math.log(1 + s.aoe * Math.min(1, n / 4)) + (names.filter(x => item(x).crit).length === 1 ? -.06 : 0); } /* damage paths look at damage and nothing else */
    let w = KW[k.k] - (["M","G","S","A"].includes(k.k) ? Math.min(.14, .045 * Math.max(0, X.dive - 1)) - (X.front ? .03 : 0) : 0) + (k.k === "T" && me.r !== "Support" ? .08 : 0);
    /* your team: nobody up front means a fighter or tank has to last longer; someone protecting you means you can lean into damage */
    if (X.team && X.team.length) { if ((k.k === "F" || k.k === "T") && !X.front) w -= .06; if (["M","G","S","A","B"].includes(k.k) && X.peel) w += .05; }
    if (X.opt.lean && k.k !== "T" && k.k !== "E") w += .06 * X.opt.lean; /* you're ahead: press it with damage. You're behind: an item that keeps you alive does more than one you die holding */
    const burst = k.k === "S" || k.k === "G", rgd = S.rgd != null ? S.rgd : (S.rgd = S.foes.filter(e => e.rng >= 400).length), up = s.melee ? 1 - .055 * rgd + Math.min(.12, s.ms * .011) + (s.stick ? .05 : 0) : 1; let sum = 0, log = 0, dTot = 0, aaS = 0;
    const h = hitter(me, s, S.l, up); let W = 0; for (const e of S.foes) { const d = damage(h, e), f = d.all / e.HP, tanky = e.k === "T", ow = e.ow || 1; W += ow; dTot += d.all; aaS += d.aa; const wt = burst ? (tanky ? .3 : 1) : 1; sum += ow * wt * Math.min(f, burst ? 1.6 : 9); log += ow * Math.log(f + .02); }
    W = W || 1; const multi = 1 + s.aoe * Math.min(1, n / 4), kill = (burst ? sum / W : Math.exp(log / W)) * multi, T = WIN[k.k];
    /* staying alive against what this team deals */
    const { P, M, aaP, cr, pen, mp } = S.in || (S.in = incoming(S.foes));
    const red = (1 - s.aaRed * aaP) * (1 - s.critRed * cr);
    const dealt = dTot / n, own = (s.ls / 100 * aaS / n + s.ov / 100 * dealt * .8 + k.h * .13 * dealt * (1 + s.hsp / 100)) * s.healx * (k.k === "M" || k.k === "A" ? .8 : 1), heal = s.heal * T * s.healx + own;
    const shm = s.shm + (s.shmp || 0) * s.HP, taken = P * cut(Math.max(0, s.AR - pen)) / s.ep + M * cut(Math.max(0, s.MR - mp)) / s.em;
    const pool = s.HP + (s.sh * (.5 + .5 * S.l / 18)) * s.healx + heal * (1 - .4 * (X.ahThem || 0)) + shm * M, live = pool / (taken * red) * s.ehp;
    const uw = X.uw || (X.uw = UT.map(t => X.tags[t] ? Math.min(X.tags[t], 2.4) * (t === "antiheal" ? .036 * Math.max(0, 1 - .5 / X.tags[t]) : t === "qss" ? .08 : .02) : 0));
    let u = 0, ahs = 0; utm.fill(0); for (const o of s.fx) { if (o.ah1) ahs++; for (const [i, v] of o.ut) if (v > utm[i]) utm[i] = v; } for (let i = 0; i < uw.length; i++) if (uw[i]) u += utm[i] * uw[i];
    if (X.tags.antiheal && ahs > 1) u -= .05;
    u += Math.min(s.ah, 110) * (k.k === "T" || k.k === "E" ? .0018 : .0006) + Math.min(s.ms, 18) * (k.k === "M" ? .0015 : .0026) + (s.ten ? Math.min(1, s.ten / 30) * Math.min(X.tags.antiCC || 0, 3) * .012 : 0);
    if (s.rngx && k.k === "M") u += .02;
    if (s.sa && X.adA) u += .018 * Math.min(3, X.adA); /* armor shred helps every teammate who deals physical damage */
    if (X.peel && (k.k === "M" || k.k === "F")) u += .012 * Math.min(3, names.filter(x => item(x).as).length); /* an enchanter on your team makes attack speed worth more */
    if (X.apT >= 2) for (const o of s.fx) if (o.mamp) u += .03; /* magic shred helps the casters on your team */
    { const tanks = S.foes.filter(e => e.k === "T").length; if (tanks >= 2 && (k.k === "G" || k.k === "B" || k.k === "S")) { for (const x of names) { if (x === "Stormsurge" || x === "Shadowflame") u -= .035 * tanks; if (x === "Liandry's Torment" || x === "Bloodletter's Curse") u += .035 * tanks; } } } /* burst items fall off against tanks; burn and shred don't */
    for (const o of s.fx) u += o.nudge + (X.nud && X.nud[o.n] || 0); /* a small nudge from real results: items that win more, or less, than their stats explain */
    if (A.base[me.id][10] && (k.k === "G" || k.k === "B") && S.n > 1 && !s.m3) u -= .16;
    if (k.k === "G" && s.m5 > 1) u -= .05; /* one mana item is enough */
    if (k.k === "T" || k.k === "E") { for (const o of s.fx) { if (o.mamp) u += .036 * Math.min(3, X.need.apA + (me.dt === "AP" ? 1 : 0)); if (o.n === "Locket of the Iron Solari") u += .07; if (o.n === "Knight's Vow" && X.need.pro) u += .07; if (o.n === "Zeke's Convergence") u += me.r === "Support" ? .08 : .02; if (o.n === "Bandlepipes") u += me.r === "Support" && (me.f || []).includes("cc") ? .08 : 0; if (o.thorns && aaP > .35) u += .02 + .03 * aaP; } }
    const v = w * Math.log(kill + .001) + (1 - w) * Math.log(live / 3000) + u;
    return detail ? { v, kill, live, s, dps: dTot / n / T, aps: s.AS } : v;
  }
  /* what support players buy to make other people stronger: scored on their own scale */
  const AURA = { "Ardent Censer": X => X.need.pro ? .34 : .08, "Staff of Flowing Water": X => .08 + .1 * Math.min(3, X.need.apA), "Moonstone Renewer": X => .2, "Echoes of Helia": X => .18, "Redemption": X => .15 + .015 * X.foes.filter(f => (f.f || []).includes("ranged")).length, "Dawncore": X => .17, "Mikael's Blessing": X => .06 + .075 * Math.min(4, X.tags.antiCC || 0), "Locket of the Iron Solari": X => Math.min(.3, .14 + .05 * Math.min(4, X.tags.stasis || 0) + .02 * X.dive), "Knight's Vow": X => (X.need.pro ? .12 : .04) + .035 * X.dive, "Shurelya's Battlesong": X => .14 + .03 * Math.min(3, X.tags.antiKite || 0) + .02 * X.dive, "Imperial Mandate": X => (X.me.f || []).includes("cc") ? .16 : .04, "Whispering Circlet": X => .15, "Zeke's Convergence": X => .08, "Bandlepipes": X => (X.me.f || []).includes("cc") ? .12 : .02 };
  /* an enchanter outside the support role has nobody to shield all game, so they're judged as the mage they are there */
  const asMage = new Map(), kitOf = me => { const k = KIT[me.n]; if (k.k !== "E" || !me.home || me.r === "Support") return k; if (!asMage.has(me.n)) asMage.set(me.n, { ...k, k: "G" }); return asMage.get(me.n); };
  const ONHIT = ["Statikk Shiv","Kraken Slayer","Guinsoo's Rageblade","Runaan's Hurricane","Wit's End","Blade of The Ruined King","Terminus"], LIFE = { M: ["Immortal Shieldbow","Guardian Angel","Bloodthirster","Maw of Malmortius","Mercurial Scimitar"], G: ["Zhonya's Hourglass","Banshee's Veil","Rod of Ages","Seraph's Embrace"] };
  const ANTIHEAL = ["Chempunk Chainsword","Morellonomicon","Thornmail","Mortal Reminder"];
  const legal = (set, n) => !set.includes(n) && !GATE.unique(set, n) && !EXCL.some(g => g.includes(n) && set.some(h => g.includes(h))) && !(LIFELINE.includes(n) && set.some(h => LIFELINE.includes(h)));
  const RANGED_NO = ["Stridebreaker","Titanic Hydra","Ravenous Hydra","Sundered Sky","Heartsteel","Profane Hydra","Iceborn Gauntlet"], MELEE_NO = ["Runaan's Hurricane","Hexoptics C44","Horizon Focus"];
  const SUP = ["Locket of the Iron Solari","Knight's Vow","Zeke's Convergence","Bandlepipes","Redemption","Mikael's Blessing","Moonstone Renewer","Echoes of Helia","Dawncore","Ardent Censer","Staff of Flowing Water","Shurelya's Battlesong","Whispering Circlet","Imperial Mandate"];
  const M_SAFE = ["Guardian Angel","Immortal Shieldbow","Bloodthirster","Maw of Malmortius","Mercurial Scimitar"]; /* no Edge of Night: it is lethality, an assassin's defence, not a marksman's */
  const SITU = ["Winter's Approach","Actualizer","Serpent's Fang","Umbral Glaive","Protoplasm Harness","Youmuu's Ghostblade"];
  /* a marksman whose ranked paths are never crit (Kai'Sa, Kog'Maw, Varus, Ezreal): crit stacking isn't their build, whatever the sheet says */
  const noCrit = me => { if (kitOf(me).k !== "M" || typeof buildsOf !== "function" || !byId[me.id]) return false; const l = buildsOf(byId[me.id]).filter(b => b.n); return !!l.length && !l.some(b => { const s = [...b.core, ...(b.lt || [])]; return s.includes("Infinity Edge") || s.filter(n => item(n).crit).length >= 3; }); };
  function pool(me, style, wide, X){
    if (wide) return Object.keys(A.itemMeta).filter(n => { const ml = A.base[me.id][9] < 350; return !BOOTS[n] && GATE.available(n) && !GATE.fits(me, n, { pure: 1 }) && FXI[n] && gold(n) >= 2350 && !SUP.includes(n) && !["Winter's Approach","Serpent's Fang","Youmuu's Ghostblade"].includes(n) && !(ml ? MELEE_NO : RANGED_NO).includes(n) && style(n, item(n)); });
    const k = kitOf(me), sup = me.r === "Support" && (k.k === "T" || k.k === "E"), melee = A.base[me.id][9] < 350;
    /* on-hit and attack-speed items only for champions who live on their basic attacks, unless ranked players build them on this champion anyway */
    const nc = noCrit(me), lowAA = (k.as || 0) < 15 && k.u < .85 || k.u < .5, ranked = typeof buildsOf === "function" && byId[me.id] ? new Set(buildsOf(byId[me.id]).filter(b => b.n).flatMap(b => [...b.core, ...(b.lt || [])])) : new Set();
    return Object.keys(A.itemMeta).filter(n => { const g = gold(n), o = item(n); if (g < (sup ? 2100 : 2350) || BOOTS[n] || !GATE.available(n) || GATE.fits(me, n)) return false; if (lowAA && ONHIT.includes(n) && !ranked.has(n)) return false; if (sup && (g > 2800 || ![...SUP, "Frozen Heart","Thornmail","Randuin's Omen","Abyssal Mask","Hollow Radiance","Sunfire Aegis","Unending Despair","Iceborn Gauntlet"].includes(n))) return false;
      const magesup = me.r === "Support" && !sup && n === "Imperial Mandate" && me.dt === "AP"; /* a mage support can still help the team with its marks */
      if (!sup && SUP.includes(n) && !magesup) return false; if (SITU.includes(n) && !me.core.includes(n) && !(n === "Serpent's Fang" && X && (X.tags.antiShield || 0) >= 2.5 && me.core.some(x => item(x).leth))) return false; if (!melee && RANGED_NO.includes(n)) return false; if (melee && MELEE_NO.includes(n)) return false;
      if (!FXI[n] && !AURA[n]) return false; if (n === "Riftmaker" && k.k === "G" && !me.core.includes(n) && !me.lt.includes(n)) return false; if (me.r === "Support" && !sup && g > 3300) return false;
      const mix = me.dt === "Mix" || k.t === "x" || (me.n === "Katarina"), apUser = me.dt === "AP", critUser = k.k === "M" || k.c >= .35;
      if (!mix && apUser && !o.ap && (o.ad || o.crit || o.leth || o.ls)) return false; if (!mix && !apUser && o.ap && !(o.ad && o.as)) return false;
      if (o.crit && !critUser && !me.core.some(x => item(x).crit)) return false;
      if (k.k === "G" && (o.ad || o.as) && !me.core.some(x => item(x).ad || item(x).as)) return false;
      if (k.k === "T" && n === "Sterak's Gage" && !me.core.includes(n)) return false;
      if (nc && o.crit && !ranked.has(n) && n !== "Immortal Shieldbow" && !(n === "Mortal Reminder" && X && (X.tags.antiheal || 0) >= 1.6)) return false; /* their pen is Terminus or Serylda's; Mortal Reminder only for its anti-heal */
      /* each class keeps to its own kind of item, unless ranked players build it on this champion anyway */
      if (k.k === "M" && !(o.crit || o.as && !o.hp || ONHIT.includes(n) || M_SAFE.includes(n) || ranked.has(n) || (o.ap && (mix || apUser)))) return false; /* marksmen: crit, attack speed and their own lifelines */
      if ((k.k === "G" || k.k === "B") && !o.ap && !ranked.has(n)) return false; /* casters: ability power, not tank items */
      if (k.k === "F" && ["Edge of Night","Banshee's Veil"].includes(n) && !ranked.has(n)) return false; /* fighters: no assassin or caster defence */
      if (k.k === "T" && (o.ad || (o.ap && !o.hp)) && !me.core.some(x => item(x).ad && o.ad) && !(o.ap && me.core.some(x => item(x).ap))) return false;
      if (k.k === "E" && ["Zeke's Convergence","Bandlepipes","Unending Despair","Abyssal Mask","Hollow Radiance","Sunfire Aegis","Frozen Heart","Thornmail","Randuin's Omen","Iceborn Gauntlet"].includes(n) && !me.core.includes(n)) return false;
      const apC = o.ap || 0, adC = (o.ad || 0) + (o.crit || 0) + (o.leth || 0) + (o.as || 0), kAP = k.r[2] + k.ul[2] * .5 + k.oh[1], kAD = k.r[1] + k.u * 160 + k.ul[1] * .3;
      if (apC && !adC && kAP < 60) return false; if (adC && !apC && kAD < 70) return false;
      return style ? style(n, o) : true; });
  }
  /* power at each stage of the game, for a list in buying order: your first item at level 8 against their first items, your first
     three at level 12, everything at level 17. A first item that costs a lot comes late, so its early score pays for the wait, and
     so does a heavy first three. Weights: early .2, mid .35, late .45 (the late game still decides most fights, but a build that
     is weak until item four loses the games it should win) */
  const STW = [.2, .35, .45], STW_SWIFT = [.28, .44, .28]; /* Swiftplay is faster and ends around 25 minutes: the first three items are most of the game */
  function staged(X, ord, boots){
    const g3 = ord.slice(0, 3).reduce((t, n) => t + gold(n), 0);
    const s0 = score(X, ord.slice(0, 1), 0) - Math.max(0, gold(ord[0]) - 3000) / 6000;
    const s1 = score(X, [...ord.slice(0, 3), boots].filter(Boolean), 1) - Math.max(0, g3 - 9000) / 15000;
    let adj = 0; for (let i = 0; i < Math.min(3, ord.length); i++) adj += posAdj(X, ord[i], i); /* the slot rules: damage spike first, defence and penetration later */
    const W = typeof swift === "function" && swift() ? STW_SWIFT : STW; return W[0] * s0 + W[1] * s1 + W[2] * score(X, [...ord, boots].filter(Boolean), 2) + .5 * adj;
  }
  /* the set rules: what a finished build of this champion needs, whatever the numbers say */
  function rules(X, wide){
    const k = kitOf(X.me);
    const defOK = set => { if (wide) return true; let d = 0; for (const n of set) { const o = item(n); if (o.notDmg || o.panic) d++; } return k.k === "T" || k.k === "E" ? true : k.k === "F" || k.k === "B" ? d <= 3 : d <= 1; };
    const lethOK = set => { const q = set.filter(n => item(n).leth >= 10).length; return q !== 1 || set.some(n => ["Profane Hydra","Serylda's Grudge","Voltaic Cyclosword"].includes(n)) || k.k === "F"; };
    const nc = noCrit(X.me), penOK = set => { if (nc) return true; const pen = set.filter(n => ["Lord Dominik's Regards","Mortal Reminder"].includes(n)); return !pen.length || set.filter(n => item(n).crit && !pen.includes(n)).length >= 2; };
    const critOK = set => { const c = set.filter(n => item(n).crit).length; return !set.includes("Infinity Edge") || c >= 2 || set.length < 3; };
    /* a team built on healing needs anti-heal from someone: if no teammate brings it, a finished set without it loses out */
    const ahNeed = !wide && (X.tags.antiheal || 0) >= 2.5 && !X.teamAH, ahOK = set => !ahNeed || set.some(n => ANTIHEAL.includes(n));
    /* three or more divers or assassins: a carry keeps one item that keeps them alive */
    const life = !wide && X.dive >= 3 && LIFE[k.k], lifeOK = set => !life || set.some(n => life.includes(n));
    /* no magic resist against a team with almost no magic damage, and no armor against one with almost no physical */
    /* the set rules, as one penalty on a finished set (also used to compare finalists) */
    const rulePen = set => (penOK(set) ? 0 : .25) + (critOK(set) ? 0 : .25) + (lethOK(set) ? 0 : .22) + (ahOK(set) ? 0 : .25) + (lifeOK(set) ? 0 : .2);
    return { defOK, lethOK, penOK, critOK, ahOK, lifeOK, rulePen };
  }
  /* search: grow the best builds one item at a time, in buying order, each judged at the stage it is bought in (staged) */
  function solve(X, opt = {}){
    const { me } = X, k = kitOf(me), P = opt.items || pool(me, opt.style, opt.wide, X), slots = opt.room || itemRoom(me.r, me.b || me.b === undefined), sup = me.r === "Support" && k.k === "E", stage = 2;
    const boots = opt.boots ? [opt.boots] : me.b === "" ? [""] : bootsFor(X);
    const poor = me.r === "Support" && !sup && !opt.wide;
    const val = (set, b) => { const nm = b ? [...set, b] : set; let v = score(X, nm, stage); if (poor) for (const n of set) v -= Math.max(0, gold(n) - 2500) / 6000; if (sup) { v *= .25; for (const n of set) if (AURA[n]) v += AURA[n](X); const s = totals(me, 14, set); v += Math.min(s.hsp, 60) * .004 + Math.min(s.ah, 90) * .0022; } return v; };
    const { defOK, lethOK, penOK, critOK, ahOK, lifeOK, rulePen } = rules(X, opt.wide);
    const inc = incoming(X.st[2].foes), waste = n => { const o = item(n); if (o.ad || o.ap || o.as || o.crit || o.leth) return false; return o.mr && !o.ar && inc.M < .2 || o.ar && !o.mr && inc.P < .2; };
    /* boots barely change which items win, so search with the likeliest pair and try the others on the finished sets */
    let best = null; const all = [], tr = boots.length > 1 ? boots.map(b => ({ b, v: val(me.core.filter(n => P.includes(n)), b) })).sort((p, q) => q.v - p.v).map(x => x.b) : boots;
    for (const b of tr.slice(0, 1)) {
      const keep = (opt.keep || []).filter(n => A.itemMeta[n] && !BOOTS[n]).slice(0, slots); let beam = [{ set: keep, v: 0 }]; /* keep: items the set must start with */
      for (let i = keep.length; i < slots; i++) {
        const next = new Map();
        for (const x of beam) for (const n of P) { if (!legal(x.set, n) || opt.ban && opt.ban.includes(n) || !opt.wide && waste(n)) continue; const set = [...x.set, n]; if (!defOK(set) || !opt.strict && GATE.setFits(me, set, keep)) continue; /* the kept items (a path's core, what you own) set the profile */
          const key = set[0] + "|" + set.slice(1, 3).sort().join() + "|" + set.slice(3).sort().join(); /* order matters for the first three items, not after */
          const v = (sup || opt.flat ? val(set, b) : staged(X, set, b) + (poor ? val(set, b) - score(X, [...set, b].filter(Boolean), 2) : 0)) - (i >= 3 ? (penOK(set) ? 0 : .25) + (critOK(set) ? 0 : .25) : 0) - (i === slots - 1 && !lethOK(set) ? .22 : 0) - (i === slots - 1 && !ahOK(set) ? .25 : 0) - (i === slots - 1 && !lifeOK(set) ? .2 : 0); const o = next.get(key); if (!o || o.v < v) next.set(key, { set, v }); }
        beam = [...next.values()].sort((p, q) => q.v - p.v).slice(0, opt.beam || 11);
      }
      for (const x of beam) { const v0 = tr.length > 1 ? val(x.set, b) : 0; for (const b2 of tr) all.push(b2 === b ? { ...x, boots: b } : { set: x.set, v: x.v - v0 + val(x.set, b2), boots: b2 }); } /* boots: judged late, where they matter */
    }
    all.sort((p, q) => q.v - p.v); best = all[0]; if (!best) return null;
    if (!sup && !opt.flat && !opt.wide) {
      /* the step-by-step search can commit to a first item too soon: the old whole-build search gets a say, and each finalist is
         tried with every first item and every second and third, keeping the order with the most power across the stages */
      const flat = solve(X, { ...opt, flat: 1, beam: 6 }), kk = Math.min(3, (opt.keep || []).length), fin = [...all.slice(0, 4), ...(flat ? flat.all.slice(0, 3) : [])];
      let top = null;
      for (const x of fin) { const head = x.set.slice(0, kk), rest = x.set.slice(kk), P2 = rulePen(x.set);
        const tries = kk >= 3 ? [x.set] : []; if (kk < 3) for (const a of rest) for (const b2 of rest) for (const c of rest) { if (a === b2 || a === c || b2 === c) continue; const h = [...head, a, b2, c].slice(0, 3); tries.push([...h, ...x.set.filter(n => !h.includes(n))]); }
        for (const t of tries) { const v = staged(X, t, x.boots) - P2; if (!top || v > top.v) top = { set: t, boots: x.boots, v }; } }
      if (top) best = { ...best, set: top.set, boots: top.boots, v: top.v };
    }
    /* the first three stay in the order the search found best for early and mid game; the finishers are ordered for the late game */
    best.judge = (o, b) => staged(X, o, b) - rulePen(o); /* power across the stages, minus the set rules: how finalists are compared */
    return { ...best, order: sup || opt.flat ? order(X, best.set, best.boots, sup) : order(X, best.set, best.boots, sup, best.set.slice(0, Math.max(3, (opt.keep || []).length))), all };
  }
  /* the third path: attack speed and damage, or for spell champions ability power and magic pen. Nothing that makes you tougher */
  const PURE = { speed: ["Guinsoo's Rageblade","Kraken Slayer","Stormrazor","Yun Tal Wildarrows","Statikk Shiv","Runaan's Hurricane","Phantom Dancer","Rapid Firecannon","Navori Flickerblade","Fiendhunter Bolts","Infinity Edge","Lord Dominik's Regards","The Collector","Hexoptics C44"],
    apspeed: ["Nashor's Tooth","Guinsoo's Rageblade","Statikk Shiv","Rabadon's Deathcap","Shadowflame","Void Staff"], burst: ["Rabadon's Deathcap","Shadowflame","Void Staff","Stormsurge","Luden's Echo","Horizon Focus","Lich Bane","Malignance"] };
  const isAS = n => item(n).as > 0;
  function pure(foes, me, kind, beam = 12, team){
    const X = ctx(me, foes, team ? { team } : undefined); X.pure = 1; const L = PURE[kind], need = kind === "speed" ? 3 : kind === "apspeed" ? 2 : 0;
    const R = solve(X, { wide: 1, style: n => L.includes(n), boots: kind === "burst" ? "Sorcerer's Shoes" : "Berserker's Greaves", beam }); if (!R) return null;
    const ok = R.all.find(x => x.set.filter(isAS).length >= need) || R.all[0]; let o = order(X, ok.set, ok.boots);
    if (need) { const i = o.findIndex(isAS); if (i > 0) o = [o[i], ...o.slice(0, i), ...o.slice(i + 1)]; } /* speed comes first */
    return { X, set: ok.set, boots: ok.boots, order: o };
  }
  function bootsFor(X){
    const { me } = X, k = kitOf(me), o = new Set(me.b ? [me.b] : []), def = new Set();
    if (!["M","G"].includes(k.k) && !(k.k === "S" && k.t === "m") || (X.tags.antiCC || 0) >= (k.k === "M" ? 4 : 3.2) && (k.k !== "M" || incoming(X.st[1].foes).M >= .55)) { def.add("Mercury's Treads"); if (k.k !== "M" && k.k !== "G") def.add("Plated Steelcaps"); }
    if (k.k === "E") { def.delete("Plated Steelcaps"); if ((X.tags.antiCC || 0) < 3) def.delete("Mercury's Treads"); }
    /* when ranked players agree on this champion's boots (Ezreal's Ionian, Teemo's Swiftness), those stay, and only the defensive pair this game calls for can replace them */
    const rb = typeof buildsOf === "function" && byId[me.id] ? buildsOf(byId[me.id]).filter(b => b.n && b.b).map(b => b.b) : [], top = rb.length ? [...new Set(rb)].map(b => [b, rb.filter(x => x === b).length]).sort((p, q) => q[1] - p[1])[0] : null;
    if (top && top[1] / rb.length >= .6 && A.itemMeta[top[0]]) return [top[0], ...[...def].filter(n => n !== top[0])].filter(n => A.itemMeta[n]);
    if (rb.length) return [...new Set([...rb, ...def])].filter(n => A.itemMeta[n]); /* ranked players split between two pairs: those two, plus the defensive pair */
    if (k.k === "M" || k.k === "A") o.add("Berserker's Greaves"); if (k.k === "G" || k.k === "B" || (k.k === "S" && k.t === "m")) o.add("Sorcerer's Shoes"); for (const n of def) o.add(n); if (["E","T","G","S"].includes(k.k)) o.add("Ionian Boots of Lucidity");
    return [...o].filter(n => A.itemMeta[n]);
  }
  /* buying order: the item that helps most right now comes first. Defence waits unless you are the front line */
  /* the slot rules: what a slot in the buying order wants, on top of the raw numbers. Used by order() and by the staged search */
  const manaUser = me => [...GATE.rankedOf(me).all].some(n => A.itemMeta[n] && (item(n).mana || 0) >= 300);
  function posAdj(X, n, i, sup){
    const o = item(n), k = kitOf(X.me); let v = 0;
    /* against a team built on healing, anti-heal is finished as your second or third item, not your fifth */
    const ahNow = (X.tags.antiheal || 0) >= 2 && ANTIHEAL.includes(n) && (i === 1 || i === 2); if (ahNow) v += .15;
    const pen = o.apen || o.mpen || n === "Black Cleaver"; if (pen && i < 1 && n !== "Black Cleaver" && n !== "Terminus") v -= .25; else if (pen && i < 3 && n !== "Black Cleaver" && n !== "Terminus" && !ahNow) v -= .09; if (["Infinity Edge","Rabadon's Deathcap","Lord Dominik's Regards","Mortal Reminder"].includes(n) && i < 1) v -= .3; if (["Guardian Angel","Zhonya's Hourglass","Banshee's Veil","Mercurial Scimitar"].includes(n) && i < 2) v -= .2; if (["Edge of Night","Immortal Shieldbow","Maw of Malmortius","Death's Dance"].includes(n) && i < 1) v -= k.k === "F" ? .12 : .15; if ((o.mana || 0) >= 300 && i < 1 && manaUser(X.me)) v += .2; /* a mana item first, for champions whose ranked builds rush one (Ezreal's Manamune) */
    /* your first item is a damage item unless you're the tank or the enchanter: pure defence and anti-heal wait (anti-heal's cheap part comes at the first back) */
    if (k.k !== "T" && k.k !== "E" && !sup) { const dmg = o.ad || o.ap || o.as || o.crit || o.leth; if (!dmg || ANTIHEAL.includes(n) || ["Frozen Heart","Kaenic Rookern","Force of Nature","Heartsteel","Warmog's Armor","Randuin's Omen","Spirit Visage"].includes(n)) v -= i < 1 ? .35 : i < 2 && !ahNow ? .12 : 0; }
    /* the early spike is a damage item: a first item that only keeps you alive waits until the core is online */
    if (i < 1 && k.k !== "T" && k.k !== "E" && !sup && (o.notDmg || o.panic || ["Immortal Shieldbow","Guardian Angel","Zhonya's Hourglass","Banshee's Veil","Edge of Night","Maw of Malmortius","Death's Dance","Sterak's Gage"].includes(n))) v -= .2;
    return v;
  }
  function order(X, set, boots, sup, head = []){
    const out = head.filter(n => set.includes(n)), left = set.filter(n => !out.includes(n)), k = kitOf(X.me);
    while (left.length) {
      const i = out.length, stage = i < 1 ? 0 : i < 3 ? 1 : 2; let best = null, bs = -1e9;
      for (const n of left) { const o = item(n); let v = sup && AURA[n] ? AURA[n](X) * (n === "Moonstone Renewer" || n === "Echoes of Helia" ? 1.4 : 1) : score(X, i ? [...out, n, boots].filter(Boolean) : [n], stage) * (3000 / gold(n)) ** .0; v -= (gold(n) - 2900) / 9000;
        v += posAdj(X, n, i, sup);
        if (v > bs) { bs = v; best = n; } }
      out.push(best); left.splice(left.indexOf(best), 1);
    }
    return tidyOrder(X, out);
  }
  /* a marksman finishes Infinity Edge by item 3 (item 4 when anti-heal had to come first): crit is what makes every later item work */
  function tidyOrder(X, list, lock = 0){ /* lock: how many items at the front are already bought and stay put */
    const out = [...list], ie = out.indexOf("Infinity Edge");
    /* damage before safety: with anti-heal already in the first three, Infinity Edge goes ahead of an item that only keeps you alive, unless the danger can't wait (X.rush) */
    if (kitOf(X.me).k === "M" && ie === 3 && lock < 3 && !X.rush && M_SAFE.includes(out[2]) && !item(out[2]).crit && out[2] !== "Bloodthirster") { [out[2], out[3]] = [out[3], out[2]]; return out; }
    /* armor pen third, or a danger that can't wait: Infinity Edge goes second, not fourth */
    if (kitOf(X.me).k === "M" && ie === 3 && lock < 2 && (["Lord Dominik's Regards","Mortal Reminder"].includes(out[2]) || X.rush && M_SAFE.includes(out[2]))) { [out[1], out[3]] = [out[3], out[1]]; return out; }
    if (kitOf(X.me).k === "M" && ie > 2) { const want = Math.max(lock, out.slice(0, 3).some(n => ANTIHEAL.includes(n)) ? 3 : 2); if (ie > want) { out.splice(ie, 1); out.splice(want, 0, "Infinity Edge"); } }
    return out;
  }
  /* what one item adds to the finished build, in plain numbers */
  function worth(X, set, boots, n){
    const a = score(X, [...set, boots].filter(Boolean), 2, true), b = score(X, [...set.filter(x => x !== n), boots].filter(Boolean), 2, true);
    return { dmg: Math.round((a.kill / b.kill - 1) * 100), live: Math.round((a.live / b.live - 1) * 100) };
  }
  /* side-by-side numbers for any list of items */
  const rate = (X, names) => score(X, names.filter(n => A.itemMeta[n] || BOOTS[n]), 2, true);
  return { rules, legal, bootsFor, healOf, shieldOf, ANTIHEAL, AH_ALL, STAGE, WIN, posAdj, staged, STW, MELEE_NO, RANGED_NO, SUP, AURA, kitOf, ctx, pure, PURE, isAS, solve, score, rate, worth, order, tidyOrder, item, totals, damage, foeAt, pool, base, FXI, incoming, clear: () => cache.clear() };
})();
function loadKits(j){ FIX = j.it || null; KIT = {}; for (const n in j.c) { const x = j.c[n]; KIT[n] = { k: x[0], u: x[1], r: x[2], t: x[3], cd: x[4], hp: x[5], ul: x[6], as: x[7], oh: x[8], n: x[9], c: x[10], h: x[11] }; } }
