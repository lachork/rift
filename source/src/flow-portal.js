/* ===== Portals: how one place becomes another =====
   Changing tabs, opening a champion, Victory, Defeat and the versus screen are all one move: the seam opens in the world behind the page (flow-world.js) and you come out somewhere else. This file is the part
   that has to do with the page: it lets what is on the screen go quickly, holds still while the page is rebuilt, and brings the new page in over a world that has already changed.
   fx.js asks for one (PORTAL.scene, PORTAL.tab, PORTAL.clash) where it would otherwise slide a panel across. Without a graphics chip all of them return null and the panel slides, so nothing depends on this. */
const PORTAL = (() => {
  const R = document.documentElement, wait = ms => new Promise(r => setTimeout(r, ms)), wrap = document.querySelector(".wrap"); let gone = Date.now() - store.get("rcs.nogate", 0) < 7 * 864e5, owner = 0;
  /* a scene is a film: the bar at the top goes too, and is back as soon as the page is */
  let film = null; const bars = host => { film = host; R.classList.add("w-scene"); const eye = () => { if (film !== host) return; if (host.isConnected) setTimeout(eye, 60); else unbar(); }; eye(); }, unbar = () => { film = null; R.classList.remove("w-scene"); };
  const can = () => !gone && FLOW.lv() === 2 && WORLD.on;
  /* what is on the screen goes (:root.w-go) and comes back (w-in). Whoever asked last owns it, and it always comes back, also when a scene is thrown away half way */
  function go(host){ const me = ++owner; R.classList.remove("w-in"); R.classList.add("w-go"); if (host.closest(".cx")) bars(host); const eye = () => { if (me !== owner) return; if (!host.isConnected) { back(me); return; } setTimeout(eye, 60); }; setTimeout(eye, 60); return me; }
  function back(me, dir = 0){ if (me !== owner || !R.classList.contains("w-go")) return; owner++; R.style.setProperty("--w-d", dir); R.classList.remove("w-go"); if (!AETHER.up) { R.classList.add("w-in"); const o = owner; setTimeout(() => { if (o === owner) R.classList.remove("w-in"); }, 420); } }
  const PLACE = { champ: "hall", counter: "counter", duo: "duo", game: "game", games: "stats" };
  /* a main tab. in(): the page goes and the camera dives; it is resolved once nothing of the old page is left. out(): the new page rises out of the mist while the world is still arriving */
  function tab(want, dir, from){ if (!can() || !PLACE[want]) return null; const e = document.createElement("div"); e.className = "pt-tab"; e.dataset.to = want; document.getElementById("fx").append(e); const me = go(e); WORLD.place(PLACE[want], { kind: "travel", dir, from });
    return { el: e, get alive(){ return e.isConnected; }, in: ms => wait(Math.min(ms, 190)), full(){}, out(ms){ back(me, dir); return wait(ms); }, drop(){ back(me); e.remove(); } }; }
  /* a champion, or how a game ended. The scene's own words and the portrait that was pressed stay above it all; what opens behind them is the world itself */
  function scene(host, img, id, from, cols, glory){ if (!can()) return null; if (glory) return ending(host, id, glory); const me = go(host); WORLD.champ(id, { via: "signature", at: from || null, stage: "page" });
    let n = 0; const lift = () => { if (!host.isConnected) return; /* as soon as the page is there (still unseen) the world comes forward to lie right under it */ if (AETHER.rise()) { if (me === owner) { owner++; R.classList.remove("w-go", "w-in"); } return; } if (n++ < 120) setTimeout(lift, 16); };
    return { get alive(){ return host.isConnected; }, in: ms => { setTimeout(lift, 160); return wait(ms); }, full(){}, out(ms){ unbar(); if (!AETHER.up) back(me); return wait(Math.min(ms, 420)); }, drop(){ back(me); } }; }
  /* Victory and Defeat: the page steps aside, their realm stands in gold light, or the light goes out of it */
  function ending(host, id, glory){ const me = go(host), win = glory > 0; WORLD.champ(id, { via: "fade", stage: "page" }); WORLD.frame({ dim: win ? 0 : .30, zoom: win ? 1.06 : 1.02, floor: { y: .70, amt: .7 }, side: null, blur: 0, shift: { x: innerWidth / 2, y: innerHeight * .36 } }); WORLD.mood({ grade: win ? { sat: 1.1, gain: 1.15, tint: [1.12, 1, .82] } : { sat: .35, gain: .62, tint: [1.15, .82, .86] } }); WORLD.weather(win ? "embers" : "dust", 1);
    setTimeout(() => { if (host.isConnected) { WORLD.light(win ? "#FFD98A" : "#FF3D5A", win ? 1.6 : .8, win ? 1100 : 700); WORLD.play(win ? "world-glory" : "world-fall", { id: null, ms: 2200, a: win ? "#FFD27A" : "#FF3D5A", b: win ? "#7FF5EA" : "#7A3BD8" }); } }, 300);
    let over = false; const end = () => { if (over) return; over = true; unbar(); WORLD.mood(); WORLD.weather(null); WORLD.frame({ dim: null, zoom: null, blur: null, shift: null, floor: { y: innerWidth < 900 ? .34 : .44, amt: .8 }, side: innerWidth < 900 ? null : { x: .30, amt: .55 } }); back(me); dispatchEvent(new CustomEvent("world:arrive", { detail: WORLD.at })); };
    const eye = () => { if (over) return; if (!host.isConnected) end(); else setTimeout(eye, 80); }; setTimeout(eye, 80); return { get alive(){ return host.isConnected; }, in: ms => wait(ms), full(){}, out(ms){ end(); return wait(Math.min(ms, 420)); }, drop: end }; }
  /* the versus screen: the Divide itself, and the two sides grinding against each other along one line of lightning. in() is the clash */
  function clash(host, a, b){ if (!can()) return null; const me = go(host), c = document.createElement("i"); c.className = "pt-war"; host.append(c); WORLD.place("counter", { kind: "fade" }); WORLD.frame({ dim: .25, floor: null, side: null }); const p = { k: 0 }; WORLD.play("world-clash", { id: null, ms: 9000, a, b, params: p });
    let over = false; const end = () => { if (over) return; over = true; p.off = true; unbar(); back(me); WORLD.follow(true); }, eye = () => { if (over) return; if (!host.isConnected) end(); else setTimeout(eye, 80); }; setTimeout(eye, 80);
    return { get alive(){ return host.isConnected; }, in(ms){ p.hit = true; WORLD.light("#FFFFFF", 1.2, 420); WORLD.pulse(innerWidth / 2, innerHeight / 2, 1.5, "#FFF1CC"); return wait(ms); }, full(){}, out(ms){ end(); return wait(ms); }, drop: end }; }

  /* the three little programs those scenes need, in the same kit the champions' signatures use */
  WORLD.sig("world-glory", o => { const k = o.kit; if (o.layer === "back") k.pass("w-glory", `vec4 fx(vec2 p,vec2 uv){vec2 q=p-vec2(0.,.12);float r=length(q),a=atan(q.y,q.x+1e-5),n=nz(vec2(a*.32,uT*.012)).x,m=nz(vec2(a*.9,r*.2-uS*.05)).y;float ray=pow(clamp(n*.6+m*.4,0.,1.),3.)*3.;float up=ez(0.,.18,uP)*(1.-ez(.72,1.,uP));return vec4((uA*ray*exp(-r*2.1)*1.5+uA*exp(-r*6.)*.5)*up*sst(.02,.20,r),0.);}`);
    else k.points("w-gloryp", { n: 260, vert: `void pt(int i,vec4 r,vec4 r2,out vec2 pos,out vec2 size,out float rot,out vec4 col){float t=clamp(uP*1.7-r.w*.5,0.,1.),a=1.5708+(r.x-.5)*2.6,d=(.25+r.y*1.1)*(1.-pow(1.-t,3.));pos=vec2(cos(a),sin(a))*d+vec2(0.,-.18-.55*t*t);size=vec2(.0026+.005*r.z);rot=0.;col=vec4(mix(uA,uB,step(.82,r2.x))*3.5*(1.-t)*step(.001,t)*(.4+.6*sq(sin(uS*9.*r2.y+r.x*30.))),0.);}` }); });
  WORLD.sig("world-fall", o => { if (o.layer === "front") o.kit.pass("w-fall", `vec4 fx(vec2 p,vec2 uv){vec4 n=nz(p*.55+vec2(0.,uS*.03)),m=nz(p*1.7);float v=pow(n.z,18.)*(.4+m.x),g=ez(.0,.25,uP)*(1.-ez(.75,1.,uP)),r=length(p*vec2(.8,1.));return vec4(uA*v*2.2*g*sst(.12,.6,r),0.);}`); });
  WORLD.sig("world-clash", o => { const q = o.params; q.k = q.k || 0; q.g = q.off ? Math.max(0, (q.g == null ? 1 : q.g) - .06) : 1; if (q.hit) q.k += (1 - q.k) * .12; if (o.layer !== "front" || q.g <= 0) return; o.kit.pass("w-clash", `uniform float uHit,uG;vec4 fx(vec2 p,vec2 uv){vec4 n=nz(p*vec2(.45,.62)+vec2(uT*.10,uT*.04)),m=nz(p*vec2(1.3,.8)+vec2(-uT*.26,uT*.09));float s=p.y+((n.x-.5)*.20+(m.y-.5)*.09)*(.35+.65*uHit),b=step(s,0.),l=abs(s),w=.35+.65*uHit;vec3 c=mix(uB,uA,b);float f=nz(p*.5+n.xy*.35+vec2(uT*.05,(b*2.-1.)*-uT*.09)).z;
 vec3 o=c*pow(f,13.)*.75*exp(-l*2.6)+c*exp(-l*9.)*.55*w+mix(c,vec3(1.),.8)*exp(-l*(170.-80.*uHit))*5.*w;float arc=pow(nz(vec2(p.x*.9+uT*.45,p.y*1.5-uT*.35)).z,22.)*exp(-l*6.);o+=mix(c,vec3(1.),.6)*arc*3.*uHit;return vec4(o*uG,0.);}`, { uHit: q.k, uG: q.g }); });

  /* a computer that couldn't keep up with them gets the sliding panels for a week. False if they weren't in use */
  function tire(){ if (gone || !WORLD.on) return false; gone = true; store.set("rcs.nogate", Date.now()); return true; }
  /* the picture and its realm, on the graphics chip before the press is over */
  const ready = (m, id) => { if (id) WORLD.preload(id); };
  return { scene, tab, tire, ready, clash, can };
})();
