import { C } from "../../../scripts/doodle.mjs";
export const seed = 8203;
export default function draw(d) {
  d.person(180, 250, { s: 1.05, mood: "big", arms: "up" });
  d.poly([[230, 190], [300, 160], [300, 230]], { color: C.ink, fill: C.yellow, w: 4 });
  d.star(110, 120, 22, C.yellow);
  d.bubble(250, 80, 200, 64, ["こうしよう!"], { tail: [210, 130], size: 26 });
  d.text(190, 470, "will", { size: 46, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  d.poly([[600, 220], [720, 220], [720, 300], [600, 300]], { color: C.ink, fill: "#ddd", w: 5 });
  d.circle(640, 200, 22, { color: C.ink, w: 5 });
  d.circle(690, 200, 22, { color: C.ink, w: 5 });
  d.dot(735, 235, 9, C.red);
  d.person(500, 250, { s: 0.95, mood: "happy" });
  d.poly([[530, 280], [575, 280], [575, 340], [530, 340]], { color: C.ink, fill: "#fff", w: 4 });
  d.text(610, 470, "going to", { size: 46, color: C.blue });
}
