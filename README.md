---
title: SignBridge
emoji: 🖐️
colorFrom: green
colorTo: indigo
sdk: static
pinned: false
license: mit
---

# SignBridge

SignBridge is a single-device conversation prototype for Innovation and Entrepreneurship. One person fingerspells into the camera, reviews the editable draft, and sends it. The other person replies by typing, using a quick reply, or dictating into the reply box on supported browsers. Both people use the same screen.

## Run the app

From the repository root, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000) in a browser on the same machine. In GitHub Codespaces, open the privately forwarded port 8000 in its own tab. The camera model loads MediaPipe from a CDN. Use an HTTPS URL on a hosted site.

1. Select **Start camera** and give the browser camera permission. Hold a static ASL letter steady to type it. Lower your hand between letters, then review and correct the draft before selecting **Send**.
2. Type a reply, use a quick reply to fill the box, or select **Tap to speak** when available. Review the reply and select **Send reply**.
3. The conversation stays in the current page and clears on reload. Webcam frames are processed in the browser. When you use dictation, the browser may send microphone audio to a service such as Google or Apple.

## Recognition and attribution

A pretrained classifier uses 21 MediaPipe hand landmarks and targets the 24 static ASL letters (A–I and K–Y). J and Z involve movement. Accuracy varies with the signer and camera angle. Observed confusions include F → B and T → A. The editable draft lets the signer correct these before sending.

SignBridge builds on the [original recognition demo](https://huggingface.co/spaces/salam0z/Real-Time-Sign-Language-Recognition) by Ahmed Abd El-Ghafar Salama, Ahmed Hassan Mohamed, Yara Ahmed Mohamed Abdelall, and Salwa Wael Mohammed Elkordy. See the [third-party notices](THIRD_PARTY_NOTICES.txt), [project report](docs/project-report.md), and [release checks](docs/release-checks.md).
