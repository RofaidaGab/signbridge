# SignBridge project rules

- Work in the repository checkout. Use the cloud workspace for Codex Cloud tasks. Follow [integration and file ownership](docs/integration.md) for the current plan and module contracts. The two-device portions of the earlier SignBridge_*.md planning files are outdated.
- Build for two people sharing one device and one screen. Keep the conversation in the page and leave rooms, chat servers, and cross-device syncing out of scope.
- Keep hold-to-type for static ASL fingerspelling. Let the signer review and edit before Send, then display the message in large, readable text. J and Z are out of scope. Describe the app as fingerspelling recognition.
- Use opt-in browser speech recognition with `en-US` for **Tap to speak**. Put the transcript in an editable reply box and wait for Send. Hide the mic when speech recognition is unsupported. Keep typing and quick replies available.
- Provide retry guidance when the camera is running and no hand is detected. Keep the layout usable on phones. Show a notice before mic use that the browser may send audio to Google or Apple for speech recognition. Keep webcam processing in the browser and keep credentials and user data out of Git, logs, and prompts.
- Coordinate changes through the file owners. Roufaida owns `screen.js`, layout, quick replies, retry guidance, and merging. Cena owns planned `chat.js`, the conversation list, reply box, mic, hosting, and privacy. Maryam owns `camera.js` and the model files. Tasmiya handles the report and project management, and Farah handles testing, feedback, and the demo. Tasmiya and Farah have no code assignments.
- Preserve behavior in refactors. Use the documented screen-to-chat contract when implementing the conversation. Preserve upstream credit and [third-party notices](THIRD_PARTY_NOTICES.txt). Check reuse terms before adding or publishing third-party artifacts.
- Verify changed behavior from the app's normal entry point. Distinguish simulated input from a physical webcam check and describe planned features as planned.
- Deploy or run `upload.py` only on explicit instruction. Use small reviewable changes.
