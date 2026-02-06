import { useEffect, useRef } from 'react';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';

// API URL configuration
// const API_DEV_URL = 'https://pitchburners.geohomefinder.com/api';
 const API_DEV_URL = 'https://pitchburners.com/api';
//  const API_LOCAL_URL = 'http://192.168.29.217:9001/api';
const API_URL = API_DEV_URL;
const DEV_PROJECT_ID = "831f0406-2f2a-47b5-b517-097ac5919ccb"
// const DEV_PROJECT_ID = "3d5c0f28-df95-4ed8-9e9d-d84fdc65eb97"
const PROJECT_ID = DEV_PROJECT_ID;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const useNotification = () => {
  const router = useRouter();
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    registerForPushNotifications();

    // Handle received notifications
    notificationListener.current = Notifications.addNotificationReceivedListener(
      handleNotification
    );

    // Handle notification responses (when user taps notification)
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse
    );

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  const registerForPushNotifications = async () => {
    try {
      // Remote push is not supported in Expo Go on Android (SDK 53+). Use a development build.
      // const isExpoGo = Constants.appOwnership === 'expo';
      // if (isExpoGo) {
      //   return;
      // }
      if (!Device.isDevice) {
        console.log('Push Notifications are only supported on physical devices');
        return;
      }

      // Check permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
      }

      // Configure Android notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
          sound: 'default', // or your custom sound file
        });
      }

      // Get push token
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: PROJECT_ID,
      });

      // Store token in your backend
      await storeToken(tokenData.data);

    } catch (error) {
      console.error('Error setting up push notifications:', error);
    }
  };

  const storeToken = async (token: string) => {
    try {
      const deviceInfo = await getDeviceInfo();
      
      const response = await axios.post(
        `${API_URL}/store-push-token`,
        {
          device_id: deviceInfo.deviceId,
          device_name: deviceInfo.deviceName,
          device_type: deviceInfo.deviceType,
          push_token: token,

        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        console.log('Push token stored successfully');
      }
    } catch (error) {
      console.error('Error storing push token:', error);
    }
  };

  const getDeviceInfo = async () => {
    let deviceName = Device.deviceName || 'Unknown Device';
    let deviceId = Device.modelName || 'unknown';
    let deviceType = 'web';
    
    if (Platform.OS === 'android') {
      deviceType = 'android';
    } else if (Platform.OS === 'ios') {
      deviceType = 'ios';
    }
    
    return {
      deviceId,
      deviceName,
      deviceType
    };
  };

  const handleNotification = (notification: Notifications.Notification) => {
    try {
      const data = notification.request.content.data;
      console.log('Received notification:', {
        title: notification.request.content.title,
        body: notification.request.content.body,
        data: data
      });
    } catch (error) {
      console.error('Error handling notification:', error);
    }
  };

  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    try {
      const data = response.notification.request.content.data;
      
      if (data?.match_id) {
        router.push('/matches');
      } else {
        router.push('/matches');
      }
    } catch (error) {
      console.error('Error handling notification response:', error);
      router.push('/matches');
    }
  };
};