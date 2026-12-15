import * as T from "three";
// Progress, position, Euler pitch/yaw/roll, vertical field of view.
export const keys = [
  [0, 0, 2.75, 21, 0.081, 0, 0, 43],
  [0.055, -0.58, 1.87, 13, 0.118, -0.037, -0.023, 51],
  [0.11, 0.27, 2.55, 5, 0.079, 0.043, 0.022, 54],
  [0.17, 0.36, 2.83, -4, 0.057, 0.034, 0.048, 59],
  [0.25, -1.04, 2.4, -11, 0.17, 0.19, -0.045, 53],
  [0.36, 0.63, 4.97, -21, -0.16, -0.24, 0.093, 58],
  [0.47, -0.41, 2.18, -31, 0.16, 0.11, -0.031, 56],
  [0.53, -0.92, 2.6, -39, 0.165, 0.22, -0.132, 63],
  [0.61, -1.66, 4.51, -48, 0.06, -0.26, -0.092, 60],
  [0.68, -0.83, 7.9, -54, -0.61, -1.42, 0.041, 63],
  [0.75, 0.39, 6.2, -48, -0.19, -3.044, 0.108, 55],
  [0.83, 0.16, 4.12, -27, 0.064, -3.17, -0.057, 62],
  [0.9, -0.24, 4.49, 0.6, 0.105, -3.14, 0.027, 62],
  [1, 0, 2.07, 4.4, 0.22, -Math.PI, 0, 54],
];
export function compose(
  camera,
  p,
  x = 0,
  y = 0,
  t = 0,
  v = 0,
  press = 0,
  intro = 0,
) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] < p) i++;
  const a = keys[Math.max(0, i - 1)],
    b = keys[i],
    c = keys[i + 1],
    d = keys[Math.min(keys.length - 1, i + 2)];
  const span = c[0] - b[0],
    u = (p - b[0]) / span;
  const sample = (k) =>
    b[k] +
    (c[k] - b[k]) * u * u * (3 - 2 * u) +
    u *
      (1 - u) *
      span *
      (((1 - u) * (c[k] - a[k])) / (c[0] - a[0]) -
        (u * (d[k] - b[k])) / (d[0] - b[0]));
  const phone = T.MathUtils.smoothstep(1.19 - camera.aspect, 0, 0.77);
  const opening = 1 - T.MathUtils.smoothstep(p, 0.0, 0.131);
  let yaw = sample(5);
  camera.position.set(
    sample(1) + x * 0.51 * Math.cos(yaw),
    sample(2) - 0.15 * y + Math.sin(t * 0.47) * 0.043,
    sample(3) + phone * opening * 4.6 + intro * 3,
  );
  camera.rotation.set(
    sample(4) - y * 0.042 + phone * 0.017,
    yaw - x * 0.044,
    sample(6) + x * 0.008,
    "YXZ",
  );
  camera.fov = sample(7) + v * 4 + press * 2 + phone * (11 - 5 * opening);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
