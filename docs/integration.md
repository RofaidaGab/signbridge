# SignBridge integration and file ownership

SignBridge builds on the imported browser-based ASL fingerspelling demo. The two-device plans in the earlier SignBridge_*.md documents are outdated. Use this page and AGENTS.md for scope and module interfaces.

## Final one-device MVP

Two people share one screen. The conversation stays in the current browser page. There are no rooms, chat server, or cross-device syncing.

1. The signer holds each letter steady to type it, checks and corrects the draft, then taps **Send**. The message appears as large, readable text in the conversation list.
2. The other person taps **Tap to speak**. Browser speech recognition uses `en-US` and puts the transcript into an editable reply box. They correct it and tap **Send**. They can also type a reply or use a quick reply. Hide the mic control when the browser lacks speech recognition and keep the reply box and quick replies available.
3. When the camera is running and no hand is detected, show retry guidance, such as moving the hand into the frame and trying again. Keep both sides of the conversation usable on a phone.

Before the person taps the mic, show a privacy notice such as “Your browser may send microphone audio to Google or Apple for speech recognition.” Start listening only after the person taps the control. Keep webcam processing in the browser.

## Original work assignments

Roufaida is covering implementation, project management, and release preparation while the team is unavailable.

| Owner | Files and responsibilities |
| --- | --- |
| Roufaida | `screen.js`, `index.html`, and `styles.css`. Own the signer draft and Send flow, layout, quick-reply controls, no-hand retry guidance, and merging. Coordinate edits to shared markup with Cena. |
| Cena | `chat.js`. Own the conversation list, reply box, mic, speech recognition, privacy notice content, and hosting when authorized. |
| Maryam | `camera.js`, `weights.json`, and `hand_landmarker.task`. Own camera capture, model files, predictions, and smoothing. |
| Tasmiya | Report and project management. No code assignment. |
| Farah | Testing, feedback, and demo. No code assignment. |

## Screen-to-chat interface

`screen.js` initializes `createChat({ conversationList, replyBox, replyForm, micButton })` from the module specified by `data-chat-module` on the conversation panel. The arguments are DOM elements. The returned methods are the boundary for sharing drafts and messages between the modules.

| Method | Contract |
| --- | --- |
| `appendMessage({ speaker, text })` | Appends a message to the in-memory conversation and renders it as plain text in send order. `speaker` is `"signer"` or `"reply"`. Returns `true` when a message is accepted and `false` for empty or whitespace-only text. |
| `setReplyDraft(text)` | Fills the editable reply box. It does not send a message. Roufaida's quick-reply controls call this method, and Cena's speech recognition uses the same reply-draft behavior. |

Roufaida's signer Send handler calls `appendMessage({ speaker: "signer", text })` and clears the signer draft after success. Cena's reply Send handler calls the same method with `speaker: "reply"` and clears the reply box after success. `chat.js` owns the conversation list and reply box state. `screen.js` owns the signer draft and passes only composed text across this boundary. The in-memory conversation resets when the page is reloaded.

## Existing screen-to-camera interface

`index.html` loads `screen.js` as its browser module. The screen creates a camera with `createCamera({ video, onStart, onPrediction, onFps })` from `camera.js`.

- The screen calls `load(onWeightsLoaded)` on startup. The callback receives the imported model's stability-frame count. The promise resolves once the hand landmarker is ready.
- The screen calls `start()` and `stop()` from its buttons. `onStart()` updates the controls after video playback starts. `isRunning()` lets the screen resize the overlay while the stream is active.
- Each processed frame reports `{ landmarks, token, confidence, stability }`. `landmarks` is null when MediaPipe has no valid hand landmarks. `token` is null unless the current letter clears the classifier cutoff and agrees with the smoothing window. Missing landmarks or a below-cutoff prediction clear the smoothing window. A rejected letter while the hand is still detected clears the pending candidate without unlocking hold-to-type. The screen draws the landmarks and uses the token and stability-frame count for hold-to-type. `onFps` receives the frame-rate estimate.

MediaPipe's palm-detection and hand-presence cutoffs are both 0.75. Tracking overlap remains at 0.50. An emitted letter must meet the greater of 0.80 and the minimum probability in the model file. One reported webcam test still produced F → B and T → A, including in the original demo. The overlay now follows the video crop, while the model receives the same video and landmarks as before. See the [release checks](release-checks.md) for the remaining physical validation.

## Local checks

1. In a development environment, serve the repo with `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://localhost:8000` in a browser on that environment. Loading the page requires access to the MediaPipe CDN.
2. Check the model self-test, camera permission, overlay, hold-to-type, draft controls, and stop/restart. Identify simulated and physical webcam checks in the results.
3. Test both roles on one screen. Check message order and text size, editing before Send, mic support and permission denial, typing and quick replies, retry guidance, and the layout at phone width.
