/* eslint-disable react/prop-types */
import { useCallback, useContext, useEffect, useState } from "react";
import useSpeechRecognition from "../../../hooks/useSpeechRecognition";
import useRecordedDictation, { MAX_MINUTES } from "../../../hooks/useRecordedDictation";
import { isDictationEnabled, transcribe } from "../../../services/dictationService";
import { FiLoader, FiMic, FiMicOff } from "react-icons/fi";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import { FIELD_STYLE } from "../../../helpers/atoms/fieldStyle";
import DoctorContext from "../../../context/DoctorContext";

const BUTTONS = {
  idle: { icon: FiMic, label: "Dictar las notas", style: "bg-brand-soft text-brand-dark" },
  starting: { icon: FiMic, label: "Encendiendo el micrófono...", style: "bg-brand-soft text-brand-dark" },
  listening: { icon: FiMicOff, label: "Escuchando... tocá para parar", style: "bg-red-700 text-white" },
  transcribing: { icon: FiLoader, label: "Pasando a texto...", style: "bg-brand-soft text-brand-dark" },
};

// Who hears the audio, said before dictating: it may be about the health of the patient
const RECORDED_NOTICE =
  `Al dictar, el audio (hasta ${MAX_MINUTES} minutos por vez) se envía a Groq, un servicio externo, que lo pasa a texto. Justina no lo guarda.`;
const BROWSER_NOTICE = "Al dictar, tu navegador puede enviar el audio a su propio servicio de voz para pasarlo a texto. Justina no lo guarda.";
const ADVICE = "No digas el nombre ni el documento del paciente, y revisá el texto antes de guardarlo.";

export default function SpeechRecognition({ consultationKey, onDictatingChange }) {
  const { authData, recognizedText: draft, setRecognizedText, draftKey, setDraftKey } = useContext(DoctorContext);
  const token = authData?.token;

  // Coming back to the same consultation keeps what was written
  const [text, setText] = useState(draftKey === consultationKey ? draft : "");

  // Another consultation starts empty: forget the notes of the previous patient
  useEffect(() => {
    if (draftKey !== consultationKey) {
      setRecognizedText("");
      setDraftKey(consultationKey);
    }
  }, [draftKey, consultationKey, setRecognizedText, setDraftKey]);

  const addText = useCallback((dictated) => {
    const add = (written) => (written.trim() ? `${written.trimEnd()} ${dictated}` : dictated);
    setText(add);
    setRecognizedText(add);
  }, [setRecognizedText]);

  // With a key in the server, it transcribes; otherwise, the browser, if it can. Unknown until the server answers
  const [isRecorded, setIsRecorded] = useState(null);
  useEffect(() => {
    let current = true;
    isDictationEnabled(token)
      .catch(() => false)
      .then((enabled) => current && setIsRecorded(enabled));
    return () => {
      current = false;
    };
  }, [token]);

  const recorded = useRecordedDictation((recording, signal) => transcribe(token, recording, signal), addText);
  const recognized = useSpeechRecognition(addText);
  const { status, error, start, stop, retry, isSupported } = isRecorded ? recorded : recognized;

  useEffect(() => {
    onDictatingChange(status !== "idle");
  }, [status, onDictatingChange]);

  const handleChange = (event) => {
    setText(event.target.value);
    setRecognizedText(event.target.value);
  };

  const { icon: Icon, label, style } = BUTTONS[status];

  return (
    <div className='my-5 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'>
      <label htmlFor='consultation-notes' className='mb-2 block font-semibold text-gray-800'>
        Notas de la consulta
      </label>
      <textarea
        id='consultation-notes'
        value={text}
        onChange={handleChange}
        rows={6}
        className={`${FIELD_STYLE} resize-y`}
      ></textarea>

      {isRecorded !== null && isSupported && (
        <>
          <button
            type='button'
            onClick={status === "listening" ? stop : start}
            disabled={status === "starting" || status === "transcribing"}
            aria-pressed={status === "listening"}
            aria-describedby='dictation-notice'
            className={`mt-3 flex items-center gap-2 rounded-full px-4 py-2.5 font-semibold disabled:cursor-wait ${style}`}
          >
            <Icon aria-hidden='true' className={status === "transcribing" ? "animate-spin" : ""} />
            {label}
          </button>
          <p id='dictation-notice' className='mt-3 text-sm text-gray-600'>
            {isRecorded ? RECORDED_NOTICE : BROWSER_NOTICE} {ADVICE}
          </p>
          {error && (
            <div className='mt-3'>
              <Alert type='error' message={error} />
              {retry && (
                <Button variant='link' onClick={retry}>
                  Reintentar con lo que ya grabaste
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
