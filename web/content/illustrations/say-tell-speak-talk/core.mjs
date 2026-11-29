import { C } from "../../../scripts/doodle.mjs";
export const seed = 8401;
export default function draw(d) {
  // say
  d.person(60, 230, { s: 0.6, mood: "happy" });
  d.star(140, 160, 22, C.yellow);
  d.text(100, 470, "say", { size: 40, color: C.blue });
  d.line(200, 60, 200, 460, { color: C.gray, w: 3 });
  // tell
  d.person(240, 230, { s: 0.6, mood: "happy" });
  d.arrow(270, 200, 340, 200, { color: C.red, w: 6 });
  d.person(365, 230, { s: 0.6, mood: "big" });
  d.heart(365, 280, 14, C.red);
  d.text(300, 470, "tell", { size: 40, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  // speak
  d.circle(500, 150, 55, { color: C.green, w: 5, fill: "#E7F5E7" });
  d.line(445, 150, 555, 150, { color: C.green, w: 3 });
  d.line(500, 95, 500, 205, { color: C.green, w: 3 });
  d.person(500, 320, { s: 0.55, mood: "happy", arms: "up" });
  d.line(500, 260, 500, 210, { color: C.green, w: 4 });
  d.text(500, 470, "speak", { size: 40, color: C.blue });
  d.line(600, 60, 600, 460, { color: C.gray, w: 3 });
  // talk
  d.person(640, 250, { s: 0.55, mood: "happy", dir: 1 });
  d.person(760, 250, { s: 0.55, mood: "happy", dir: -1 });
  d.curve([[665, 190], [685, 170], [705, 190], [725, 170], [740, 190]], { color: C.purple, w: 5 });
  d.curve([[665, 215], [685, 235], [705, 215], [725, 235], [740, 215]], { color: C.orange, w: 5 });
  d.text(700, 470, "talk", { size: 40, color: C.blue });
}
