/* The opening's living picture: the same world in its first second, dark water, mist, and the seam that tears open onto it. It runs in a worker with its own canvas (OffscreenCanvas), because the page is busiest exactly then: app.js is being read and 173 champions are being laid out, and
   nothing that happens there may drop a frame here. intro.js starts it and keeps the words and the sigil in ordinary CSS above it; without a graphics chip or OffscreenCanvas the CSS opening plays alone.
   Seconds on its clock: 0 light falls inwards, .60 the sigil lands and the water answers, .92 the cut, 1.86 the seam runs from top to bottom and tears open. __LIB__ is GLX.LIB from flow-aether.js */
const FRAG = `precision highp float;
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
uniform vec2 uR;uniform float uT,uO;
float streaks(float ang,float r,float n,float t,float dir){float a=ang*n/6.2832,k=floor(a),h=h1(vec2(k,n)),f=abs(fract(a)-.5);float z=fract(log(r+.05)*.42*1.+h*7.-dir*t*(.7+h*.9));return sst(.30,.0,f)*sst(.80,.985,z)*sst(1.,.985,z)*step(.45,h)*sst(.04,.35,r);}
void main(){
 vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y,big=max(asp,1.),T=uT;vec2 p=(uv-.5)*vec2(asp,1.),q=p-vec2(0.,.06);float r=length(q),ang=atan(q.y,q.x);
 float across=p.x+p.y*.06,along=p.y; /* the seam stands upright, slightly bent, like the one it opens onto */
 float e=T-.60,hit=step(0.,e)*exp(-max(e,0.)*2.6),lit=sst(.55,1.5,T);
 float wr=max(e,0.)*(1.75-.35*e),wave=step(0.,e)*exp(-sq((r-wr)*7.))*exp(-e*1.1),e2=T-.92,wr2=max(e2,0.)*1.5,wave2=step(0.,e2)*exp(-sq((r-wr2)*9.))*exp(-e2*1.5);
 vec2 g=q-normalize(q+1e-4)*(wave*.05+wave2*.03);
 float swirl=1.4*exp(-r*2.2)*sst(0.,1.6,T);vec2 sw=mat2(cos(swirl),-sin(swirl),sin(swirl),cos(swirl))*g;
 float n1=fbm(sw*1.6+vec2(T*.10,-T*.07)),n2=fbm(sw*2.3+n1*2.+vec2(-T*.16,T*.12)),n3=fbm(sw*1.3-n1*1.4+vec2(T*.08,3.+T*.1));
 vec3 teal=vec3(.07,.86,.80),viol=vec3(.46,.33,1.),gold=vec3(.93,.77,.46);
 vec3 col=mix(vec3(.003,.010,.026),vec3(.016,.050,.115),exp(-r*1.7)*(.35+.65*lit));
 float side=sst(-.7,.7,across/big*2.2);
 col+=lit*(mix(teal,viol,side)*sst(.36,.9,n2)*.42+mix(viol,teal,side)*sst(.42,.9,n3)*.24)*sst(.10,.9,r);
 col+=lit*mix(teal,viol,side)*pow(1.-abs(2.*n2-1.),16.)*.55*sst(.12,.8,r);
 col+=(gold*.5+teal*.25)*exp(-r*5.5)*(.15+.45*lit+hit*1.1);
 float rays=pow(.5+.5*sin(ang*9.+fbm(q/(r+1e-3)*1.6+T*.35)*7.),3.);col+=gold*rays*exp(-r*2.6)*(hit*.8+.05*lit);
 float hz=-.17,wd=hz-g.y;if(wd>0.){float z=1./(wd+.035);vec2 wp=vec2(g.x*z*.55,z*.55+T*.25);float a1=fbm(wp*2.2+vec2(0.,T*.3)),rp=pow(1.-abs(2.*fbm(wp*vec2(1.6,4.2)-vec2(T*.12,-T*.2))-1.),9.),ray=exp(-sq(p.x*(6.-9.*wd)));col=mix(col,col*.42,sst(0.,.04,wd));
  col+=(teal*.55+gold*.18)*rp*ray*(.10+.75*lit+hit*1.5)*(.35+a1)+(teal*wave*1.3+gold*wave2*1.1)*rp*.9;} /* still black water: the light stands in it, and every hit runs across it */
 col+=teal*exp(-abs(g.y-hz)*70.)*.10*lit*exp(-abs(p.x)*2.2)+(teal*wave*.22+gold*wave2*.18)*sst(.2,.9,n2);
 float fall=sst(.02,.20,T)*(1.-sst(.50,.64,T)),burst=step(0.,e)*exp(-max(e,0.)*1.7);
 col+=(streaks(ang,r,150.,T,-1.)*teal+streaks(ang+1.,r,90.,T,-1.)*gold)*fall*1.5;col+=(streaks(ang,r,170.,T,1.)*teal+streaks(ang+2.,r,110.,T*1.2,1.)*gold)*burst*1.3;
 for(int i=0;i<2;i++){float k=float(i),s=6.+k*5.;vec2 m=q*s;m.y-=T*(.35+k*.3);m.x+=sin(T*.4+floor(m.y)*2.)*.3;vec2 c=floor(m),f=fract(m)-.5;float z=h1(c+k*9.);if(z>.62)col+=mix(gold,teal,step(.8,z))*sst(.07,0.,length(f-(vec2(h1(c+3.),h1(c+5.))-.5)*.6))*lit*.8;}
 float cut=exp(-pow(abs(dot(q,normalize(vec2(-1.,1.))))*70.,1.2))*sst(.9,.0,abs(dot(q,normalize(vec2(1.,1.))))/(.05+max(e2,0.)*2.6))*step(0.,e2)*exp(-max(e2,0.)*4.5);col+=mix(teal,vec3(1.),.6)*cut*1.6;
 float jag=(fbm(vec2(along*2.2,T*.8))-.5)*.16+(fbm(vec2(along*9.,T*1.6))-.5)*.035,seam=abs(across+jag),reach=sst(0.,.10,sst(0.,1.,(T-1.84)/.24)*1.2-(.5-along));
 float pre=reach*step(1.86,T);col+=(teal*exp(-seam*22.)*.9+mix(teal,vec3(1.),.85)*exp(-seam*150.)*1.6)*pre;col*=1.-.35*sst(.5,1.2,r/big*1.4);
 float a=1.;
 if(uO>0.){float w=seam-uO*uO*(.70+.12*big);a=sst(0.,.008,w);float gl=exp(-max(w,0.)*11.),core=exp(-max(w,0.)*75.);col+=teal*gl*.9+gold*exp(-max(w,0.)*4.5)*.28+mix(teal,vec3(1.),.8)*core*1.3;float halo=exp(-max(-w,0.)*16.)*.5*(1.-a);col=mix(teal,col,a);a=max(a,halo);a*=1.-sst(.93,1.,uO);}
 col+=(h1(gl_FragCoord.xy+T)-.5)/220.;col=clamp(col,0.,1.);gl_FragColor=vec4(col*a,a);
}`;
let skipAt = 0;
/* how many pixels this computer can draw in time is found out before anybody sees anything: a few pictures are drawn small and timed (reading one pixel back waits until the chip is done), and the size follows from that. While it
   plays it keeps timing itself; the first late pictures make it smaller at once, during the dark beginning, where nobody can see it. If even the smallest is too slow it says "no" and the drawn opening goes on instead.
   GOAL: milliseconds one picture may take, about half of a 60 Hz beat, so the page and a slower moment fit beside it */
