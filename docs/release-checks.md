# SignBridge release checks
December 7–13, 2026 · Türkiye time

## What has been checked

- Automated simulation through the app entry point covered held-letter input, the preview crop, typed signer and reply sends, quick replies, literal text rendering, speech draft review, permission denial, and the unsupported-mic fallback.
- One physical webcam report identified F → B and T → A in SignBridge and the original demo. D, X, and L also need follow-up. Physical verification of the integrated conversation and audio is pending.

## Physical smoke test

Use one laptop with a camera and microphone, then repeat layout and typing checks on a phone. For each test, record the date, device, browser, build or commit, expected result, and observed result. Use the same camera, distance, and lighting when comparing browsers or settings.

| Check | Expected result |
| --- | --- |
| ASL sign with a known working letter | Camera starts after permission, landmarks line up, and the held letter appears once. Lowering your hand and repeating the sign can add it again. |
| No hand and face-only | With no visible hand, the suggestion stays blank and retry guidance appears. Test before and after a successful sign. |
| Recognition follow-up | Try D, F, T, X, and L three times each for the first signer and any available second signer. Record the intended letter, displayed letter or dash, confidence, and hand orientation. Report counts and state the sample size. |
| Signer Send | Correct the draft and send it. The list shows the signer message in large text. Empty messages cannot be sent. |
| Speech reply | Read the microphone notice. Tap to speak, say a short reply, verify that it stays in the draft, edit it, and send it. Confirm both participants' messages are in order. |
| Microphone denial and unsupported browser | Denial leaves typing usable. A browser without the API hides the microphone. A quick reply fills the editable box and waits for Send. |
| Phone width | All controls and both drafts are usable without horizontal scrolling. Test a long word in the conversation list. |
| Stop and reload | Stop clears the camera preview and retry state. Reload clears the conversation. |

## Demo script

1. Introduce SignBridge as a shared-screen prototype for short ASL fingerspelling exchanges.
2. Start the camera and sign an example letter that passed the physical smoke test. Show how to correct the draft if the app misreads a letter. Send a short message.
3. Point out the microphone notice, dictate a reply if the rehearsed browser supports it, and edit before sending. Show a quick reply and send it separately.
4. Mention the static alphabet and the observed recognition limits. Show the typed fallback if webcam or speech drops out during the demo.

## Release and submission

- **December 7–9:** Review the integration, rehearse on a private preview, and run the physical smoke tests. Prioritize fixes that block composing, sending, replying, camera use, or readable layout.
- **December 10–11:** Confirm the exact course rubric and URL/domain requirement. Before an authorized public release, confirm reuse terms for the actual code and model artifacts, keep the notices, and choose an HTTPS static host. Serve the root files so relative model URLs work. Exercise the camera, mic and typed fallback on the hosted URL.
- **December 12:** Freeze features, record a rehearsal if needed, and update the draft report with measured results, verified credits, the release URL, and any confirmed costs.
- **December 13:** Smoke-test the version being submitted, check the portal deadline and required files, submit, and save the receipt. The project deadline is December 13. Confirm the exact portal cutoff before relying on a time of day.
