import CustomStatusBar from '@/components/common/customStatusBar';
import NetworkChecker from '@/components/common/networkChecker';
import Header from '@/components/header';
import React, { useRef } from 'react';
import Gallery from '@/components/gallery';
import { View } from 'react-native';

export default function GalleryPage() {
    const contentRef = useRef<View>(null);
  
  return (
    <CustomStatusBar>
        <View ref={contentRef} collapsable={false} style={{flex:1}}>
          <Header contentRef={contentRef}/>
          <Gallery contentRef={contentRef}/>
        </View>
      <NetworkChecker/>
    </CustomStatusBar>
  )
}