import { C } from "../../../scripts/doodle.mjs";
export const seed = 8202;
export default function draw(d) {
  d.person(190, 230, { s: 1.1, mood: "big", arms: "down" });
  d.bubble(190, 90, 200, 70, ["行くぞ!"], { tail: [180, 140], size: 30 });
  d.line(110, 400, 270, 400, { color: C.brown, w: 5 });
  d.text(190, 470, "will", { size: 46, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  d.person(590, 240, { s: 1.1, mood: "happy", legs: "walk" });
  d.arrow(650, 200, 760, 200, { color: C.red, w: 7 });
  d.line(470, 400, 770, 400, { color: C.brown, w: 5 });
  d.text(600, 470, "going to", { size: 46, color: C.blue });
}
