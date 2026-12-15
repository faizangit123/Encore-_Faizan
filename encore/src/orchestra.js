import * as T from "three";
import { shared } from "./silk";
import { vertex } from "./material";
import { buildCity } from "./paper";
const tau = 2 * Math.PI;
export function build(kit) {
  const { shader, scene, attach, rand, u, batch } = kit;
  const city = buildCity(kit);
  const pit = new T.Group();
  scene.add(pit);
  const piano = shader(
    shared +
      `
 void main(){
 vec3 n=normalize(norm);
 vec3 v=normalize(cameraPosition-world);
 vec3 r=reflect(-v,n);
 float id=kind.x;
 float led=smoothstep(.7,.97,cos(atan(r.x,r.z)*13.+.41*sin(t)+r.y*6.));
 float band=pow(sat(1.-abs(r.y-.32)),18.);
 float depth=length(world-cameraPosition);
 float ripple=.5+.5*sin(t*1.17+world.y*.4+world.z*.23+world.x*.31);
 vec3 metal=mix(vec3(.057,.12,.21),vec3(.14,.412,.57),ripple);
 metal+=vec3(.68,.924,1.)*(.19*band+.31*led+.28*pow(1.-abs(dot(v,n)),4.));
 vec3 col=metal;
 if(id>.5)col=metal.bgr*vec3(1.21,.71,.54);
 if(id>1.5)col=vec3(.98,.929,.83)*(.27+.427*max(n.y,.0)+metal*.19)*(.96-.17*smoothstep(.41,.49,abs(uv0.x-.5)));
 if(id>2.5)col=vec3(.011,.014,.043)+metal*.16;
 if(id>3.5)col=mix(vec3(.96,.62,.162),vec3(.29,.915,1.),ripple)*(.61+kind.y*.65+pull*.22);
 col*=.9+.19*grain(world.xy*.31);
 col+=vec3(.032,.164,.25)*exp(-abs(world.x-mouse.x*8.)*1.76)*(1.+pull);
 if(id<1.5)col+=vec3(.511,.298,.12)*pow(sat(.5+.5*cos(world.y*1.72+t*.29)),23.)*.59;
 col=mix(col,vec3(.064,.123,.225),smoothstep(3.,39.,depth)*.77);
 gl_FragColor=vec4(col,1.);
 }`,
    vertex,
    { side: T.FrontSide },
  );
  const objects = [];
  function units(geometry, things, m = piano) {
    let inst = new T.InstancedMesh(geometry, m, things.length);
    const dummy = new T.Object3D();
    things.forEach(([x, y, z, w, h, d, id, rot = 0, roll = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, rot, roll, "YXZ");
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      inst.setColorAt(i, new T.Color(id, rand(), rand()));
    });
    inst.frustumCulled = false;
    pit.add(inst);
    return inst;
  }
  let pipes = [],
    crowns = [],
    blocks = [];
  for (let i = 0; i < 117; i++) {
    let a = tau * (0.094 + (0.812 * i) / 116),
      x = Math.sin(a),
      z = Math.cos(a);
    let radius = 13.62 + 0.74 * Math.sin(a * 12);
    let h = 14 + 6.8 * Math.cos(a * 10) + 2.2 * Math.sin(i * 0.84);
    pipes.push([
      x * radius,
      h * 0.5 - 4,
      -49 + radius * z,
      0.64,
      h,
      0.64,
      i % 5 ? 0 : 1,
    ]);
    for (let level of [h - 4.54, h - 4.15, 1.14, 1.76])
      crowns.push([
        x * radius,
        level,
        -49 + radius * z,
        0.573,
        0.086,
        0.573,
        level === 1.14 ? 4 : 1,
      ]);
    blocks.push([
      x * (radius - 0.274),
      h * 0.46 - 3,
      -49 + z * (radius - 0.274),
      0.136,
      h * 0.66,
      0.041,
      3,
      a,
    ]);
    blocks.push([
      x * (radius - 0.32),
      h * 0.46 - 3,
      -49 + z * (radius - 0.32),
      0.024,
      h * 0.63,
      0.021,
      4,
      a,
    ]);
  }
  units(new T.CylinderGeometry(0.5, 0.5, 1, 18), pipes);
  units(new T.CylinderGeometry(0.5, 0.5, 1, 12), crowns);
  units(new T.BoxGeometry(), blocks);
  // Moving manuals curve continuously into the strings.
  const keys = [];
  for (let bank = 0; bank < 3; bank++) {
    for (let i = 0; i < 163; i++) {
      let a = i * 0.033 + bank * 2.09;
      const r = 8.36 - 0.18 * bank + 1.86 * Math.cos(i * 0.038 + bank);
      const y = -3 + i * 0.1 + bank * 1.53;
      if (Math.cos(a) > 0.55 && y > 1 && y < 8) continue;
      const black = i % 7 !== 2 && i % 7 !== 6;
      keys.push([
        r * Math.sin(a),
        y,
        -49 + r * Math.cos(a),
        r * 0.031,
        0.24,
        2.54,
        2,
        a,
      ]);
      if (black)
        keys.push([
          (r + 0.56) * Math.sin(a + 0.017),
          y + 0.17,
          -49 + (r + 0.56) * Math.cos(a + 0.017),
          r * 0.017,
          0.216,
          1.44,
          3,
          a + 0.017,
        ]);
    }
  }
  const keysMat = shader(piano.fragmentShader, vertex, { side: T.FrontSide });
  keysMat.uniforms = u;
  keysMat.vertexShader = vertex.replace(
    "world=(tr*vec4(position,1.)).xyz;",
    `
 float k=float(gl_InstanceID);
 vec3 local=position;
 float d=abs(fract(k*.009-p*5.-t*.089)-.5);
 local.y-=exp(-d*28.)*2.*(local.z-.5);
 world=(tr*vec4(local,1.)).xyz;
 float separation=abs(world.x-mouse.x*8.);
 world.y+=.41*sin(world.z*.4+t*1.39)+.4*exp(-separation)*pull;
 `,
  );
  const ivories = units(new T.BoxGeometry(), keys, keysMat);
  // Resonant strings, individually detuned, with notes propagating up the wire.
  let lines = [],
    phase = [];
  for (let side of [-1, 1])
    for (let i = 0; i < 107; i++)
      for (let j = 0; j < 32; j++)
        for (let k = 0; k < 2; k++) {
          let h = (j + k) / 32;
          lines.push(
            side * (3.45 + 2.26 * Math.sin(i * 0.035 + h * 2.9) + 0.34 * h),
            -0.52 + h * 15,
            -39 - 0.183 * i + 3.4 * h,
          );
          phase.push(i, h);
        }
  let strings = new T.BufferGeometry();
  strings.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
  strings.setAttribute("uv", new T.Float32BufferAttribute(phase, 2));
  const harp = new T.LineSegments(
    strings,
    shader(
      `varying float shine;void main(){gl_FragColor=vec4(mix(vec3(.067,.391,.59),vec3(1.,.76,.34),shine),.23+.67*shine);}`,
      `
 varying float shine;uniform vec2 mouse;uniform float t,pull,p;
 void main(){
 vec3 pt=position;
 float m=abs(uv.x/107.-mouse.x*.5-.5);
 shine=pow(sin(uv.y*6.-uv.x*.046+t*1.34+p*24.)*.5+.5,12.)+.43*exp(-m*17.);
 pt.x+=(.108+.55*pull)*sin(uv.y*11.+uv.x*.07+t*3.42)*shine;
 gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }`,
      { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
    ),
  );
  pit.add(harp);
  // Domed resonating chamber and radial ribs.
  const dome = attach(
    new T.SphereGeometry(28, 92, 72),
    shader(
      shared +
        `
 void main(){
 vec3 q=normalize(norm);
 float d=atan(q.x,q.z);
 float ray=pow(abs(sin(d*26.+q.y*3.+t*.11)),12.);
 vec3 c=mix(vec3(.005,.017,.069),vec3(.087,.45,.72),sat(q.y*.73+.28)*(.72+.29*ray));
 c+=vec3(.073,.329,.493)*ray*.32*grain(uv0*3.);
 c+=vec3(.77,.89,1.)*pow(sat(q.y),15.);
 gl_FragColor=vec4(c,1.);
 }`,
      vertex,
      { side: T.BackSide },
    ),
    pit,
  );
  dome.position.set(0, 1, -49);
  // The back shell opens along the same axis used by the return shot.
  dome.material.fragmentShader = dome.material.fragmentShader.replace(
    "vec3 q=normalize(norm);",
    "vec3 q=normalize(norm);if(q.z>.69)discard;",
  );
  const trim = [];
  for (let j = 0; j < 15; j++)
    trim.push([
      0,
      -0.126 - j * 0.13,
      -49,
      4.36 + j * 1.07,
      0.081,
      4.36 + j * 1.07,
      j % 3 ? 1 : 4,
    ]);
  units(new T.CylinderGeometry(0.5, 0.5, 1, 96), trim);
  const coils = [];
  for (let i = 0; i < 20; i++) {
    let o = attach(
      new T.TorusGeometry(3 + i * 0.41, 0.041, 6, 144),
      piano,
      pit,
    );
    o.position.set(0, 13 + i * 0.357, -49);
    o.rotation.x = Math.PI * 0.5;
    coils.push(o);
  }
  const room = attach(
    new T.CylinderGeometry(38, 38, 39, 116, 1, true),
    shader(
      shared +
        `
 void main(){
 float h=sat(world.y*.061);
 vec3 color=mix(vec3(1.,.834,.489),vec3(.131,.375,.441),h);
 vec2 q=uv0*vec2(8.,2.);
 color*=.8+.29*grain(q);
 gl_FragColor=vec4(color,1.);
 }`,
      vertex,
      { side: T.BackSide },
    ),
    pit,
  );
  room.position.set(0, 0, -12);
  // Scenic backing remains open at both ends.
  room.material.fragmentShader = room.material.fragmentShader.replace(
    "float h=",
    "if(world.z>1.||world.z< -39.)discard;float h=",
  );
  return (p, t, x, y, hold) => {
    city(p, t, x, y, hold);
    pit.visible = p < 0.937 && (p > 0.016 || hold > 0.001);
    ivories.rotation.z = 0.031 * Math.sin(t);
    for (let [i, o] of coils.entries())
      o.rotation.y = Math.sin(0.26 * t + i * 0.21) * 0.13;
  };
}
