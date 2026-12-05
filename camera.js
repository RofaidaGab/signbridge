/* Real-Time Sign Language Recognition — 100% in-browser (Hugging Face Static Space).
   MediaPipe HandLandmarker (WASM) + the static MLP re-implemented in JS.
   No server: the webcam never leaves the device. */

import { FilesetResolver, HandLandmarker }
  from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const MIN_HAND_CONFIDENCE = 0.75;
const MIN_LETTER_CONFIDENCE = 0.80;

// ------------------------------------------------------------------ MLP (JS)
let M = null;   // weights payload
function relu(a) { for (let i = 0; i < a.length; i++) if (a[i] < 0) a[i] = 0; return a; }
function dense(x, layer) {            // x: Float64Array(in) -> Float64Array(out)
  const { w, b, in: nin, out: nout } = layer;
  const y = new Float64Array(nout);
  for (let j = 0; j < nout; j++) y[j] = b[j];
  for (let i = 0; i < nin; i++) {
    const xi = x[i]; if (xi === 0) continue;
    const base = i * nout;
    for (let j = 0; j < nout; j++) y[j] += xi * w[base + j];
  }
  return y;
}
function bn(x, p, eps) {
  const { gamma, beta, mean, var: v } = p;
  for (let i = 0; i < x.length; i++) x[i] = gamma[i] * (x[i] - mean[i]) / Math.sqrt(v[i] + eps) + beta[i];
  return x;
}
function softmax(x) {
  let m = -Infinity; for (const v of x) if (v > m) m = v;
  let s = 0; const o = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) { o[i] = Math.exp(x[i] - m); s += o[i]; }
  for (let i = 0; i < x.length; i++) o[i] /= s;
  return o;
}
function scale(feat) {                // StandardScaler
  const o = new Float64Array(feat.length);
  for (let i = 0; i < feat.length; i++) o[i] = (feat[i] - M.scaler_mean[i]) / M.scaler_scale[i];
  return o;
}
function predictProbs(feat63) {
  let x = scale(feat63);
  x = relu(bn(dense(x, M.dense[0]), M.bn[0], M.bn_eps));
  x = relu(bn(dense(x, M.dense[1]), M.bn[1], M.bn_eps));
  x = relu(bn(dense(x, M.dense[2]), M.bn[2], M.bn_eps));
  return softmax(dense(x, M.dense[3]));
}
function predict(feat63) {
  const probs = predictProbs(feat63);
  let bi = 0; for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bi]) bi = i;
  return { label: M.classes[bi], conf: probs[bi] };
}

// wrist-relative + scale-invariant normalization -> Float64Array(63)
function normalize(landmarks) {
  const w0 = landmarks[0];
  const c = landmarks.map((p) => [p.x - w0.x, p.y - w0.y, p.z - w0.z]);
  let maxn = 0;
  for (const p of c) { const n = Math.hypot(p[0], p[1], p[2]); if (n > maxn) maxn = n; }
  const s = maxn > 1e-6 ? maxn : 1;
  const out = new Float64Array(63);
  for (let i = 0; i < 21; i++) { out[i*3] = c[i][0]/s; out[i*3+1] = c[i][1]/s; out[i*3+2] = c[i][2]/s; }
  return out;
}

function createLM(vision, delegate) {
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: "hand_landmarker.task", delegate },
    numHands: 1, runningMode: "VIDEO",
    minHandDetectionConfidence: MIN_HAND_CONFIDENCE,
    minHandPresenceConfidence: MIN_HAND_CONFIDENCE,
    minTrackingConfidence: 0.5,
  });
}

function softmaxTest(feat) {  // run the JS pipeline on the raw test vector (already 63-D)
  return predictProbs(Float64Array.from(feat));
}

function majority(arr) {
  const m = {}; let best = arr[0], bestc = 0;
  for (const x of arr) { m[x] = (m[x] || 0) + 1; if (m[x] > bestc) { bestc = m[x]; best = x; } }
  return { label: best, frac: bestc / arr.length };
}

export function createCamera({ video, onStart, onPrediction, onFps }) {
  let landmarker = null, stream = null, running = false;
  let smooth = [], lastVideoTime = -1;
  let fpsEma = 0, lastFrame = 0;

  async function load(onWeightsLoaded) {
    const res = await fetch("weights.json");
    M = await res.json();
    M.dense.forEach((d) => { d.w = Float64Array.from(d.w); d.b = Float64Array.from(d.b); });
    M.bn.forEach((p) => { for (const k of ["gamma","beta","mean","var"]) p[k] = Float64Array.from(p[k]); });
    M.scaler_mean = Float64Array.from(M.scaler_mean);
    M.scaler_scale = Float64Array.from(M.scaler_scale);

    // self-test: JS forward must match the exported numpy forward
    const out = softmaxTest(M.test_input);
    let maxDiff = 0;
    for (let i = 0; i < out.length; i++) maxDiff = Math.max(maxDiff, Math.abs(out[i] - M.test_output[i]));
    console.log("MLP self-test max |JS - numpy| =", maxDiff.toExponential(2),
                maxDiff < 1e-4 ? "PASS ✅" : "FAIL ❌");

    onWeightsLoaded(M.stability_frames);

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    try {
      landmarker = await createLM(vision, "GPU");
    } catch (e) {
      console.warn("GPU delegate failed, using CPU", e);
      landmarker = await createLM(vision, "CPU");
    }
  }

  async function start() {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    video.srcObject = stream;
    await video.play();
    running = true;
    smooth = [];
    onStart();
    requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  }

  function loop() {
    if (!running) return;
    const now = performance.now();
    if (video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      const result = landmarker.detectForVideo(video, now);
      handleResult(result);
    }
    if (lastFrame) {
      const inst = 1000 / (now - lastFrame);
      fpsEma = fpsEma ? fpsEma*0.8 + inst*0.2 : inst;
      onFps(fpsEma);
    }
    lastFrame = now;
    requestAnimationFrame(loop);
  }

  function handleResult(result) {
    const landmarks = result.landmarks?.[0];
    const hasValidLandmarks = landmarks?.length === 21
      && landmarks.every(({ x, y, z }) => Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
    if (!hasValidLandmarks) {
      smooth = [];
      onPrediction({ landmarks: null, token: null, confidence: 0, stability: 0 });
      return;
    }

    const { label, conf } = predict(normalize(landmarks));
    if (!Number.isFinite(conf) || conf < Math.max(M.min_confidence, MIN_LETTER_CONFIDENCE)) {
      smooth = [];
      onPrediction({ landmarks, token: null, confidence: 0, stability: 0 });
      return;
    }

    smooth.push(label);
    if (smooth.length > M.smoothing_window) smooth.shift();
    const sm = majority(smooth);
    // The current prediction must support the displayed letter.
    const agrees = sm.label === label;
    onPrediction({
      landmarks,
      token: agrees ? label : null,
      confidence: agrees ? conf : 0,
      stability: agrees ? sm.frac : 0,
    });
  }

  return { load, start, stop, isRunning: () => running };
}
