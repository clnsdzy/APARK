const savedParkPrefix = "apark:saved:";
const savedParksChange = "apark:saved-parks-change";

export function isParkSaved(parkId: string) {
  return window.localStorage.getItem(`${savedParkPrefix}${parkId}`) === "1";
}

export function setParkSaved(parkId: string, saved: boolean) {
  const key = `${savedParkPrefix}${parkId}`;
  if (saved) window.localStorage.setItem(key, "1");
  else window.localStorage.removeItem(key);
  window.dispatchEvent(new Event(savedParksChange));
}

export function subscribeToSavedParks(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(savedParkPrefix)) onChange();
  }

  window.addEventListener(savedParksChange, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(savedParksChange, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
