import { C } from "../../../scripts/doodle.mjs";
export const seed = 8501;
function umbrella(d, x, y, color, s = 1) {
  d.curve([[x - 40 * s, y], [x, y - 40 * s], [x + 40 * s, y]], { color, w: 6 });
  d.line(x - 40 * s, y, x + 40 * s, y, { color, w: 5 });
  d.line(x, y, x, y + 60 * s, { color: C.ink, w: 4 });
  d.curve([[x, y + 60 * s], [x - 8 * s, y + 70 * s], [x - 14 * s, y + 60 * s]], { color: C.ink, w: 4 });
}
export default function draw(d) {
  d.person(110, 250, { s: 0.95, mood: "big", arms: "up" });
  umbrella(d, 280, 230, C.blue, 1.3);
  d.circle(280, 250, 80, { color: C.orange, w: 6 });
  d.line(222, 308, 180, 350, { color: C.orange, w: 8 });
  d.text(200, 470, "it", { size: 50, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  umbrella(d, 520, 200, C.red, 0.8);
  umbrella(d, 600, 200, C.green, 0.8);
  umbrella(d, 680, 200, C.purple, 0.8);
  umbrella(d, 560, 300, C.yellow, 0.8);
  umbrella(d, 640, 300, C.sky, 0.8);
  d.question(740, 120, 40, C.red);
  d.text(600, 470, "one", { size: 50, color: C.blue });
}
