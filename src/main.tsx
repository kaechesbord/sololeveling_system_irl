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

// Funkcija koja provjerava najnoviji update preko GitHub Pages
async function checkForUpdates() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    // Dodatak ?t=Date.now() garantuje da mobitel ne čita staru keširanu verziju
    const res = await fetch(
      `https://kaechesbord.github.io/sololeveling_system_irl/version.json?t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return;

    const data = await res.json();
    const latestVersion = data.version; // npr. "v1.0.15"
    const zipUrl = data.url; // "https://kaechesbord.github.io/sololeveling_system_irl/dist.zip"

    const current = await CapacitorUpdater.current();

    if (zipUrl && latestVersion && current.bundle.version !== latestVersion) {
      const bundle = await CapacitorUpdater.download({
        url: `${zipUrl}?t=${Date.now()}`,
        version: latestVersion,
      });
      // Primijeni update sljedeći put kad korisnik zatvori/otvori aplikaciju
      await CapacitorUpdater.set(bundle);
    }
  } catch (e) {
    console.log('Nema interneta ili nema novog updatea', e);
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
