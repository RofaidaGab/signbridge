# SignBridge

A browser-based, shared-screen ASL fingerspelling communication prototype developed for Innovation and Entrepreneurship.

**[Try SignBridge](https://signbridge.page/)**

## Features

- Webcam recognition of 24 static ASL letters using MediaPipe and a pretrained classifier.
- Editable signer drafts and explicit message sending.
- Typed replies, quick replies and optional browser speech recognition.
- Responsive single-device conversation interface.

## Run locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. Camera access requires localhost or HTTPS. Internet access is needed for the MediaPipe CDN.

## Architecture

`camera.js` handles hand landmarks and classification; `screen.js` handles signer input and UI; `chat.js` handles conversation and speech input. Model assets are `weights.json` and `hand_landmarker.task`. GitHub Pages hosts the static application.

## Limitations and privacy

J and Z require movement and are not supported. Recognition is fingerspelling, not full sign-language translation. Observed errors include F → B and T → A; D, X and L also need further validation. No measured overall accuracy is claimed. Webcam inference runs locally in the browser. Conversation messages clear on reload. Optional dictation may send audio to the browser's speech provider.

## Credits and licensing

SignBridge extends the [original recognition demo](https://huggingface.co/spaces/salam0z/Real-Time-Sign-Language-Recognition) by Ahmed Abd El-Ghafar Salama, Ahmed Hassan Mohamed, Yara Ahmed Mohamed Abdelall, and Salwa Wael Mohammed Elkordy. The SignBridge team developed the shared-screen communication workflow, editable drafts, interface and integration. See [third-party notices](THIRD_PARTY_NOTICES.txt) for upstream attribution and license terms. Those terms remain applicable to the respective third-party components.
