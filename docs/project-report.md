# SignBridge
Innovation and Entrepreneurship · December 2026 · Submission draft

## Problem and value proposition

A person who uses ASL fingerspelling and a conversation partner who does not read it may need a way to share short messages face to face. SignBridge is a prototype for that situation. Both people use one screen. The signer starts a draft with the camera and checks the text before sending it. The other person can speak a reply for review, type, or choose a short preset. The shared conversation makes the exchange visible to both participants.

The initial audience is people who already use ASL fingerspelling and their conversation partners. Ordinary typing remains available to both sides. The question for a user trial is whether the camera-and-edit workflow makes a short exchange easier than taking turns typing, and where it adds effort.

## What the project delivers

| Component | Design |
| --- | --- |
| Recognition | Browser webcam, MediaPipe hand landmarks, and a pretrained JavaScript classifier for the 24 static ASL letters. J and Z are outside the scope. |
| Signer draft | Hold a letter steady to add it. Correct, space, delete, or clear the draft, then send it explicitly. |
| Reply | Editable typing, quick replies, or opt-in US English speech recognition on supported browsers. |
| Conversation | Readable messages with sender labels, in order, on one device. Messages clear on reload. |
| Privacy | Webcam inference runs in the browser. SignBridge has no conversation server. The browser may send microphone audio to its speech-recognition provider. |

The recognition model, the hand detector, and the original browser demo are reused. The team's engineering contribution is the shared-screen conversation, input review and corrections, speech and typing options, stricter rejection of weak predictions, mobile layout, and evaluation on real webcams. The application handles fingerspelling letter by letter.

## Methods and evaluation

Detection produces 21 three-dimensional landmarks. The implementation subtracts the wrist position and normalizes by the farthest landmark distance, applies the exported scaler, and feeds the result to the pretrained model. The system applies confidence and smoothing checks. The signer can inspect a suggestion and correct the draft before either person reads it in the conversation.

Automated integration checks used the actual page entry point with simulated camera and speech interfaces. The checks exercised draft creation, correction and send, typed and quick replies, speech opt-in and permission denial, and the fallback for unsupported speech APIs. Simulated tests establish application behavior under those test inputs. Webcam and browser-specific speech accuracy require physical checks.

In a physical webcam report, a face was initially labeled G. After stricter rejection, the tester reported fewer false detections, while F was read as B and T as A. These two confusions also occurred in the original demo. The tester reported that D was sensitive to showing the back of the hand, and flagged X and L as unreliable. These are reported observations from one user. Sample sizes and device details were not recorded, so this report does not calculate an accuracy percentage or assert that face-only false positives are eliminated. The [release checks](release-checks.md) define the remaining repeatable tests.

## Feasibility, limits, and next steps

The prototype is a static site with no app server or database. It uses existing devices and downloads its model assets when the page loads. Hosting, domain, and any course submission costs are pending confirmation. The team has not authorized purchasing or publishing in this work cycle.

Incorrect high-confidence guesses remain possible. Hand angle, signer variation, finger occlusion, lighting, and device differences need broader testing. Browser speech support varies, and transcription needs user review. The prototype supports a limited shared-screen workflow for short messages. A future iteration should measure task completion and correction frequency with ASL signers before considering model changes or making broader usability claims.

## Sources and credits

- [Upstream project and model documentation](https://github.com/ahmed-salama-ai/depi-ml-graduation-project)
- [Original in-browser recognition demo](https://huggingface.co/spaces/salam0z/Real-Time-Sign-Language-Recognition)
- [MediaPipe Hand Landmarker documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js)
- [Browser speech-recognition API and compatibility](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [Third-party notices and attribution](../THIRD_PARTY_NOTICES.txt)
