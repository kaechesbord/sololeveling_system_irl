import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.solosystem.app',
  appName: 'Solo System',
  webDir: 'dist',
  plugins: {
    CapacitorUpdater: {
      autoUpdate: false, // Isključuje Capgo cloud, koristimo naš besplatni GitHub kod iznad
    },
  }
};

export default config;
