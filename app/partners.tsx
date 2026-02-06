import CustomStatusBar from '@/components/common/customStatusBar';
import NetworkChecker from '@/components/common/networkChecker';
import Header from '@/components/header';
import Partners from '@/components/partners';
import React, { useRef } from 'react';
import { View } from 'react-native';

export default function PartnersPage() {
    const contentRef = useRef<View>(null);
  
  return (
    <CustomStatusBar>
        <View ref={contentRef} collapsable={false} style={{flex:1}}>
          <Header contentRef={contentRef}/>
          <Partners contentRef={contentRef}/>
        </View>
      <NetworkChecker/>
    </CustomStatusBar>
  )
}