const GOAL = 7, FLOOR = 1.6e5;
onmessage = e => { if (e.data === "skip") { skipAt = skipAt || performance.timeOrigin + performance.now(); return; } try { go(e.data); } catch { postMessage("no"); } };
function go({ cv, w, h, t0, slow = 1, cap = 6e5, drag = null, sure = false }){
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" }); if (!gl) { postMessage("no"); return; }
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { postMessage("no"); console.warn("stage", gl.getShaderInfoLog(gl.getAttachedShaders(P)[1])); return; } gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(P, n), uR = U("uR"), uT = U("uT"), uO = U("uO"), one = new Uint8Array(4), full = w * h; let px = 0;
  const size = n => { px = Math.max(Math.min(n, cap, full), Math.min(FLOOR, full)); const k = Math.sqrt(px / full); cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); };
  const pic = (t, o) => { gl.uniform1f(uT, t); gl.uniform1f(uO, o); gl.drawArrays(gl.TRIANGLES, 0, 3); }, frame = { n: 0 }, wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one), timed = (t, o) => { const s = performance.now(); pic(t, o); wait(); return drag ? (frame.n < drag.from ? drag.per : drag.then) * px / 1e6 : performance.now() - s; }; /* drag: tests pretend to be another computer (ms for a million pixels, and from which picture on it gets slower). sure: drawn on purpose without a chip, so it never gives up */
  size(2.4e5); timed(1.2, 0); /* the first one also makes the program ready */ let ms = Math.min(timed(1.2, 0), timed(1.3, 0)); size(px * GOAL * .8 / Math.max(ms, .05)); if (px > 3.6e5) { ms = timed(1.3, 0); if (ms > GOAL) size(px * GOAL * .8 / ms); }
  if (!sure && px <= FLOOR * 1.01 && timed(1.3, 0) > 30) { postMessage("no"); return; } gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  let up = false, last = 0, n = 0, beat = 40, late = 0, cool = 0, at = 0, most = px, worst = 0, sum = 0, m = 0;
  const draw = () => { const real = performance.now(), now = performance.timeOrigin + real, t = (now - t0) / 1000 / slow, o = skipAt ? (now - skipAt) / 340 / slow : (t - 2.08) / .8, d = last ? real - last : 0; last = real; frame.n = ++n;
    /* beat: the screen's own rhythm (8 ms on a fast one, 33 on a Mac saving power), so only what comes later than that counts as late */ if (d > 4 && n > 2) { beat = Math.min(beat, d); if (d > Math.max(beat * 1.5, 21)) late++; }
    const look = n < 7 || late >= 2 || n % 24 === 0; let c = 0; if (look) { c = timed(skipAt ? Math.max(t, 1.9) : t, Math.max(0, Math.min(1, o))); sum += c; m++; } else { pic(skipAt ? Math.max(t, 1.9) : t, Math.max(0, Math.min(1, o))); }
    if (!up) { up = true; postMessage("up"); }
    if (look && n > cool) { if (c > GOAL * 1.6 && px > FLOOR * 1.01) { size(px * Math.max(.3, GOAL * .8 / c)); pic(t, Math.max(0, Math.min(1, o))); cool = n + 2; late = 0; at++; worst = 0; } else if (!sure && c > 26 && px <= FLOOR * 1.01 && t < 1.7 && !skipAt) { late = 2; /* look again at the very next one */ worst += c > 50 ? 2 : 1; if (worst >= 3) { postMessage("no"); return; } } else if (c <= GOAL * 1.6) late = 0; }
    if (o < 1) requestAnimationFrame(draw); else postMessage({ px, most, ms: sum / Math.max(1, m), steps: at }); };
  requestAnimationFrame(draw);
}
