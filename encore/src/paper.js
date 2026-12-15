import * as T from "three";
import { shared } from "./silk";
const tau = 2 * Math.PI;
// Local coordinates stay on the folded surfaces. The paper grain follows the hinges.
const card =
  shared +
  `
void main(){
 vec3 n=normalize(norm),v=normalize(cameraPosition-world);
 float id=kind.x;
 vec2 q=uv0;
 float grainy=grain(q*4.17+kind.y)*.21+hash(gl_FragCoord.xy)*.054;
 float i=kind.y;
 float x=world.x,y=world.y,z=world.z;
 float sun=sat(dot(n,normalize(vec3(-.53,.91,-.38))));
 float fringe=pow(1.-abs(dot(n,v)),3.);
 float fiber=.83+grainy;
 float fine=1.-smoothstep(.012,.05,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));
 float ao=.44+.56*smoothstep(.0,3.,y);
 vec3 cream=mix(vec3(.89,.57,.293),vec3(1.,.904,.71),i);
 vec3 blue=vec3(.076,.201,.205)*(.51+kind.z*.77);
 vec3 material=cream;
 if(id>.5)material=blue;
 if(id>1.5)material=vec3(.81,.27,.087);
 if(id>2.5)material=vec3(1.,.752,.387);
 if(id>3.5){
 if(abs(norm.z)>.72)q=vec2(q.x+.5,q.y+.5);float edge=step(.37,abs(q.x-.5))+step(.42,abs(q.y-.5));
 float mullion=step(abs(q.x-.5),.033)+step(abs(q.y-.56),.017);
 material=mix(mix(blue*.56,vec3(1.44,1.12,.526),step(.66,i)),cream*.79,sat(edge+mullion));
 }
 float shafts=sq(.5+.5*sin(.84*x+z*.37-y*.69+t*.29));
 float pool=.27+.81*hot(vec2(x*.094,(z+24.)*.047));
 vec3 c=material*fiber*(vec3(.29,.36,.4)+vec3(1.,.746,.456)*(.19+.56*sun+.13*shafts))*ao;
 c*=1.-.16*fine;
 c+=honey*.061*fringe;
 if(id>4.5){
 c=vec3(.87,.72,.49)*(.83+.16*grainy);
 vec2 f=fract(q*vec2(1.,13.));
 c*=1.-.7*step(f.y,.127)*step(.06,q.x)*step(q.x,.91)*step(.15,hash(floor(q*vec2(72.,13.))));
 }
 if(id<4.5){
 float self=1.-.25*exp(-fract((y+.09)/1.37)*14.);
 c*=self*(.8+.21*smoothstep(2.,7.,y));
 c+=vec3(.263,.084,.023)*pow(sat(1.-abs(x)*.11),2.)*sat(.68+.24*sin(y*.62+t*.33));
 }
 float d=distance(cameraPosition,world);
 c=mix(c,vec3(.95,.683,.399),smoothstep(4.,49.,d)*.67);
 gl_FragColor=vec4(c,1.);
}`;
function clockFace() {
  let page = document.createElement("canvas");
  page.width = page.height = 1024;
  let c = page.getContext("2d");
  c.translate(512, 512);
  c.fillStyle = "#ffe4a4";
  c.fillRect(-512, -512, 1024, 1024);
  c.strokeStyle = c.fillStyle = "#492416";
  c.textAlign = "center";
  c.font = "500 73px Stage";
  for (let i = 0; i < 240; i++) {
    let k = i % 20 ? (i % 5 ? 12 : 23) : 36;
    c.fillRect(-1.6, -471, 3.2, k);
    if (i % 20 === 0)
      c.fillText(
        [
          "XII",
          "I",
          "II",
          "III",
          "IV",
          "V",
          "VI",
          "VII",
          "VIII",
          "IX",
          "X",
          "XI",
        ][i / 20],
        0,
        -349,
      );
    c.rotate(tau / 240);
  }
  for (let r of [484, 478, 339, 333, 251, 189, 85, 76]) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
  }
  for (let j = 0; j < 68; j++) {
    c.beginPath();
    c.ellipse(0, -195, 24, 131, 0, 0, tau);
    c.stroke();
    c.rotate(tau / 68);
  }
  return new T.CanvasTexture(page);
}
export function buildCity(kit) {
  const { scene, attach, shader, rand, batch, u } = kit;
  const city = new T.Group();
  scene.add(city);
  const stages = [];
  const material = shader(card, undefined, { side: T.FrontSide });
  const arch = new T.Shape();
  arch.moveTo(-0.5, -0.5);
  arch.lineTo(0.5, -0.5);
  arch.lineTo(0.5, 0.2);
  arch.bezierCurveTo(0.49, 0.58, -0.49, 0.58, -0.5, 0.2);
  arch.closePath();
  const shapes = [
    new T.BoxGeometry(),
    new T.ConeGeometry(0.5, 1, 10),
    new T.SphereGeometry(0.5, 18, 10, 0, tau, 0, Math.PI / 2),
    new T.CylinderGeometry(0.5, 0.5, 1, 16),
    new T.ExtrudeGeometry(arch, {
      depth: 0.94,
      bevelEnabled: false,
      curveSegments: 4,
    }),
  ];
  for (let i = 0; i < 12; i++)
    for (let side of [-1, 1]) {
      let parent = new T.Group();
      city.add(parent);
      parent.position.set(side * 3.07, 0, -6 - i * 3.06);
      let parts = shapes.map(() => []),
        tmp = new T.Object3D();
      function place(x, y, z, w, h, d, id = 0, shape = 0, angle = 0) {
        tmp.position.set(side * x, y, z);
        tmp.scale.set(w, h, d);
        tmp.rotation.set(0, 0, angle * side);
        tmp.updateMatrix();
        parts[shape].push([
          tmp.matrix.clone(),
          new T.Color(id, rand(), rand()),
        ]);
      }
      for (let j = 0; j < 4; j++) {
        let x = j * 3.03 + 1.53,
          z = rand() * 0.41,
          w = 2.67 + 0.36 * rand(),
          floors = 3 + Math.floor(rand() * 4) + j;
        let height = floors * 1.37 + 0.23;
        let k = rand() > 0.43 ? 0 : 1;
        place(x, height * 0.5, z, w, height, 2.63, k);
        place(x, height + 0.54, z, w * 1.063, 1.36, 2.7, 1, 1);
        if ((i + j) % 3 === 0) {
          place(x, height + 0.54, z, 1.8, 1.63, 1.8, 0, 3);
          place(x, height + 1.34, z, 1.93, 2.3, 1.94, 2, 2);
          place(x, height + 2.69, z, 0.112, 1.27, 0.112, 1);
          place(x, height + 3.28, z, 0.28, 0.27, 0.27, 3, 3);
        }
        place(x - 0.95, height + 0.62, z + 0.59, 0.32, 1.76, 0.53, 2);
        for (let a = 0; a < floors; a++) {
          if (i === 11 || j === 0) {
            for (let c = -1; c <= 1; c++) {
              place(
                x + c * w * 0.293,
                a * 1.37 + 0.674,
                z - 1.425,
                w * 0.206,
                0.93,
                0.096,
                4,
                4,
              );
              place(
                x + c * w * 0.293,
                a * 1.37 + 0.22,
                z - 1.45,
                w * 0.247,
                0.086,
                0.14,
                0,
              );
            }
          }

          const y = a * 1.37;
          place(x, y + 1.34, z, w + 0.19, 0.083, 2.77, 0);
          place(x, y + 1.253, z, w + 0.149, 0.039, 2.81, 1);
          for (let b = -1; b <= 1; b++) {
            place(
              x + b * w * 0.293,
              y + 0.674,
              z + 1.339,
              w * 0.206,
              0.93,
              0.096,
              4,
              4,
            );
            place(
              x + b * w * 0.293,
              y + 0.22,
              z + 1.47,
              w * 0.243,
              0.086,
              0.14,
              0,
            );
            if (j === 0) {
              place(
                x - w * 0.504,
                y + 0.657,
                z + b * 0.786,
                0.072,
                0.92,
                0.49,
                4,
              );
              place(
                x - w * 0.534,
                y + 0.206,
                z + b * 0.786,
                0.131,
                0.08,
                0.59,
                0,
              );
            }
          }
        }
        if (j === 0) {
          for (let k = 0; k < 8; k++)
            place(
              -0.151,
              1.91,
              0.171 + k * 0.152,
              0.98,
              0.09,
              0.15,
              k % 2 ? 0 : 2,
              0,
              0.22,
            );
          place(-0.12, 1.73, 0.713, 0.095, 0.107, 1.6, 1);
        }
      }
      parts.forEach((items, j) => {
        if (!items.length) return;
        let m = new T.InstancedMesh(shapes[j], material, items.length);
        items.forEach(([a, c], k) => {
          m.setMatrixAt(k, a);
          m.setColorAt(k, c);
        });
        parent.add(m);
      });
      stages.push([parent, i, side]);
    }
  // The sets are supported by transverse hinges, with the clock carried on a fly bar.
  let clock = new T.Group();
  city.add(clock);
  clock.position.set(0, 7.16, -38.6);
  let tex = clockFace();
  const dial = attach(
    new T.CircleGeometry(7.1, 142),
    shader(
      shared +
        `
 uniform sampler2D face;
 void main(){
 vec3 c=texture2D(face,uv0).rgb*(.59+.18*grain(uv0));
 c+=honey*.074*hot(uv0-.5);
 gl_FragColor=vec4(c,1.);}`,
      undefined,
      { uniforms: { ...u, face: { value: tex } } },
    ),
    clock,
  );
  const b = batch(clock);
  for (let k = 0; k < 4; k++)
    b.put(
      "fine",
      0,
      0,
      0.11 + k * 0.03,
      14.1 + k * 0.28,
      14.1 + k * 0.28,
      14,
      1,
    );
  b.put("bead", 0, 0, 0.46, 0.84, 0.84, 0.39, 1);
  b.finish();
  let hands = [3.87, 5.91].map((h, i) => {
    const g = new T.Group();
    clock.add(g);
    g.position.z = 0.22 + i * 0.11;
    let b = batch(g);
    b.box(0, h * 0.41, 0, 0.136, h, 0.077, 6);
    b.put("drop", 0, h * 0.8, 0, 0.43, h * 0.48, 0.12, 6);
    b.finish();
    return g;
  });
  // Folded paper clouds and scoring paper rotating about the stage in a vortex.
  let paper = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 8, 9),
    shader(
      card,
      shared +
        `
 void main(){
 float id=float(gl_InstanceID);
 float radius=2.48+1.36*sin(id*44.21)+pull*1.68;
 float a=id*143.5+t*.36+p*6.;
 vec3 q=position;
 q.z=.24*sin(q.x*4.+q.y*2.+id+t*2.);
 q*=.28+.23*sin(id*7.);
 q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
 q.yz=mat2(cos(2.*a),-sin(2.*a),sin(2.*a),cos(2.*a))*q.yz;
 q+=vec3(radius*cos(a),4.84+radius*sin(a),-5.-id*.13+.41*sin(a));
 q.x+=.71*sin(id*.033+2.*p)+mouse.x;
 world=q;uv0=uv;norm=vec3(0.,0.,1.);kind=vec3(5.);
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
 }`,
    ),
    255,
  );
  paper.frustumCulled = false;
  city.add(paper);
  // Curved lanes of printed ivory and black inlaid chevrons.
  // The exposed fly tower curves into a barrel vault. Each truss is a separate spatial rib.
  const gantry = batch(city);
  const at = (i, z) => [
    15.9 * Math.sin((i * Math.PI) / 32),
    5.32 + 11.24 * Math.cos((i * Math.PI) / 32),
    z,
  ];
  for (let i = -17; i <= 17; i++) {
    let a = at(i, -1),
      b = at(i, -42);
    gantry.line(a, b, 0.053, i % 4 ? 6 : 1);
  }
  for (let j = 0; j < 9; j++) {
    const z = -2 - j * 4.35;
    for (let i = -17; i < 17; i++) {
      let a = at(i, z),
        b = at(i + 1, z);
      gantry.line(a, b, 0.134, 1);
      gantry.line(at(i, z - 0.47), at(i + 1, z - 0.47), 0.097, 6);
      gantry.line(a, at(i + 1, z - 0.47), 0.043, 1);
      if (i % 2 === 0)
        gantry.put("bead", a[0], a[1] - 0.11, z, 0.124, 0.157, 0.143, 3);
    }
    for (let s of [-1, 1]) {
      let [x, h] = at(12 * s, z);
      gantry.box(x, 3.8, z, 0.29, 13.7, 0.29, 4);
      gantry.box(9.84 * s, 5.62, z, 0.038, 15, 0.04, 1);
      gantry.put("loop", 9.84 * s, 11.7, z, 1.33, 1.33, 1.16, 1);
      gantry.put("drop", 9.84 * s, 1.78, z, 0.27, 1.38, 0.35, 1);
    }
  }
  gantry.finish();
  const canopy = attach(
    new T.CylinderGeometry(16.22, 16.22, 42, 80, 1, true),
    shader(
      shared +
        `
 void main(){
 vec2 q=vec2(atan(world.x,(world.y-5.32)*1.43)*10.186,(-world.z-2.)/4.35);
 vec2 grid=abs(fract(q)-.5);
 float tile=grain((floor(q)+.5)/256.);
 float cut=grid.x+grid.y;
 float gleam=exp(-abs(cut-.384)*68.);
 float arc=sat((world.y+1.)*.056);
 vec3 amber=vec3(.524,.17,.058);
 vec3 blue=vec3(.041,.212,.31);
 vec3 c=mix(amber,blue,smoothstep(0.,.72,arc)*.88);
 c*=.21+.63*tile+.22*grain(uv0*3.);
 c+=vec3(.88,.49,.116)*(.31*gleam+smoothstep(.65,.79,cut)*.43);
 c*=.78+.22*sin(t*.38+q.y*.73+q.x*.17);
 gl_FragColor=vec4(c,1.);
 }`,
      undefined,
      { side: T.BackSide },
    ),
    city,
  );
  canopy.rotation.x = Math.PI / 2;
  canopy.scale.z = 0.706;
  canopy.position.set(0, 5.32, -21);
  let planks = batch(city);
  for (let i = 0; i < 89; i++) {
    let z = -2.92 - i * 0.417;
    planks.box(0, 0.019, z, 6.96, 0.036, 0.411, i % 7 ? 5 : 1);
    for (let s of [-1, 1]) planks.box(s * 2.65, 0.051, z, 0.08, 0.05, 0.411, 6);
  }
  planks.finish();
  return (p, t, x, y, hold) => {
    city.visible = p < 0.916 && (p > 0.016 || hold > 0.001);
    clock.position.y = 7.16 + 19.6 * T.MathUtils.smoothstep(p, 0.39, 0.527);
    hands[0].rotation.z = -0.91 - p * 4.5 - hold * 0.8;
    hands[1].rotation.z = 2.15 - p * 23 - t * 0.093 - hold * 4.21;
    for (let [g, i, s] of stages) {
      const open = T.MathUtils.smoothstep(
        p,
        0.04 + i * 0.018,
        0.153 + i * 0.019,
      );
      const close = T.MathUtils.smoothstep(
        p,
        0.661 + i * 0.005,
        0.866 + i * 0.003,
      );
      g.rotation.z =
        -s *
        (1.47 * (1 - open) +
          0.75 * close +
          0.065 * hold +
          0.006 * Math.sin(t + i));
      g.position.y = -0.24 + 0.22 * Math.sin(i * 2.7) - 0.61 * close;
    }
  };
}
