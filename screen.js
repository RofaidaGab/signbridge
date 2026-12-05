import { createCamera } from "./camera.js";

const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17],
];

const $ = (id) => document.getElementById(id);
const els = {
  video: $("video"), overlay: $("overlay"), hint: $("videoHint"),
  letter: $("letter"), source: $("sourceTag"),
  conf: $("confBar"), confVal: $("confVal"), stab: $("stabBar"), stabVal: $("stabVal"),
  fps: $("fps"), hand: $("hand"), word: $("word"),
  statusDot: $("statusDot"), statusText: $("statusText"),
  start: $("startBtn"), stop: $("stopBtn"),
  space: $("spaceBtn"), back: $("backBtn"), clear: $("clearBtn"),
};
const octx = els.overlay.getContext("2d");

function setStatus(state, text) {
  els.statusDot.className = "dot " + ({ on: "dot-on", off: "dot-off", err: "dot-err" }[state]);
  els.statusText.textContent = text;
}

// ------------------------------------------------------------------ word builder
class WordBuilder {
  constructor(stab) { this.stab = stab; this.reset(); }
  reset() { this.text = ""; this.cand = null; this.count = 0; this.locked = false; }
  handMissing() { this.cand = null; this.count = 0; this.locked = false; }
  update(tok) {
    if (tok !== this.cand) { this.cand = tok; this.count = 1; } else { this.count++; }
    if (this.locked) return this.text;
    if (this.count < this.stab) return this.text;
    if (tok === "space") this.text += " ";
    else if (tok === "del" || tok === "delete") this.text = this.text.slice(0, -1);
    else this.text += tok;
    this.locked = true;
    return this.text;
  }
}

let word = null;

const camera = createCamera({
  video: els.video,
  onStart() {
    els.hint.style.display = "none";
    sizeOverlay();
    word.reset(); els.word.textContent = "";
    els.start.disabled = true; els.stop.disabled = false;
    [els.space, els.back, els.clear].forEach((b) => (b.disabled = false));
    setStatus("on", "Live");
  },
  onPrediction({ landmarks, token, confidence, stability }) {
    if (token === null) word.handMissing();
    else word.update(token);
    draw(landmarks);
    updateUI(token ?? "–", confidence, stability, landmarks !== null, word.text);
  },
  onFps(fps) {
    els.fps.textContent = fps.toFixed(0);
  },
});

async function init() {
  await camera.load((stabilityFrames) => {
    word = new WordBuilder(stabilityFrames);
    setStatus("off", "Loading hand model…");
  });
  setStatus("off", "Ready");
  els.hint.textContent = "Click Start camera to begin";
  els.start.disabled = false;
}

async function startCamera() {
  try {
    await camera.start();
  } catch (e) {
    setStatus("err", "Camera blocked");
    alert("Could not access the webcam: " + e.message);
  }
}

function stopCamera() {
  camera.stop();
  els.start.disabled = false; els.stop.disabled = true;
  [els.space, els.back, els.clear].forEach((b) => (b.disabled = true));
  octx.clearRect(0, 0, els.overlay.width, els.overlay.height);
  els.hint.style.display = "grid"; setStatus("off", "Stopped");
  els.letter.textContent = "–"; els.source.textContent = "idle"; els.source.className = "source-tag";
}

function sizeOverlay() { els.overlay.width = els.video.clientWidth; els.overlay.height = els.video.clientHeight; }
window.addEventListener("resize", () => camera.isRunning() && sizeOverlay());

function updateUI(letter, conf, stab, hand, text) {
  els.letter.textContent = letter;
  els.hand.textContent = hand ? "yes" : "no";
  els.source.textContent = hand ? "detected" : "no hand";
  els.source.className = "source-tag" + (hand ? " source-static" : "");
  const c = Math.round(conf * 100), s = Math.round(stab * 100);
  els.conf.style.width = c + "%"; els.confVal.textContent = c + "%";
  els.stab.style.width = s + "%"; els.stabVal.textContent = s + "%";
  els.word.textContent = text;
}

function draw(landmarks) {
  const w = els.overlay.width, h = els.overlay.height;
  octx.clearRect(0, 0, w, h);
  if (!landmarks) return;
  const pts = landmarks.map((p) => [p.x * w, p.y * h]);
  octx.strokeStyle = "rgba(255,255,255,.65)"; octx.lineWidth = 2;
  for (const [a, b] of HAND_CONNECTIONS) { octx.beginPath(); octx.moveTo(pts[a][0], pts[a][1]); octx.lineTo(pts[b][0], pts[b][1]); octx.stroke(); }
  octx.fillStyle = "#12c98a";
  for (const [x, y] of pts) { octx.beginPath(); octx.arc(x, y, 4, 0, Math.PI*2); octx.fill(); }
}

els.start.addEventListener("click", startCamera);
els.stop.addEventListener("click", stopCamera);
els.space.addEventListener("click", () => { word.text += " "; word.handMissing(); els.word.textContent = word.text; });
els.back.addEventListener("click", () => { word.text = word.text.slice(0, -1); word.handMissing(); els.word.textContent = word.text; });
els.clear.addEventListener("click", () => { word.reset(); els.word.textContent = ""; });

init().catch((e) => { console.error(e); setStatus("err", "Load failed — see console"); });
