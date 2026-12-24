import { useEffect, useRef, useState } from "react";
import { NO_CONNECTION, NO_MICROPHONE, NO_PERMISSION, NO_VOICE, TOO_MANY } from "./dictationMessages";

export const MAX_MINUTES = 5;

// Dictation that records the voice and has `transcribe(recording, signal)` turn it into text, for onText.
// The recording lives only in memory, and only until it is transcribed.
const useRecordedDictation = (transcribe, onText) => {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  // A recording that could not be transcribed, to try again without repeating it aloud
  const [failedRecording, setFailedRecording] = useState(null);
  const recorder = useRef(null);
  const session = useRef(null);

  // Leaving turns off the microphone and drops the recording: it is about this patient
  useEffect(() => () => session.current?.abort(), []);

  const newSession = () => {
    session.current = new AbortController();
    setError(null);
    setFailedRecording(null);
    return session.current.signal;
  };

  const send = async (recording, signal) => {
    setStatus("transcribing");
    try {
      const text = await transcribe(recording, signal);
      if (signal.aborted) return;
      if (text) onText(text);
      else setError(NO_VOICE);
    } catch (error) {
      if (signal.aborted) return;
      setError(error.status === 429 ? TOO_MANY : NO_CONNECTION);
      setFailedRecording(recording);
    }
    setStatus("idle");
  };

  const record = (stream, signal) => {
    const chunks = [];
    // Enough for a voice, and small to send
    recorder.current = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    const { mimeType } = recorder.current;
    const stopRecording = () => {
      if (recorder.current.state !== "inactive") recorder.current.stop();
    };
    const limit = setTimeout(stopRecording, MAX_MINUTES * 60 * 1000);
    recorder.current.ondataavailable = ({ data }) => chunks.push(data);
    recorder.current.onstop = () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      if (!signal.aborted) send(new Blob(chunks, { type: recorder.current.mimeType || mimeType }), signal);
    };
    signal.addEventListener("abort", stopRecording);
    recorder.current.start();
    setStatus("listening");
  };

  const start = async () => {
    const signal = newSession();
    setStatus("starting");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!signal.aborted) return record(stream, signal);
    } catch (error) {
      if (!signal.aborted) {
        setError(error.name === "NotAllowedError" ? NO_PERMISSION : NO_MICROPHONE);
        setStatus("idle");
      }
    }
    // Left while the browser asked for permission, or it cannot record
    stream?.getTracks().forEach((track) => track.stop());
  };

  const stop = () => recorder.current.stop();

  const retry = failedRecording && (() => send(failedRecording, newSession()));

  // Without HTTPS, except in localhost, the browser gives no access to the microphone
  const isSupported = !!navigator.mediaDevices?.getUserMedia && "MediaRecorder" in window;

  return { status, error, start, stop, retry, isSupported };
};

export default useRecordedDictation;
