import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { hydratePersistentStorage } from './utils/persistentStorage';

// Obavezno: javlja sistemu da se trenutna verzija uspješno pokrenula
CapacitorUpdater.notifyAppReady();

// Funkcija koja provjerava najnoviji release na tvom GitHubu
async function checkForUpdates() {
  try {
    // Zamijeni TVOJE_IME i IME_REPOZITORIJA sa svojim podacima sa GitHuba
    const res = await fetch('https://api.github.com/repos/kaechesbord/sololeveling_system_irl/releases/latest');
    const data = await res.json();
    const latestVersion = data.tag_name; // npr. "v1.0.1"
    const zipAsset = data.assets?.find((a: any) => a.name === 'dist.zip');

    const current = await CapacitorUpdater.current();
    
    if (zipAsset && latestVersion && current.bundle.version !== latestVersion) {
      const bundle = await CapacitorUpdater.download({
        url: zipAsset.browser_download_url,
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
