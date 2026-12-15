/**
 * OneSignal Web SDK — service wrapper
 *
 * App ID: 8c451a62-9be4-4fd3-a349-9134f185c421
 *
 * The OneSignal global is injected by the CDN script in index.html.
 * This module provides typed helpers for init, permission, and user identity.
 * All calls are guarded — safe to call before the SDK script has loaded.
 */

const APP_ID = '8c451a62-9be4-4fd3-a349-9134f185c421';

/** Resolve OneSignal global once the SDK script has initialised */
function os(): OneSignalSDK | null {
  return typeof window !== 'undefined' ? (window as any).OneSignalDeferred ?? null : null;
}

/** Push a callback onto OneSignalDeferred queue (SDK pattern — supports async callbacks) */
function push(fn: (onesignal: OneSignalSDK) => void | Promise<void>): void {
  if (typeof window === 'undefined') return;
  const w = window as any;
  w.OneSignalDeferred = w.OneSignalDeferred || [];
  w.OneSignalDeferred.push(fn);
}

/**
 * Initialise the OneSignal SDK.
 * Matches the official OneSignal v16 snippet exactly:
 *   OneSignalDeferred.push(async function(OneSignal) { await OneSignal.init({ appId }) })
 * Call once at app startup. Safe to call multiple times — OneSignal ignores duplicate inits.
 */
export function initOneSignal(): void {
  push(async (OneSignal) => {
    await OneSignal.init({
      appId: APP_ID,
    });
  });
}

/**
 * Request push-notification permission and subscribe the user.
 * Returns true if permission was granted, false otherwise.
 */
export async function requestOneSignalPermission(): Promise<boolean> {
  return new Promise((resolve) => {
    push(async (OneSignal) => {
      try {
        await OneSignal.Notifications.requestPermission();
        resolve(OneSignal.Notifications.permission);
      } catch {
        resolve(false);
      }
    });
  });
}

/** Returns the current browser notification permission state. */
export function getOneSignalPermission(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  // Access synchronously if the instance is already resolved
  const instance: OneSignalSDK | undefined = w.OneSignal;
  if (instance?.Notifications?.permission !== undefined) {
    return instance.Notifications.permission as boolean;
  }
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

/**
 * Associate the logged-in Supabase user with their OneSignal subscription.
 * Allows sending targeted push notifications to specific users.
 * Call after a successful sign-in.
 */
export function oneSignalLogin(userId: string): void {
  push((OneSignal) => {
    OneSignal.login(userId).catch(() => {
      // Non-fatal — user just won't be individually targetable
    });
  });
}

/**
 * Remove the user association from OneSignal.
 * Call on sign-out so notifications are no longer tied to the user identity.
 */
export function oneSignalLogout(): void {
  push((OneSignal) => {
    OneSignal.logout().catch(() => {});
  });
}

/**
 * Opt the device out of push notifications programmatically.
 * Does NOT revoke browser permission — only stops OneSignal from sending.
 */
export function oneSignalOptOut(): void {
  push((OneSignal) => {
    OneSignal.User.PushSubscription.optOut().catch(() => {});
  });
}

/**
 * Opt back in after a previous opt-out.
 */
export function oneSignalOptIn(): void {
  push((OneSignal) => {
    OneSignal.User.PushSubscription.optIn().catch(() => {});
  });
}

// ── Minimal ambient types ─────────────────────────────────────────────────
// OneSignal doesn't ship TS types via npm for the CDN build.
// We declare just what we use here.
interface OneSignalSDK {
  init(options: {
    appId: string;
    serviceWorkerPath?: string;
    serviceWorkerUpdaterPath?: string;
    autoResubscribe?: boolean;
    promptOptions?: Record<string, unknown>;
  }): Promise<void>;
  login(externalId: string): Promise<void>;
  logout(): Promise<void>;
  Notifications: {
    permission: boolean;
    requestPermission(): Promise<void>;
  };
  User: {
    PushSubscription: {
      optIn(): Promise<void>;
      optOut(): Promise<void>;
    };
  };
}
