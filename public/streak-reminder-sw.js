self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== 'lifequest-streak-reminder') return;
  event.notification.close();
  const destination = new URL('/streak', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => client.url === destination);
    if (existing) {
      await existing.focus();
    } else {
      await self.clients.openWindow(destination);
    }
  })());
});
