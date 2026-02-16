import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

let notificationHandlerConfigured = false;

async function getNotificationsModule() {
  if (Platform.OS === 'web') return null;
  try {
    // Lazy-load to avoid Expo Go limitations crashing at import-time.
    const mod = await import('expo-notifications');
    return mod;
  } catch (e) {
    console.warn('Notifications unavailable in this runtime:', e?.message || e);
    return null;
  }
}

async function ensureNotificationHandler() {
  if (notificationHandlerConfigured) return;
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  notificationHandlerConfigured = true;
}

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web') {
    return null;
  }

  // Expo Go (SDK 53+) does not support remote push notifications.
  // Keep the app usable by skipping push token registration.
  if (Constants?.appOwnership === 'expo') {
    console.warn('Expo Go detected: skipping push token registration.');
    return null;
  }

  const Notifications = await getNotificationsModule();
  if (!Notifications) return null;

  await ensureNotificationHandler();

  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }

    // Development builds can enable this (requires correct projectId / EAS setup)
    // token = (await Notifications.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId }))?.data;
  } else {
    // alert('Must use physical device for Push Notifications');
    // For local notifications in emulator, this is fine usually.
  }

  return token;
}

export async function scheduleMedicationReminder(medicineName, hours, minutes) {
  if (Platform.OS === 'web') {
    return null;
  }

  const Notifications = await getNotificationsModule();
  if (!Notifications) return null;

  await ensureNotificationHandler();

  // Schedules a daily notification
  const trigger = {
    hour: hours,
    minute: minutes,
    repeats: true,
  };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Medication Reminder",
      body: `It's time to take your ${medicineName}`,
      sound: true,
    },
    trigger,
  });
  
  return id;
}

export async function cancelAllNotifications() {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
