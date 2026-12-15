import * as T from "three";
import { hang, shared } from "./silk";
const pi = Math.PI;
export function theatre(kit) {
  const { stage, batch, rand, attach, shader } = kit;
  hang(kit);
  const { put, box, line, finish } = batch(stage);
  const floor = attach(
    new T.PlaneGeometry(38, 72),
    shader(
      shared +
        `
 void main(){
 vec2 q=world.xz;
 float x=abs(q.x),z=q.y;
 vec3 v=normalize(cameraPosition-world);
 float grainy=grain(q*vec2(1.72,.092))*.41+grain(q*.21)*.66;
 float seam=step(.98,fract(q.x*3.));
 vec3 col=vec3(.32,.137,.082)*grainy*(.85-.43*seam);
 float fall=exp(-abs(z-2.)*.58);
 float spot=hot(vec2(x*.13,z*.32));
 col+=vec3(.7,.196,.057)*spot*.65;
 col+=honey*pow(sat(sin(q.x*5.41+grainy*1.2)),7.)*fall*.64;
 if(z>3.){
 col=x<1.11?vec3(.34,.017,.041)*grainy:vec3(.044,.017,.011);
 col+=honey*step(abs(x-1.037),.031)*.43;
 }
 col*=.56+.44*sat(1.-v.y);
 gl_FragColor=vec4(fog(col),1.);
 }`,
    ),
  );
  floor.rotation.x = -pi / 2;
  floor.position.z = -5;
  // Stage apron and staggered stalls curved towards the proscenium.
  for (let j = 0; j < 3; j++) {
    box(
      0,
      -0.068 + j * 0.053,
      2.71 - j * 0.29,
      18.9 - j * 0.13,
      0.081,
      0.69,
      1,
    );
  }
  for (let j = 0; j < 35; j++) {
    let x = (j - 17) * 0.525;
    put("bead", x, 0.14, 1.63, 0.111, 0.105, 0.11, 3);
    put("round", x, 0.058, 1.63, 0.236, 0.115, 0.223);
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 18; j++)
      for (let i = 0; i < 11; i++) {
        let x = s * (1.63 + i * 0.825),
          z = 4.8 + j * 1.21 - x * x * 0.018;
        let y = 0.13 + j * 0.042,
          ang = x * 0.038;
        put("back", x, y + 0.691, z, 0.732, 0.785, 0.174, 2, ang, 0, 0.133);
        put(
          "back",
          x,
          y + 0.674,
          z - 0.051,
          0.79,
          0.861,
          0.157,
          0,
          ang,
          0,
          0.133,
        );
        put(
          "back",
          x,
          y + 0.283,
          z - 0.341,
          0.714,
          0.625,
          0.172,
          2,
          ang,
          0,
          pi * 0.5,
        );
        put(
          "cube",
          x + s * 0.374,
          y + 0.442,
          z - 0.208,
          0.086,
          0.13,
          0.685,
          0,
          ang,
        );
        put("round", x + s * 0.383, y + 0.25, z - 0.19, 0.09, 0.5, 0.104, 1);
        put("bead", x, y + 0.85, z + 0.114, 0.089, 0.055, 0.037, 1, ang);
      }
    // Paired fluted columns, gilded capitals and vertical theatre boxes.
    for (let j = 0; j < 3; j++) {
      let x = s * (9.46 + j * 0.62),
        z = 1 - 0.24 * j;
      put("round", x, 5.41, z, 0.57, 10.8, 0.57, 0);
      for (let k = 0; k < 10; k++) {
        let a = k * pi * 0.2;
        put(
          "round",
          x + 0.263 * Math.sin(a),
          5.31,
          z + 0.263 * Math.cos(a),
          0.072,
          9.86,
          0.072,
          1,
        );
      }
      for (let k = 0; k < 7; k++)
        for (let top of [0, 1]) {
          put(
            "round",
            x,
            top ? 9.98 + k * 0.125 : 0.11 + k * 0.108,
            z,
            0.94 - 0.062 * (top ? 6 - k : k),
            0.114,
            0.94 - 0.062 * (top ? 6 - k : k),
            k % 3 ? 1 : 0,
          );
        }
    }
    for (let j = 0; j < 20; j++)
      put("bead", s * 9.01, 0.42 + j * 0.5, 1.44, 0.107, 0.107, 0.102, 3);
  }
  // Balcony units follow a horseshoe in plan. Local front points into the hall.
  function balcony(x, z, y, angle, width) {
    const at = (l, d) => [
      x + l * Math.cos(angle) + d * Math.sin(angle),
      z - l * Math.sin(angle) + d * Math.cos(angle),
    ];
    function unit(type, l, h, d, w, hei, depth, k, roll = 0) {
      const pt = at(l, d);
      put(type, pt[0], y + h, pt[1], w, hei, depth, k, angle, roll);
    }
    unit("cube", 0, 1.45, -1.69, width + 1, 3.54, 0.23, 0);
    unit("cube", 0, 1.33, -1.51, width * 0.91, 2.44, 0.22, 2);
    unit("cube", 0, 0.31, 0, width + 0.14, 0.77, 0.29, 4);
    for (let h of [-0.202, -0.11, 0.7, 0.811])
      unit("cube", 0, h, 0.04, width + 0.15, 0.067, 0.46, 1);
    unit("cube", 0, 0.88, 0.047, width + 0.18, 0.12, 0.46, 2);
    unit("cube", 0, -0.28, -0.87, width + 0.18, 0.12, 2.18, 0);
    for (let k = -3; k <= 3; k++) {
      let a = (k * width) / 7;
      unit("bead", a, 0.29, 0.186, 0.129, 0.137, 0.071, 1);
      unit("round", a, 0.36, 0.165, 0.029, 0.51, 0.03, 1);
    }
    unit("loop", 0, 0.34, 0.21, 0.47, 0.47, 0.37, 1);
    unit("drop", 0, 0.34, 0.26, 0.196, 0.31, 0.132, 3);
    unit("round", -width * 0.5, 1.92, -0.09, 0.21, 2.81, 0.21, 1);
    for (let j = 0; j < 3; j++) {
      unit(
        "round",
        -width * 0.5,
        1.07 + j * 0.097,
        -0.09,
        0.39 - 0.077 * j,
        0.085,
        0.38,
        1,
      );
      unit(
        "round",
        -width * 0.5,
        3.02 - j * 0.095,
        -0.09,
        0.45 - 0.084 * j,
        0.083,
        0.47,
        1,
      );
    }
    for (let s of [-1, 1]) {
      unit(
        "back",
        s * width * 0.41,
        2.06,
        -0.51,
        0.61,
        2.16,
        0.41,
        2,
        s * -0.16,
      );
      unit(
        "cube",
        s * width * 0.247,
        2.85,
        -0.12,
        width * 0.529,
        0.184,
        0.283,
        1,
        s * -0.329,
      );
    }
    unit("bead", -width * 0.5, 1.87, 0.29, 0.162, 0.31, 0.157, 3);
    unit("round", -width * 0.5, 1.53, 0.29, 0.064, 0.46, 0.064, 1);
  }
  for (let l = 0; l < 4; l++) {
    let y = 1.01 + 3.38 * l;
    for (let side of [-1, 1])
      for (let j = 0; j < 6; j++)
        balcony(side * 11.47, 2.27 + 3.18 * j, y, (-side * pi) / 2, 3.17);
    for (let j = 0; j < 12; j++) {
      let a = ((j - 5.5) * pi) / 12;
      balcony(
        11.47 * Math.sin(a),
        19.48 + 11.47 * Math.cos(a),
        y,
        pi + a,
        3.08,
      );
    }
  }
  for (let s of [-1, 1]) box(s * 12.14, 5.47, 0, 6.23, 11.42, 0.31, 0);
  box(0, 11.31, 0.03, 26, 1.23, 0.69, 4);
  for (let k = 0; k < 3; k++)
    box(0, 10.57 + k * 0.17, 0.81, 24, 0.103, 0.21, 1);
  // Gilded sunburst and pearl settings above the curtains.
  for (let i = -47; i <= 47; i++) {
    let a = (i * pi) / 96;
    let x = Math.sin(a) * 9.51,
      y = 10.54 + Math.cos(a) * 2.42;
    put("bead", x, y, 1.03, 0.154, 0.163, 0.143, i % 3 ? 1 : 3);
    if (i !== 47)
      line(
        [x, y, 1.02],
        [
          9.51 * Math.sin(a + pi / 96),
          10.54 + 2.42 * Math.cos(a + pi / 96),
          1.02,
        ],
        0.073,
      );
    if (i % 2 === 0) line([x, y, 1], [x * 0.98, 10.57, 1], 0.031);
  }
  for (let j = 0; j < 3; j++)
    put("loop", 0, 10.85, 1.25, 1.69 - j * 0.22, 1.69 - j * 0.22, 0.51, 1);
  for (let j = 0; j < 16; j++) {
    let a = (j * pi) / 8;
    put(
      "drop",
      0.47 * Math.sin(a),
      10.85 + 0.47 * Math.cos(a),
      1.39,
      0.18,
      0.731,
      0.174,
      1,
      0,
      -a,
    );
  }
  put("bead", 0, 10.85, 1.43, 0.38, 0.39, 0.21, 3);
  box(0, 15.1, 15, 40, 0.7, 40, 0);
  for (let k = 0; k < 8; k++)
    put(
      "fine",
      0,
      14.57,
      16.7,
      7 + 2.33 * k,
      7 + 2.33 * k,
      8,
      1,
      0,
      0,
      pi * 0.5,
    );
  for (let j = 0; j < 72; j++) {
    let a = (j * pi) / 36;
    line(
      [2.8 * Math.sin(a), 14.6, 16.7 + 2.8 * Math.cos(a)],
      [12 * Math.sin(a), 14.6, 16.7 + 12 * Math.cos(a)],
      0.069,
    );
  }
  finish();
  const chandelier = new T.Group();
  stage.add(chandelier);
  chandelier.position.set(0, 9.74, 16.7);
  const b = batch(chandelier);
  b.put("round", 0, 2.3, 0, 0.16, 5.8, 0.16, 1);
  for (let i = 0; i < 5; i++) {
    let r = 0.54 + i * 0.49,
      h = -1.38 + i * 0.476,
      num = 10 + i * 7;
    b.put("fine", 0, h, 0, 2 * r, 2 * r, 2 * r, 1, 0, 0, pi / 2);
    for (let j = 0; j < num; j++) {
      let a = (2 * pi * j) / num,
        x = r * Math.sin(a),
        z = r * Math.cos(a);
      b.put("drop", x, h - 0.338, z, 0.177, 0.58, 0.177, 7);
      b.put("bead", x, h, z, 0.109, 0.149, 0.109, 3);
      if (i === 4 || i === 2) {
        b.put("round", x, h + 0.212, z, 0.047, 0.41, 0.047, 1);
        b.put("bead", x, h + 0.487, z, 0.116, 0.264, 0.116, 3);
        for (let k = 0; k < 18; k++) {
          let f = k / 18;
          b.put(
            "bead",
            x * (1 - f),
            h + 0.15 + f * f * 3.11,
            z * (1 - f),
            0.075,
            0.117,
            0.075,
            k % 4 ? 7 : 1,
          );
        }
      }
    }
  }
  b.finish();
  return (p, t) => {
    chandelier.rotation.z = 0.016 * Math.sin(t * 0.73);
    chandelier.rotation.y = 0.037 * Math.sin(t * 0.53);
    stage.visible = p < 0.38 || p > 0.646;
  };
}
