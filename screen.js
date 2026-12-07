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
  space: $("spaceBtn"), back: $("backBtn"), clear: $("clearBtn"), send: $("sendBtn"),
  retry: $("cameraRetry"), chatStatus: $("chatStatus"),
  conversationPanel: $("conversationPanel"),
  conversationList: $("conversationList"), replyBox: $("replyBox"),
  replyForm: $("replyForm"), micButton: $("micButton"),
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
  clearCandidate() { this.cand = null; this.count = 0; }
  handMissing() {
    this.clearCandidate();
    this.locked = false;
  }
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
let camera = null;
let chat = null;

function updateSendButton() {
  els.send.disabled = !chat || !els.word.value.trim();
}

function setSignerDraft(text) {
  if (word) word.text = text;
  if (els.word.value !== text) els.word.value = text;
  updateSendButton();
}

function showRetry(isMissing) {
  const message = isMissing ? "No hand detected. Move your hand into the frame and try again in good light." : "";
  if (els.retry.textContent !== message) els.retry.textContent = message;
}

async function connectChat() {
  const modulePath = els.conversationPanel.dataset.chatModule;
  if (!modulePath) return;

  const { createChat } = await import(modulePath);
  chat = createChat({
    conversationList: els.conversationList,
    replyBox: els.replyBox,
    replyForm: els.replyForm,
    micButton: els.micButton,
  });
  els.chatStatus.textContent = "";
  updateSendButton();
}

async function initCamera() {
  const { createCamera } = await import("./camera.js");
  camera = createCamera({
    video: els.video,
    onStart() {
      els.hint.hidden = true;
      sizeOverlay();
      word.handMissing();
      els.stop.disabled = false;
      setStatus("on", "Live");
    },
    onPrediction({ landmarks, token, confidence, stability }) {
      if (landmarks === null) word.handMissing();
      else if (token === null) word.clearCandidate();
      else word.update(token);
      showRetry(landmarks === null);
      draw(landmarks);
      updateUI(token ?? "–", confidence, stability, landmarks !== null);
      setSignerDraft(word.text);
    },
    onFps(fps) {
      els.fps.textContent = fps.toFixed(0);
    },
  });

  await camera.load((stabilityFrames) => {
    word = new WordBuilder(stabilityFrames);
    word.text = els.word.value;
    setStatus("off", "Loading hand model…");
  });
  setStatus("off", "Ready");
  els.hint.textContent = "Tap Start camera to begin";
  els.start.disabled = false;
}

async function startCamera() {
  els.start.disabled = true;
  try {
    await camera.start();
  } catch (e) {
    setStatus("err", "Camera blocked");
    els.hint.textContent = "Allow camera access and try again.";
    els.start.disabled = false;
  }
}

function stopCamera() {
  camera.stop();
  els.start.disabled = false;
  els.stop.disabled = true;
  octx.clearRect(0, 0, els.overlay.width, els.overlay.height);
  els.hint.hidden = false;
  els.hint.textContent = "Tap Start camera to begin";
  showRetry(false);
  setStatus("off", "Stopped");
  updateUI("–", 0, 0, false);
  els.source.textContent = "idle";
  els.fps.textContent = "0";
}

function sizeOverlay() { els.overlay.width = els.video.clientWidth; els.overlay.height = els.video.clientHeight; }
window.addEventListener("resize", () => camera?.isRunning() && sizeOverlay());

function updateUI(letter, conf, stab, hand) {
  els.letter.textContent = letter;
  els.hand.textContent = hand ? "yes" : "no";
  els.source.textContent = hand ? "detected" : "no hand";
  els.source.className = "source-tag" + (hand ? " source-static" : "");
  const c = Math.round(conf * 100), s = Math.round(stab * 100);
  els.conf.style.width = c + "%"; els.confVal.textContent = c + "%";
  els.stab.style.width = s + "%"; els.stabVal.textContent = s + "%";
}

function draw(landmarks) {
  const w = els.overlay.width, h = els.overlay.height;
  octx.clearRect(0, 0, w, h);
  if (!landmarks) return;
  const { videoWidth, videoHeight } = els.video;
  if (!videoWidth || !videoHeight) return;
  // Match the centered crop used by object-fit: cover on the video.
  const scale = Math.max(w / videoWidth, h / videoHeight);
  const scaledWidth = videoWidth * scale;
  const scaledHeight = videoHeight * scale;
  const offsetX = (w - scaledWidth) / 2;
  const offsetY = (h - scaledHeight) / 2;
  const pts = landmarks.map(({ x, y }) => [
    x * scaledWidth + offsetX,
    y * scaledHeight + offsetY,
  ]);
  octx.strokeStyle = "rgba(255,255,255,.65)"; octx.lineWidth = 2;
  for (const [a, b] of HAND_CONNECTIONS) { octx.beginPath(); octx.moveTo(pts[a][0], pts[a][1]); octx.lineTo(pts[b][0], pts[b][1]); octx.stroke(); }
  octx.fillStyle = "#12c98a";
  for (const [x, y] of pts) { octx.beginPath(); octx.arc(x, y, 4, 0, Math.PI*2); octx.fill(); }
}

els.start.addEventListener("click", startCamera);
els.stop.addEventListener("click", stopCamera);
els.word.addEventListener("input", () => setSignerDraft(els.word.value));
els.space.addEventListener("click", () => {
  word?.handMissing();
  setSignerDraft(els.word.value + " ");
});
els.back.addEventListener("click", () => {
  word?.handMissing();
  setSignerDraft(els.word.value.slice(0, -1));
});
els.clear.addEventListener("click", () => {
  word?.handMissing();
  setSignerDraft("");
});
els.send.addEventListener("click", () => {
  if (!chat || !els.word.value.trim()) return;
  if (chat.appendMessage({ speaker: "signer", text: els.word.value })) setSignerDraft("");
});

els.replyForm.addEventListener("submit", (event) => {
  if (!chat) event.preventDefault();
});
for (const button of els.replyForm.querySelectorAll("[data-quick-reply]")) {
  button.addEventListener("click", () => {
    const text = button.dataset.quickReply;
    if (chat) chat.setReplyDraft(text);
    else els.replyBox.value = text;
  });
}

connectChat().catch((error) => {
  console.error("Conversation failed to load", error);
  els.chatStatus.textContent = "Sending is unavailable. Your draft is still here.";
});

initCamera().catch((error) => {
  console.error("Camera failed to load", error);
  setStatus("err", "Camera unavailable");
  els.hint.textContent = "The hand model could not load. Reload the page to try again.";
});
