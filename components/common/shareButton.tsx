import React, { useEffect, useState, useCallback } from 'react';
import { TouchableOpacity, View, Platform, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { EvilIcons } from '@expo/vector-icons';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

interface ShareButtonProps {
  viewRef: React.RefObject<View>;
  marginLeft?: number;
  marginRight?: number
}

const ShareButton: React.FC<ShareButtonProps> = ({ viewRef, marginLeft = 0 , marginRight = 0 }) => {

  useEffect(() => {
    console.log("📌 ShareButton received viewRef:", viewRef?.current);
  }, [viewRef]);

  console.warn('📌 ShareButton received viewRef:', viewRef);

  const [isCapturing, setIsCapturing] = useState(false);

  

  const captureView = useCallback(async () => {
    if (!viewRef.current) {
      throw new Error('View reference is null');
    }

    await new Promise(resolve => setTimeout(resolve, 500));

    return await captureRef(viewRef.current, {
      format: 'png',
      quality: 1,
      result: 'tmpfile',
    });
  }, [viewRef]);

  const shareScreen = async () => {
    if (isCapturing) return;

    setIsCapturing(true);
    let screenshotUri: string | null = null;

    try {
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error('Sharing is not available on this device');
      }

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          screenshotUri = await captureView();
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      if (!screenshotUri) throw new Error('Failed to capture screenshot');

      await Sharing.shareAsync(screenshotUri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Screenshot',
        UTI: Platform.OS === 'ios' ? 'public.png' : undefined,
      });

    } catch (error) {
      console.error('Screenshot error:', error);
      Alert.alert('Error', error.message || 'Could not capture screenshot.');
    } finally {
      setIsCapturing(false);
      if (screenshotUri) {
        FileSystem.deleteAsync(screenshotUri, { idempotent: true }).catch(console.error);
      }
    }
  };

  return (
    <TouchableOpacity onPress={shareScreen} disabled={isCapturing}  style={[styles.button, { marginLeft, marginRight }]}>
      {isCapturing ? (
        <ActivityIndicator size={24} color="white" />
      ) : (
        <EvilIcons name="share-google" size={24} color="white" />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ShareButton;
