/**
 * OneSignal SDK Worker — required for Web Push on all browsers.
 *
 * OneSignal v16 looks for this file at /OneSignalSDKWorker.js (root scope).
 * It MUST simply importScripts the OneSignal SW bundle — no other code needed.
 *
 * This file is served statically from /public and must remain at the root path.
 */
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
