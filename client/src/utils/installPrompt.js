// Chrome and Edge announce once, soon after the first load, that the app can be installed. The event is kept
// here because the page that uses it may open later. Safari and Firefox never send it.
let prompt = null;
const listeners = new Set();

const setPrompt = (next) => {
  prompt = next;
  listeners.forEach((listener) => listener());
};

export const listenForInstallPrompt = () => {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setPrompt(event);
  });
  window.addEventListener("appinstalled", () => setPrompt(null));
};

export const subscribeToInstallPrompt = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getInstallPrompt = () => prompt;

// Says if the person accepted. The browser lets each event be used only once
export const askToInstall = async () => {
  const event = prompt;
  if (!event) return false;
  setPrompt(null);
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
};
