import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useColorScheme } from '@/hooks/useColorScheme';
import HeaderLayout from '../components/header/index';
import CustomStatusBar from '@/components/common/customStatusBar';
import CustomSplashScreen from '@/components/common/spalshScreen';
import MatchFixture from '@/components/matches';

import { useNotification } from '@/hooks/useNotification';
import VersionCheckModal from '@/components/common/versionCheckModal';
import NetworkChecker from '@/components/common/networkChecker';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';

const FIRST_LAUNCH_KEY = 'hasLaunched';

let hasCheckedFirstLaunch = false;
let isFirstLaunchCache: boolean | null = null;

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(false); 
  const [isFirstLaunch, setIsFirstLaunch] = useState(false); 
  const hasInitialized = useRef(false);
  const contentRef = useRef<View>(null);


  useNotification();

  const [Fontsloaded] = useFonts({
    SairaRegular: require('../assets/fonts/Saira-Regular.ttf'), 
    SairaLight: require('../assets/fonts/Saira-Light.ttf'), 
    SairaMedium: require('../assets/fonts/Saira-Medium.ttf'), 
    SairaSemiBold: require('../assets/fonts/Saira-SemiBold.ttf'), 
    SairaBold: require('../assets/fonts/Saira-Bold.ttf'), 
    SairaThin: require('../assets/fonts/Saira-Thin.ttf'),
  });

  useEffect(() => {
    const checkFirstLaunch = async () => {
      if (hasCheckedFirstLaunch && isFirstLaunchCache !== null) {
        setIsFirstLaunch(isFirstLaunchCache);
        setShowSplash(isFirstLaunchCache);
        return;
      }

      try {
        const hasLaunched = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
        const isFirst = hasLaunched === null;
        
        if (isFirst) {
          await AsyncStorage.setItem(FIRST_LAUNCH_KEY, 'true');
        }
        
        isFirstLaunchCache = isFirst;
        hasCheckedFirstLaunch = true;
        setIsFirstLaunch(isFirst);
        setShowSplash(isFirst);
      } catch (error) {
        console.warn('Error checking first launch:', error);
        hasCheckedFirstLaunch = true;
        isFirstLaunchCache = false;
        setIsFirstLaunch(false);
        setShowSplash(false);
      }
    };

    if (!hasInitialized.current) {
      checkFirstLaunch();
      hasInitialized.current = true;
    }
  }, []);

  const prepare = useCallback(async () => {
    if (!isFirstLaunch) return;
    try {
      await SplashScreen.preventAutoHideAsync();
    } catch (e) {
      console.warn(e);
    } finally {
      setIsReady(true);
    }
  }, [isFirstLaunch]);

  useEffect(() => {
    prepare();
  }, [prepare]);

  useEffect(() => {
    if (Fontsloaded && isReady && showSplash && isFirstLaunch) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        SplashScreen.hideAsync();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [Fontsloaded, isReady, showSplash, isFirstLaunch]);

  if (!Fontsloaded) {
    return null;
  }

  if (showSplash && isFirstLaunch && !hasInitialized.current) {
    return <CustomSplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <CustomStatusBar>
          <View ref={contentRef} collapsable={false} style={{ flex: 1 }} pointerEvents="box-none">
            <HeaderLayout contentRef={contentRef} />
            <MatchFixture contentRef={contentRef} />
          </View>
          <VersionCheckModal/>
          <NetworkChecker/>
        </CustomStatusBar>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
