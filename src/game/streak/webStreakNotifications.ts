export function webStreakNotificationsSupported(): boolean {
  return typeof window !== 'undefined' && window.isSecureContext
    && 'Notification' in window && 'serviceWorker' in navigator;
}

export async function requestWebStreakNotifications(): Promise<NotificationPermission | 'unavailable'> {
  if (!webStreakNotificationsSupported()) return 'unavailable';
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    await navigator.serviceWorker.register('/streak-reminder-sw.js');
  }
  return permission;
}

export async function showWebStreakNotification(title: string, body: string): Promise<void> {
  if (!webStreakNotificationsSupported() || Notification.permission !== 'granted') return;
  await navigator.serviceWorker.register('/streak-reminder-sw.js');
  const worker = await navigator.serviceWorker.ready;
  await worker.showNotification(title, { body, tag: 'lifequest-streak-reminder' });
}
