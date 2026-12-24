import { authFetch } from './api';

// Whether the server can turn a recording into text: only if whoever runs it set a key
export const isDictationEnabled = async (token) => {
  const response = await authFetch(token, 'dictation/getStatus');
  if (!response.ok) {
    throw new Error('Error fetching the dictation status');
  }
  return (await response.json()).enabled;
};

// Returns what was said, empty if nobody spoke
export const transcribe = async (token, recording, signal) => {
  const body = new FormData();
  body.append('audio', recording, 'dictation');
  const response = await authFetch(token, 'dictation/transcribe', { method: 'POST', body, signal });
  if (!response.ok) {
    const error = new Error('Error transcribing the recording');
    error.status = response.status;
    throw error;
  }
  return (await response.json()).text;
};
