# SignBridge integration and file ownership

The repository contains the imported browser-based ASL recognition demo. It loads the existing model and appends letters to a local draft when a sign is held steady. It has Space, Backspace, and Clear controls. Manual letter confirmation and shared two-device chat are planned MVP work. Use the current repo and this page for implementation details when the earlier kickoff files refer to a fresh start or proposed paths.

## Owners

Use these role assignments until the team adds names.

| Role | Files and responsibility |
| --- | --- |
| A · Camera and recognition | `camera.js`, `weights.json`, and `hand_landmarker.task`. Own webcam capture, frame timing, model loading, prediction, and smoothing. Supply model provenance and notices to E. |
| B · Screen and draft | `index.html`, `styles.css`, and `screen.js`. Own the page, status and prediction display, canvas overlay, controls, and the local text draft. |
| C · Chat and integration | `docs/integration.md`, `AGENTS.md`, and future chat transport and room code (start with `chat.js` when implemented). Coordinate module contracts and merges. Agree with B on screen wiring. |
| D · QA and demo | Own test records and demo evidence. Check camera permissions and lifecycle, predictions, draft controls, and two-device messaging when available. |
| E · Course and submission | Own proposal, submission, and attribution records. Coordinate changes to `THIRD_PARTY_NOTICES.txt` with A and C. |

## How the screen and camera connect

`index.html` loads `screen.js` as its browser module. The screen creates a camera with `createCamera({ video, onStart, onPrediction, onFps })` from `camera.js`.

- The screen calls `load(onWeightsLoaded)` on startup. The callback receives the imported model's stability-frame count. The promise resolves once the hand landmarker is ready.
- The screen calls `start()` and `stop()` from its buttons. `onStart()` updates the controls after video playback starts. `isRunning()` lets the screen resize the overlay while the stream is active.
- Each processed frame reports `{ landmarks, token, confidence, stability }`. `landmarks` is null when no hand is detected. `token` is null when the smoothed prediction has no usable label. The screen draws the landmarks and uses the token and stability-frame count to compose the draft. `onFps` receives the frame-rate estimate.
- Keep camera frames in the browser. Before adding chat, C and B agree on the room and message interface. Chat will receive composed text from the screen.

## Local checks

1. From the repository root in a development environment, serve the static files with `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://localhost:8000` in a browser on that environment. Loading the page requires access to the MediaPipe CDN.
2. Check that the console reports a passing MLP self-test and the screen reaches **Ready**. Allow the camera, check the overlay and hold-to-type behavior, release before repeating a letter, and try the three draft controls.
3. Check camera denial, Stop and restart. Report which checks used real camera hardware and which used simulated input.
