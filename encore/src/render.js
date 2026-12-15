import * as T from "three";
import { forge, vertex } from "./material";
import { theatre } from "./hall";
import { embroider, shared } from "./silk";
import { compose } from "./route";
const next = () => new Promise((resolve) => requestAnimationFrame(resolve));
const smooth = T.MathUtils.smoothstep;
const post =
  `varying vec2 uv0;uniform float t,p,pull,velocity;uniform vec2 mouse;float sat(float x){return clamp(x,0.,1.);}float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}` +
  `
uniform sampler2D image,depthMap,bloom;
uniform vec2 px;
uniform mat4 unproject,eye;
uniform float entrance;
float distanceAt(vec2 q){return .05/(1.-texture2D(depthMap,q).r*.9996875);}
void main(){
 vec2 v=uv0-.5;
 float r=dot(v,v);
 vec2 uv=uv0+.032*v*r;
 vec3 c=texture2D(image,uv).rgb;
 float d=distanceAt(uv);
 vec4 ray=unproject*vec4(uv*2.-1.,1.,1.);
 vec3 dir=mat3(eye)*ray.xyz;
 float ao=0.;
 vec3 blur=vec3(0.);
 float nearFocus=1.-smoothstep(.44,2.37,d);
 for(int i=0;i<7;i++){
 float j=float(i)+1.;
 vec2 q=vec2(sin(j*2.4),cos(j*2.4))*j*px;
 float delta=(d-distanceAt(uv+q))/max(.33,.07*d);
 ao+=smoothstep(.04,.43,delta)*(1.-smoothstep(.46,1.87,delta));
 blur+=texture2D(image,uv+q*nearFocus-v*velocity*j*.007).rgb;
 }
 vec2 edge=v*r*(.0027+.009*velocity);
 c.r=texture2D(image,uv+edge).r;c.b=texture2D(image,uv-edge).b;
 c=mix(c,blur/7.,sat(nearFocus+velocity*.42));
 c*=1.-ao*.079;
 c+=texture2D(bloom,uv).rgb*.71;
 // Integrate the two follow spots only up to the actual depth at each pixel.
 float haze=0.;
 float jitter=hash(gl_FragCoord.xy);
 if(p<.22||p>.78){
 for(int i=0;i<11;i++){
 vec3 pt=eye[3].xyz+dir*((float(i)+jitter)/11.)*min(36.,d);
 float drop=11.-pt.y;
 float radius=.12+.27*drop;
 float axis=abs(pt.x-mouse.x*.16*drop)-(.84*pt.y-1.48+.61*sin(t*.33));
 float a=dot(vec2(axis,pt.z-pt.y*.67),vec2(axis,pt.z-pt.y*.67));
 haze+=max(0.,1.-a/max(.01,radius*radius))*smoothstep(.04,.84,drop)*smoothstep(-.5,.1,pt.y);
 }
 c+=haze*vec3(1.,.653,.342)*.034*min(1.,d/18.);
 }
 c=pow(max(vec3(0.),(c-.18)*1.053+.18),vec3(.94,.969,.97));
 c*=1.-r*.94;
 c+=.022*(jitter-.5);
 gl_FragColor=vec4(c,1.);
}`;
const flat =
  "varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}";
