// Utilidades comunes: export/import de todos los datos guardados en localStorage

const APP_PREFIX = "vidapp_";

function exportAllData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(APP_PREFIX)) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key));
      } catch (e) {
        data[key] = localStorage.getItem(key);
      }
    }
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const fecha = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `vidapp-backup-${fecha}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importAllData(file, onDone) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      Object.keys(data).forEach((key) => {
        if (key.startsWith(APP_PREFIX)) {
          localStorage.setItem(key, JSON.stringify(data[key]));
        }
      });
      if (onDone) onDone(true);
    } catch (err) {
      if (onDone) onDone(false, err);
    }
  };
  reader.readAsText(file);
}

function loadData(key, fallback) {
  const raw = localStorage.getItem(APP_PREFIX + key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(APP_PREFIX + key, JSON.stringify(value));
}
