import { C } from "../../../scripts/doodle.mjs";
export const seed = 8301;
export default function draw(d) {
  d.curve([[60, 330], [110, 310], [160, 330], [210, 310], [260, 330], [310, 310], [350, 330]], { color: C.sky, w: 8 });
  d.person(200, 200, { s: 1.0, mood: "big", arms: "up" });
  d.check(320, 110, C.green);
  d.text(200, 470, "can", { size: 46, color: C.blue });
  d.line(400, 60, 400, 460, { color: C.gray, w: 3 });
  for (let i = 0; i < 6; i++) d.line(590 + i * 30, 90, 600 + i * 30, 90, { color: C.purple, w: 4 });
  for (let i = 0; i < 6; i++) d.line(590 + i * 30, 330, 600 + i * 30, 330, { color: C.purple, w: 4 });
  for (let i = 0; i < 8; i++) d.line(580, 100 + i * 30, 580, 110 + i * 30, { color: C.purple, w: 4 });
  for (let i = 0; i < 8; i++) d.line(760, 100 + i * 30, 760, 110 + i * 30, { color: C.purple, w: 4 });
  d.person(670, 170, { s: 0.7, mood: "happy", color: C.gray, face: "#F0F0F0" });
  d.sakura(720, 130, 12);
  d.person(470, 220, { s: 0.9, mood: "big", arms: "up" });
  d.arrow(640, 260, 530, 260, { color: C.purple, w: 6 });
  d.text(600, 470, "could", { size: 46, color: C.blue });
}