export async function render(canvas, state) {
  const gl = new T.WebGLRenderer({
    canvas,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    stage = new T.Group(),
    cam = new T.PerspectiveCamera(45, 1, 0.05, 160);
  scene.add(stage);
  scene.background = new T.Color(0.026, 0.014, 0.024);
  const status = state.status;
  status(19, "Tuning the lights");
  const make = (depthBuffer = false) =>
    new T.WebGLRenderTarget(1, 1, { depthBuffer });
  const screen = make(true),
    glow = make(),
    bloom = make();
  screen.depthTexture = new T.DepthTexture(1, 1);
  const data = new Uint8Array(256 * 256 * 4);
  let rand = 1892;
  for (let i = 0; i < data.length; i++)
    data[i] = (rand = (rand * 16807) % 2147483647) % 256;
  const noise = new T.DataTexture(data, 256, 256);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.generateMipmaps = true;
  noise.minFilter = T.LinearMipmapLinearFilter;
  noise.magFilter = T.LinearFilter;
  noise.needsUpdate = true;
  await Promise.all([
    document.fonts.load("500 70px Stage"),
    document.fonts.load("italic 40px Stage"),
    document.fonts.load("700 18px House"),
  ]);
  const u = {},
    V = T.Vector2;
  let narrow = innerWidth / innerHeight < 0.81;
  for (let [k, value] of Object.entries({
    t: 0,
    p: 0,
    pull: 0,
    openStage: 0,
    exposure: 0,
    velocity: 0,
    mouse: new V(),
    px: new V(),
    entrance: 0,
    stitch: embroider(narrow),
    patina: noise,
    eye: cam.matrixWorld,
    unproject: cam.projectionMatrixInverse,
    image: screen.texture,
    depthMap: screen.depthTexture,
    bloom: bloom.texture,
  }))
    u[k] = { value };
  function shader(fragmentShader, vertexShader = vertex, options = {}) {
    return new T.ShaderMaterial({
      uniforms: u,
      fragmentShader,
      vertexShader,
      side: T.DoubleSide,
      ...options,
    });
  }
  function attach(g, m, parent = stage) {
    let o = new T.Mesh(g, m);
    parent.add(o);
    return o;
  }
  let kit = { gl, scene, stage, u, shader, attach, cam };
  Object.assign(kit, forge(kit));
  status(39, "Stitching velvet");
  await next();
  const show = theatre(kit);
  status(64, "Seating the house");
  const dust = new T.BufferGeometry();
  let points = [];
  for (let i = 0; i < 3800; i++)
    points.push(kit.rand() * 23 - 11.5, kit.rand() * 13, kit.rand() * 82 - 57);
  dust.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const sparks = new T.Points(
    dust,
    shader(
      `varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.773,.414,a*(1.-smoothstep(.04,.5,r)));}`,
      `varying float a;uniform float t,pull;uniform vec2 mouse;
 void main(){
 vec3 q=position;
 q.x+=.48*sin(q.y+t*.33)+.6*mouse.x;q.y+=.5*cos(q.z+t*.248)+.71*pull;
 vec4 v=modelViewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(23./-v.z,1.2,13.);
 a=(.21+.18*sin(13.*q.z+t))*smoothstep(0.,2.,-v.z)*(1.-smoothstep(8.,23.,-v.z));
 }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  );
  scene.add(sparks);
  const pass = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const film = shader(post, flat);
  function gaussian(source, step) {
    return shader(
      `varying vec2 uv0;uniform sampler2D source;uniform vec2 px;void main(){
 vec3 c=vec3(0.);
 for(int j=0;j<13;j++){
 float k=float(j);
 vec2 q=vec2(cos(k*2.4),sin(k*2.4))*px*k*${step}.;
 vec3 r=texture2D(source,uv0+q).rgb;
 c+=${step === 1 ? "max(r-.55,vec3(0.))*2." : "r"};
 } gl_FragColor=vec4(c/13.,1.);}`,
      flat,
      { uniforms: { ...u, source: { value: source.texture } } },
    );
  }
  const horizontal = gaussian(screen, 1),
    wide = gaussian(glow, 3);
  const quad = attach(new T.PlaneGeometry(2, 2), film, pass);
  let w,
    h,
    limit = 2020000,
    slow = 0,
    fast = 0;
  function size() {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    cam.aspect = w / h;
    let ratio = Math.min(devicePixelRatio * 1.15, Math.sqrt(limit / w / h), 2);
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    if (narrow !== cam.aspect < 0.81) {
      narrow = !narrow;
      u.stitch.value.dispose();
      u.stitch.value = embroider(narrow);
    }
    let a = canvas.width,
      b = canvas.height;
    u.px.value.set(1 / a, 1 / b);
    screen.setSize(a, b);
    glow.setSize(Math.ceil(a / 4), Math.ceil(b / 4));
    bloom.setSize(Math.ceil(a / 9), Math.ceil(b / 9));
  }
  size();
  addEventListener("resize", size);
  function draw() {
    gl.setRenderTarget(screen);
    gl.render(scene, cam);
    quad.material = horizontal;
    gl.setRenderTarget(glow);
    gl.render(pass, lens);
    quad.material = wide;
    gl.setRenderTarget(bloom);
    gl.render(pass, lens);
    quad.material = film;
    gl.setRenderTarget(null);
    gl.render(pass, lens);
  }
  compose(cam, 0);
  gl.initTexture(u.stitch.value);
  gl.initTexture(noise);
  status(81, "Focusing the spots");
  await gl.compileAsync(scene, cam);
  draw();
  status(100, "Curtain up");
  let prev = performance.now(),
    t = 0,
    p = state.progress,
    x = 0,
    y = 0,
    speed = 0,
    press = 0,
    intro = state.quick ? 0 : 1,
    lastKey = "",
    act = null;
  const start = prev;
  function frame(now) {
    if (state.lost) return;
    requestAnimationFrame(frame);
    if (document.hidden) return;
    let dt = Math.min(0.066, Math.max(0, (now - prev) / 1000));
    prev = now;
    if (state.frozen) { lastKey = ""; return; }
    const still = state.reduce;
    const key = [w, h, state.progress, state.press, !!act].join("/");
    if (still && key === lastKey) return;
    lastKey = still ? key : "";
    if (!still) t += dt;
    let a = still ? 1 : 1 - Math.exp(-dt * 7);
    intro = still || state.quick ? 0 : 1 - smooth((now - start) / 1490, 0, 1);
    let delta = still
      ? state.progress - p
      : T.MathUtils.clamp((state.progress - p) * a, -0.285 * dt, 0.285 * dt);
    p += delta;
    x += ((still ? 0 : state.x) - x) * a;
    y += ((still ? 0 : state.y) - y) * a;
    press += (Number(state.press) - press) * a;
    speed +=
      ((still ? 0 : Math.min(1, (Math.abs(delta) / Math.max(0.001, dt)) * 3)) -
        speed) *
      a;
    u.mouse.value.set(x, y);
    u.t.value = t;
    u.p.value = p;
    u.velocity.value = speed;
    u.pull.value = press;
    u.openStage.value = smooth(p, 0.019, 0.145);
    compose(cam, p, x, y, t, speed, press, intro);
    show(p, t);
    act?.(p, t, x, y, press);
    draw();
    state.tick(p, t, speed, press, gl.info.render);
    if (!still && now - start > 1700) {
      slow = dt > 0.027 ? slow + 1 : Math.max(0, slow - 1);
      fast = dt < 0.019 ? fast + 1 : 0;
      if (slow > 18 && limit > 530000) {
        limit *= 0.74;
        size();
        slow = 0;
      }
      if (fast > 220 && limit < 1950000) {
        limit = Math.min(2020000, limit * 1.17);
        size();
        fast = 0;
      }
    }
  }
  requestAnimationFrame(frame);
  const { build } = await import("./orchestra");
  act = build(kit);
  state.complete = true;
  canvas.dataset.complete = "yes";
}
