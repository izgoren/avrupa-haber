export interface RemoteVersionCheck {
  hasNewBuild: boolean;
  remoteVersion?: string;
  remoteBuildId?: string;
}

const CURRENT_BUILD_ID = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : '';

export async function checkRemoteBuildVersion(): Promise<RemoteVersionCheck> {
  if (import.meta.env.DEV || typeof window === 'undefined' || !navigator.onLine) {
    return { hasNewBuild: false };
  }

  try {
    const base = import.meta.env.BASE_URL || '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const res = await fetch(`${normalizedBase}version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return { hasNewBuild: false };

    const data = (await res.json()) as { version?: string; buildId?: string };
    const remoteBuildId = typeof data?.buildId === 'string' ? data.buildId.trim() : '';
    const remoteVersion = typeof data?.version === 'string' ? data.version.trim() : undefined;

    if (!remoteBuildId || !CURRENT_BUILD_ID) {
      return { hasNewBuild: false, remoteVersion, remoteBuildId };
    }

    return {
      hasNewBuild: remoteBuildId !== CURRENT_BUILD_ID,
      remoteVersion,
      remoteBuildId,
    };
  } catch {
    return { hasNewBuild: false };
  }
}

export async function clearWorkboxAndRuntimeCaches(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter(
          (name) =>
            name.startsWith('workbox-precache') ||
            name.includes('api-data-cache') ||
            name.includes('news-api-cache') ||
            name.startsWith('course-vectors-cache') ||
            name.startsWith('drmac-audio-index-cache') ||
            name.startsWith('drmac-audio-pack-cache')
        )
        .map((name) => caches.delete(name))
    );
  } catch {
    // ignore Cache API errors
  }
}

export async function forceRefreshToLatestBuild(): Promise<void> {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        await reg.update().catch(() => {});
      }
      // If a waiting worker didn't immediately take over, clear precache & unregister so reload pulls fresh assets
      await clearWorkboxAndRuntimeCaches();
      await Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)));
    } catch {
      // fall through to reload
    }
  } else {
    await clearWorkboxAndRuntimeCaches();
  }
  window.location.reload();
}
