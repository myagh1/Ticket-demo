/** Isometric projection helpers for the lifecycle diagram. Near corners have larger x and y. */

export type Point3 = readonly [x: number, y: number, z: number];

const COS_30 = Math.sqrt(3) / 2;

/** Rounded so the server and the browser always print the same coordinates. */
const round = (value: number) => Math.round(value * 100) / 100;

export function project([x, y, z]: Point3): [number, number] {
  return [round((x - y) * COS_30), round((x + y) / 2 - z)];
}

export const polygon = (...points: Point3[]) =>
  points.map((point) => project(point).join(",")).join(" ");

/** The three visible faces of a box standing at (x, y, z). */
export function boxFaces([x, y, z]: Point3, [w, d, h]: Point3) {
  const top = z + h;
  return {
    top: polygon([x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]),
    left: polygon([x, y + d, top], [x + w, y + d, top], [x + w, y + d, z], [x, y + d, z]),
    right: polygon([x + w, y, top], [x + w, y + d, top], [x + w, y + d, z], [x + w, y, z]),
  };
}
