import { C } from "../../../scripts/doodle.mjs";
export const seed = 8201;
export default function draw(d) {
  d.person(110, 300, { s: 1.0, mood: "big", arms: "up" });
  d.line(160, 330, 330, 150, { color: C.sky, w: 4 });
  d.line(160, 330, 340, 250, { color: C.blue, w: 9 });
  d.line(160, 330, 330, 350, { color: C.sky, w: 4 });
  d.line(160, 330, 320, 440, { color: C.sky, w: 4 });
  d.star(350, 245, 20, C.yellow);
  d.text(220, 480, "will", { size: 46, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  d.line(450, 380, 760, 260, { color: C.orange, w: 10 });
  d.person(580, 240, { s: 0.9, mood: "happy", legs: "walk" });
  d.arrow(650, 300, 740, 266, { color: C.ink, w: 5 });
  d.text(600, 480, "going to", { size: 46, color: C.blue });
}
