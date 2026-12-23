/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import useSpeechRecognition from "../../../hooks/useSpeechRecognition";
import { FiMic, FiMicOff } from "react-icons/fi";
import { FIELD_STYLE } from "../../../helpers/atoms/fieldStyle";
import DoctorContext from "../../../context/DoctorContext";

export default function SpeechRecognition({ consultationKey }) {
  const {
    text: recognizedText,
    listening,
    startListening,
    stopListening,
    hasRecognitionSupport,
  } = useSpeechRecognition();

  const { recognizedText: draft, setRecognizedText, draftKey, setDraftKey } = useContext(DoctorContext);

  // Coming back to the same consultation keeps what was written
  const [text, setText] = useState(draftKey === consultationKey ? draft : "");

  // Another consultation starts empty: forget the notes of the previous patient
  useEffect(() => {
    if (draftKey !== consultationKey) {
      setRecognizedText("");
      setDraftKey(consultationKey);
    }
  }, [draftKey, consultationKey, setRecognizedText, setDraftKey]);

  useEffect(() => {
    if (recognizedText) {
      setText((prevText) => prevText + " " + recognizedText);
      setRecognizedText((prevText) => prevText + " " + recognizedText);
    }
  }, [recognizedText, setRecognizedText]);

  const handleChange = (event) => {
    setText(event.target.value);
    setRecognizedText(event.target.value);
  };

  const toggleListening = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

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

      {hasRecognitionSupport && (
        <button
          type='button'
          onClick={toggleListening}
          aria-pressed={listening}
          className={`mt-3 flex items-center gap-2 rounded-full px-4 py-2.5 font-semibold ${
            listening ? "bg-red-700 text-white" : "bg-brand-soft text-brand-dark"
          }`}
        >
          {listening ? <FiMicOff aria-hidden='true' /> : <FiMic aria-hidden='true' />}
          {listening ? "Escuchando... tocá para parar" : "Dictar las notas"}
        </button>
      )}
    </div>
  );
}
