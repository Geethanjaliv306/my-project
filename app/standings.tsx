import CustomStatusBar from '@/components/common/customStatusBar';
import NetworkChecker from '@/components/common/networkChecker';
import Header from '@/components/header';
import { Standings } from '@/components/standings';
import React, { useRef } from 'react';
import { View } from 'react-native';


export default function StandingsPage() {
  const contentRef = useRef<View>(null);

  return (
    <CustomStatusBar>
        <View ref={contentRef} collapsable={false} style={{flex:1}}>
          <Header contentRef={contentRef}/>
          <Standings contentRef={contentRef}/>
        </View>
        <NetworkChecker/>
    </CustomStatusBar>
  )
}