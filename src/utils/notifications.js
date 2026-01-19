export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function sendNotification(title, options = {}) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/vite.svg',
      ...options
    });
  }
}

export function checkIfMonthNeedsCheckIn(resolutions) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  return resolutions.filter(resolution => {
    return !resolution.checkIns || !resolution.checkIns[currentMonth];
  });
}

export function scheduleMonthlyReminder(settings, resolutions) {
  if (!settings.notificationsEnabled) return null;

  const now = new Date();
  const reminderDay = settings.reminderDay || 15;

  let nextReminder = new Date(now.getFullYear(), now.getMonth(), reminderDay, 10, 0, 0);

  if (nextReminder <= now) {
    nextReminder.setMonth(nextReminder.getMonth() + 1);
  }

  const msUntilReminder = nextReminder - now;

  const timeoutId = setTimeout(() => {
    const needsCheckIn = checkIfMonthNeedsCheckIn(resolutions);
    if (needsCheckIn.length > 0) {
      sendNotification('Resolution Check-in Reminder', {
        body: `You have ${needsCheckIn.length} resolution(s) waiting for this month's check-in!`,
        tag: 'monthly-reminder'
      });
    }
  }, msUntilReminder);

  return timeoutId;
}

export function getNotificationStatus() {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}
