import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseDb } from './firebaseClient';
import { DEFAULTS, mergeDefaults } from './siteConfigDefaults';

export async function loadSiteConfig() {
  try {
    const db = getFirebaseDb();
    const docSnap = await getDoc(doc(db, 'site_config', 'main'));
    if (docSnap.exists()) {
      return mergeDefaults(docSnap.data());
    }
  } catch (e) {
    console.error('Error loading site config:', e);
  }
  return { ...DEFAULTS };
}

export async function saveSiteConfig(config) {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'site_config', 'main'), config, { merge: true });
    return { success: true };
  } catch (e) {
    console.error('Error saving site config:', e);
    return { error: e.message };
  }
}

export function useSiteConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const data = await loadSiteConfig();
      if (!cancelled) {
        setConfig(data);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return { config: config || { ...DEFAULTS }, loading };
}
