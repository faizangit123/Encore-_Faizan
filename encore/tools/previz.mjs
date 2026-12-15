import { compose, keys } from "../src/route.js";
import * as T from "three";
import sharp from "sharp";
let camera = new T.PerspectiveCamera(50, 1.8, 0.05, 110),
  V = (...v) => new T.Vector3(...v);
let sheet =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="471">';
for (let [i, p] of [
  0, 0.078, 0.14, 0.25, 0.36, 0.47, 0.61, 0.68, 0.75, 0.83, 0.91, 1,
].entries()) {
  compose(camera, p);
  let lines = [];
  function box(x, y, z, w, h, d, color) {
    let g = new T.EdgesGeometry(new T.BoxGeometry(w, h, d).translate(x, y, z));
    let v = g.attributes.position;
    for (let j = 0; j < v.count; j += 2) {
      let a = V().fromBufferAttribute(v, j).project(camera),
        b = V()
          .fromBufferAttribute(v, j + 1)
          .project(camera);
      if (Math.max(a.z, b.z) < 1 && Math.min(a.z, b.z) > 0)
        lines.push(
          '<path stroke="' +
            color +
            '" d="M' +
            (a.x + 1) * 140 +
            " " +
            (1 - a.y) * 78 +
            " L" +
            (b.x + 1) * 140 +
            " " +
            (1 - b.y) * 78 +
            '"/>',
        );
    }
  }
  for (let s of [-1, 1]) {
    box(10 * s, 5, 0, 2, 12, 2, "#ffb46b");
    box(
      (5 + Math.min(4, p * 40)) * s,
      5,
      0,
      10 - Math.min(8, p * 80),
      10,
      0.12,
      "#ce3040",
    );
    for (let z = 5; z <= 25; z += 2) box(5 * s, 0, z, 7, 0.93, 0.74, "#713e45");
    for (let z = -10; z >= -38; z -= 4)
      box(7 * s, 4, z, 6, 8 + Math.sin(z) * 4, 2, "#cfa");
    for (let z = -40; z >= -60; z -= 3) box(s * 8, 5, z, 2, 12, 1, "#79adce");
    box(0, 5, 30, 22, 10, 1, "#fe8");
  }
  sheet +=
    '<svg x="' +
    (i % 4) * 280 +
    '" y="' +
    Math.floor(i / 4) * 157 +
    '" width="280" height="156"><rect width="280" height="156" fill="#0e0d11"/><g fill="none" stroke-width=".46">' +
    lines.join("") +
    '</g><text x="8" y="18" fill="white" font-size="12">' +
    Math.round(p * 100) +
    "%</text></svg>";
}
await sharp(Buffer.from(sheet + "</svg>"))
  .jpeg({ quality: 94 })
  .toFile("proof/blocking.jpg");
