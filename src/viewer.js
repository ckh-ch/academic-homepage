const dialog = document.querySelector("dialog"),
  stage = dialog.querySelector(".stage"),
  img = stage.querySelector("img");
const points = new Map();
let scale = 1,
  x = 0,
  y = 0;
const clamp = (v, max) => Math.max(-max, Math.min(max, v));
function paint() {
  x = clamp(x, Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2));
  y = clamp(
    y,
    Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2),
  );
  img.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
}
function reset() {
  scale = 1;
  x = y = 0;
  paint();
}
function zoom(factor, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) {
  const next = Math.min(
    Math.max(12, img.naturalWidth / (img.offsetWidth || 1)),
    Math.max(1, scale * factor),
  );
  x += (cx - stage.clientWidth / 2 - x) * (1 - next / scale);
  y += (cy - stage.clientHeight / 2 - y) * (1 - next / scale);
  scale = next;
  paint();
}
if (dialog.showModal)
  document.querySelectorAll(".preview").forEach((a) =>
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      img.src = a.href;
      img.alt = a.querySelector("img").alt;
      dialog.showModal();
      reset();
    }),
  );
dialog.onclose = () => {
  points.clear();
  img.removeAttribute("src");
};
dialog.querySelector("#close").onclick = () => dialog.close();
dialog.querySelector("#reset").onclick = reset;
dialog.querySelector("#plus").onclick = () => zoom(1.5);
dialog.querySelector("#less").onclick = () => zoom(1 / 1.5);
dialog.onclick = (e) => {
  if (e.target === dialog || e.target === stage) dialog.close();
};
window.addEventListener("resize", () => {
  if (dialog.open) reset();
});
stage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY);
  },
  { passive: false },
);
img.draggable = false;
img.onpointerdown = (e) => {
  img.setPointerCapture(e.pointerId);
  points.set(e.pointerId, e);
};
function gesture() {
  const [a, b = a] = points.values();
  return [
    (a.clientX + b.clientX) / 2,
    (a.clientY + b.clientY) / 2,
    Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  ];
}
img.onpointermove = (e) => {
  if (!points.has(e.pointerId)) return;
  const [ax, ay, d] = gesture();
  points.set(e.pointerId, e);
  const [bx, by, next] = gesture();
  x += bx - ax;
  y += by - ay;
  if (d) zoom(next / d, bx, by);
  else paint();
};
img.onlostpointercapture =
  img.onpointerup =
  img.onpointercancel =
    (e) => points.delete(e.pointerId);
