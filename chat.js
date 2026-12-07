const SPEECH_ERRORS = {
  "not-allowed": "Microphone access was blocked. Allow it in this site's browser permissions and try again.",
  "service-not-allowed": "This browser blocked its speech service. Try another browser or use a typed reply.",
  "audio-capture": "The browser could not capture audio. Check your selected microphone and system permissions.",
  network: "The browser speech service is unavailable. In Brave, enable its on-device speech model, or try Chrome or a typed reply.",
  "no-speech": "No speech was heard. Speak after the app says Listening, or type your reply.",
  "language-not-supported": "US English speech recognition is unavailable in this browser. You can still type.",
};

export function createChat({ conversationList, replyBox, replyForm, micButton }) {
  const replySend = replyForm.querySelector('button[type="submit"]');
  const speechPrivacy = replyForm.querySelector("#speechPrivacy");
  const speechStatus = replyForm.querySelector("#speechStatus");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;
  let speechTimeout;

  function appendMessage({ speaker, text }) {
    const message = text.trim();
    if (!message || (speaker !== "signer" && speaker !== "reply")) return false;

    const item = document.createElement("li");
    const label = document.createElement("strong");
    label.className = "conversation-speaker";
    label.textContent = speaker === "signer" ? "Signer" : "Reply";
    item.append(label, document.createTextNode(message));
    conversationList.append(item);
    conversationList.scrollTop = conversationList.scrollHeight;
    return true;
  }

  function updateReplySend() {
    replySend.disabled = Boolean(activeRecognition) || !replyBox.value.trim();
  }

  function setReplyDraft(text) {
    replyBox.value = text;
    updateReplySend();
  }

  replyBox.addEventListener("input", updateReplySend);
  replyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!activeRecognition && appendMessage({ speaker: "reply", text: replyBox.value })) {
      setReplyDraft("");
      if (!micButton.hidden) speechStatus.textContent = "";
    }
  });

  function finishSpeech(recognition, message) {
    if (activeRecognition !== recognition) return;
    clearTimeout(speechTimeout);
    activeRecognition = null;
    micButton.disabled = false;
    micButton.textContent = "Tap to speak";
    speechStatus.textContent = message;
    updateReplySend();
  }

  function setSpeechTimeout(recognition, delay, message) {
    clearTimeout(speechTimeout);
    speechTimeout = setTimeout(() => {
      if (activeRecognition !== recognition) return;
      finishSpeech(recognition, message);
      try {
        recognition.abort();
      } catch {
        // The browser may already have ended the session.
      }
    }, delay);
  }

  function startSpeech() {
    let recognition;
    let receivedText = false;
    try {
      recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onaudiostart = () => {
        if (activeRecognition !== recognition || micButton.disabled) return;
        speechStatus.textContent = "Listening…";
        setSpeechTimeout(recognition, 20000, "Listening timed out. Try a shorter reply or type it.");
      };
      recognition.onresult = (event) => {
        if (activeRecognition !== recognition) return;
        const phrases = [];
        for (let index = event.resultIndex; index < event.results.length; index++) {
          const result = event.results[index];
          if (result.isFinal) phrases.push(result[0].transcript.trim());
        }
        const transcript = phrases.filter(Boolean).join(" ");
        if (transcript) {
          receivedText = true;
          setReplyDraft([replyBox.value.trimEnd(), transcript].filter(Boolean).join(" "));
        }
      };
      recognition.onerror = (event) => {
        const message = Object.hasOwn(SPEECH_ERRORS, event.error)
          ? SPEECH_ERRORS[event.error]
          : "Speech recognition was interrupted. Try again or type your reply.";
        finishSpeech(recognition, message);
      };
      recognition.onend = () => {
        finishSpeech(recognition, receivedText
          ? "Review the reply, then tap Send reply."
          : "No speech was transcribed. Try again or type your reply.");
      };

      activeRecognition = recognition;
      micButton.textContent = "Stop listening";
      speechStatus.textContent = "Waiting for microphone access…";
      updateReplySend();
      setSpeechTimeout(recognition, 12000, "The microphone did not start. Check this site's permissions or type your reply.");
      recognition.start();
    } catch {
      const message = "Speech recognition could not start. Try again or type your reply.";
      if (activeRecognition) finishSpeech(activeRecognition, message);
      else speechStatus.textContent = message;
    }
  }

  if (window.isSecureContext === false) {
    speechStatus.textContent = "Open SignBridge over HTTPS or on localhost to use the microphone.";
  } else if (typeof SpeechRecognition === "function") {
    micButton.hidden = false;
    speechPrivacy.hidden = false;
    micButton.addEventListener("click", () => {
      if (!activeRecognition) {
        startSpeech();
        return;
      }

      const recognition = activeRecognition;
      micButton.disabled = true;
      speechStatus.textContent = "Finishing…";
      try {
        setSpeechTimeout(recognition, 5000, "Speech did not finish. You can edit or type your reply.");
        recognition.stop();
      } catch {
        finishSpeech(recognition, "Speech recognition stopped. You can edit your reply.");
      }
    });
  } else {
    speechStatus.textContent = "This browser does not support speech recognition. Type or use a quick reply.";
  }

  updateReplySend();
  return { appendMessage, setReplyDraft };
}
