export function createChat({ conversationList, replyBox, replyForm, micButton }) {
  const replySend = replyForm.querySelector('button[type="submit"]');
  const speechPrivacy = replyForm.querySelector("#speechPrivacy");
  const speechStatus = replyForm.querySelector("#speechStatus");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;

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
      speechStatus.textContent = "";
    }
  });

  function finishSpeech(recognition, message) {
    if (activeRecognition !== recognition) return;
    activeRecognition = null;
    micButton.disabled = false;
    micButton.textContent = "Tap to speak";
    speechStatus.textContent = message;
    updateReplySend();
  }

  function startSpeech() {
    let recognition;
    let receivedText = false;
    try {
      recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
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
        const message = event.error === "not-allowed" || event.error === "service-not-allowed"
          ? "Microphone permission is blocked. You can still type or use a quick reply."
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
      speechStatus.textContent = "Listening…";
      updateReplySend();
      recognition.start();
    } catch {
      const message = "Speech recognition could not start. Try again or type your reply.";
      if (activeRecognition) finishSpeech(activeRecognition, message);
      else speechStatus.textContent = message;
    }
  }

  if (typeof SpeechRecognition === "function") {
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
        recognition.stop();
      } catch {
        finishSpeech(recognition, "Speech recognition stopped. You can edit your reply.");
      }
    });
  }

  updateReplySend();
  return { appendMessage, setReplyDraft };
}
