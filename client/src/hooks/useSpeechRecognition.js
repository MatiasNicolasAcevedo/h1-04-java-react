import { useEffect, useRef, useState } from "react";
import { NO_CONNECTION, NO_MICROPHONE, NO_PERMISSION, NO_VOICE } from "./dictationMessages";

let recognition = null;

if ("webkitSpeechRecognition" in window) {
  recognition = new window.webkitSpeechRecognition();
  recognition.continuous = true;
  recognition.lang = "es-AR";
}

const MESSAGES = {
  "not-allowed": NO_PERMISSION,
  "service-not-allowed": NO_PERMISSION,
  "audio-capture": NO_MICROPHONE,
  "no-speech": NO_VOICE,
  aborted: null,
};

// Dictation with the speech recognition of the browser. onText gets each sentence as it is understood.
const useSpeechRecognition = (onText) => {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const handleText = useRef(onText);

  useEffect(() => {
    handleText.current = onText;
  }, [onText]);

  useEffect(() => {
    if (!recognition) return;
    recognition.onresult = (event) => {
      [...event.results].slice(event.resultIndex).forEach(([best]) => handleText.current(best.transcript.trim()));
    };
    recognition.onerror = (event) => {
      setError(event.error in MESSAGES ? MESSAGES[event.error] : NO_CONNECTION);
    };
    // The browser also ends by itself, for example after a silence
    recognition.onend = () => setStatus("idle");
    // Leaving with the microphone on must not add what is said later to the next patient
    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
    };
  }, []);

  const start = () => {
    setError(null);
    setStatus("listening");
    recognition.start();
  };

  // The last sentence arrives after stopping, before the end
  const stop = () => {
    setStatus("transcribing");
    recognition.stop();
  };

  return { status, error, start, stop, isSupported: !!recognition };
};

export default useSpeechRecognition;
