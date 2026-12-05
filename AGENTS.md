# SignBridge project rules

- Work in the repository checkout. Use the cloud workspace when the task is assigned through Codex Cloud. See [integration and file ownership](docs/integration.md) for the current code structure and role boundaries.
- Build on the imported browser demo. Preserve existing behavior in refactors. Coordinate changes to camera, screen, or chat interfaces with their owners and update the integration document.
- Keep the course MVP focused on static ASL fingerspelling, a correctable text draft, and typed replies in a shared conversation. Describe J and Z as out of scope. Avoid claiming support for full ASL translation or features that have yet to be implemented and tested.
- Keep webcam processing in the browser. Keep credentials and user data out of Git, logs, and prompts.
- Preserve the upstream credit and [third-party notices](THIRD_PARTY_NOTICES.txt). Check reuse terms for code, models, and datasets before adding or publishing artifacts.
- Verify changed behavior from the app's normal entry point. Report test results and distinguish simulated input from a physical webcam check.
- Deploy or run `upload.py` only on explicit instruction. Use small reviewable changes.
