import 'dotenv/config';
export default {
  expo: {
    name: 'Pbsf Live Build',
    slug: 'PitchBurners',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/splash_logo.png',
    scheme: 'myapp',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/images/splash.png',
      resizeMode: 'cover',
      backgroundColor: '#614092',
      ios: {
        fadeOutDuration: 2000,
      },
      android: {
        fadeOutDuration: 2000,
      },
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.dsignzmedia.pitchBurners',
      appStoreUrl: "https://apps.apple.com/us/app/pitch-burners/id6740053781",
      usesNonExemptEncryption: false
    },
    android: {
      adaptiveIcon: {
        playStoreUrl: "https://play.google.com/store/apps/details?id=com.dsignzmedia.pitchBurnersCricketLeague",
        foregroundImage: './assets/images/splash_logo.png',
        backgroundColor: '#614092',
        resizeMode: 'cover',
      },
      package: 'com.dsignzmedia.pitchBurners',
      networkSecurityConfig: "./network_security_config.xml",
      googleServicesFile: "./google-services.json",
      notification: {
        icon: './assets/images/splash_logo.png',
        color: '#614092',
        sounds: ['./assets/audio/pbsf.wav'],
      },
      useNextNotificationApi:true,
      newArchEnabled: false,
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/splash_logo.png',
      resizeMode: 'cover',
    },
    plugins: [
      'expo-router',
      'expo-font',
      [
        'expo-notifications',
        {
          icon: './assets/images/notification_icon.png',
          color: '#614092',
          sounds: ['./assets/audio/pbsf.wav'],
          defaultChannel: "default",
        },
      ],
      [
        'expo-build-properties',
        {
          android: {
            usesCleartextTraffic: true
          }
        }
      ]
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      API_URL_SAN: process.env.EXPO_PUBLIC_API_URL_SAN,
      API_URL_SAP: process.env.EXPO_PUBLIC_API_URL_SAP,
      API_URL_GOKUL: process.env.EXPO_PUBLIC_API_URL_GOKUL,
      ASSESTS_URL_SAN: process.env.EXPO_PUBLIC_STORAGE_URL_SAN,
      ASSESTS_URL_SAP: process.env.EXPO_PUBLIC_STORAGE_URL_SAP,
      ASSESTS_URL_GOKUL: process.env.EXPO_PUBLIC_STORAGE_URL_GOKUL,
      DEV_API_URL: process.env.EXPO_PUBLIC_DEV_API_URL,
      DEV_ASSESTS_URL: process.env.EXPO_PUBLIC_DEV_STORAGE_URL,
      ENVIRONMENT: process.env.EXPO_PUBLIC_ENVIRONMENT,
      SOCKET_URL_GOKUL: process.env.EXPO_PUBLIC_SOCKET_URL_GOKUL,
      SOCKET_URL_SAP: process.env.EXPO_PUBLIC_SOCKET_URL_SAP,
      SOCKET_URL_SAN: process.env.EXPO_PUBLIC_SOCKET_URL_SAN,
      SOCKET_URL_DEV: process.env.EXPO_PUBLIC_SOCKET_URL_DEV,
      router: {
        origin: false,
      },
      eas: {
        projectId: '831f0406-2f2a-47b5-b517-097ac5919ccb', // Official DM Projec Id Don't Change
        // projectId: '3d5c0f28-df95-4ed8-9e9d-d84fdc65eb97', // santhosh Id 
      },
    },
  },
};