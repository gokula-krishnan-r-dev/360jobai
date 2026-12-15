/**
 * pushNotifications.ts — Push notifications disabled.
 * Firebase Messaging removed due to unsupported-browser errors crashing the app.
 * All exports are no-ops so existing callers compile without changes.
 */

export interface PushSupport {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
}

export function getPushSupport(): PushSupport {
  return { supported: false, permission: 'unsupported' };
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  return 'denied';
}

export async function subscribeToPushNotifications(_userId?: string): Promise<boolean> {
  return false;
}

export async function unsubscribeFromPushNotifications(): Promise<void> {
  // no-op
}
