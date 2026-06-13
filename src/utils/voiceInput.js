export const startVoiceRecognition = (language, onResult, onError) => {
  if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
    onError("Voice recognition not supported in this browser. Please use Chrome.");
    return null;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const recognition = new SpeechRecognition();

  recognition.lang = language === "urdu" ? "ur-PK" : "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    onResult(transcript);
  };

  recognition.onerror = (event) => {
    onError(`Voice error: ${event.error}`);
  };

  recognition.onend = () => {
    // recognition ended
  };

  recognition.start();
  return recognition;
};

export const stopVoiceRecognition = (recognition) => {
  if (recognition) {
    recognition.stop();
  }
};