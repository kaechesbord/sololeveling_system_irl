import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { hydratePersistentStorage } from './utils/persistentStorage';

// Obavezno: javlja sistemu da se trenutna verzija uspješno pokrenula
if (Capacitor.isNativePlatform()) {
  CapacitorUpdater.notifyAppReady();
}

// Funkcija koja provjerava i odmah primjenjuje najnoviji update preko GitHub Pages
export async function checkForUpdates() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    localStorage.setItem('ota_debug', 'Provjeravam update...');

    // Dodatak ?t=Date.now() garantuje da mobitel ne čita staru keširanu verziju
    const res = await fetch(
      `https://kaechesbord.github.io/sololeveling_system_irl/version.json?t=${Date.now()}`,
      { cache: 'no-store' }
    );

    if (!res.ok) {
      localStorage.setItem('ota_debug', `HTTP greška: ${res.status}`);
      return;
    }

    const data = await res.json();
    const latestVersion = data.version; // npr. "v1.0.20"
    const zipUrl = data.url; // "https://kaechesbord.github.io/sololeveling_system_irl/dist.zip"

    const current = await CapacitorUpdater.current();
    localStorage.setItem('ota_debug', `Trenutna: ${current.bundle.version} | Zadnja: ${latestVersion}`);

    if (zipUrl && latestVersion && current.bundle.version !== latestVersion) {
      localStorage.setItem('ota_debug', `Preuzimam ${latestVersion}...`);

      const bundle = await CapacitorUpdater.download({
        url: `${zipUrl}?t=${Date.now()}`,
        version: latestVersion,
      });

      await CapacitorUpdater.set(bundle);
      localStorage.setItem('ota_debug', `Primijenjeno: ${latestVersion}`);

      // Odmah osvježava aplikaciju na novu verziju bez potrebe za ručnim gašenjem
      await CapacitorUpdater.reload();
    }
  } catch (e: any) {
    localStorage.setItem('ota_debug', `Greška: ${e?.message || String(e)}`);
    console.log('OTA Update greška:', e);
  }
}

async function bootstrap() {
  await Promise.race([
    hydratePersistentStorage(),
    new Promise<void>((resolve) => setTimeout(resolve, 800)),
  ]);
  checkForUpdates();
  createRoot(document.getElementById('root')!).render(<App />);
}

bootstrap();
