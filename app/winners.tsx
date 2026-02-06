import React, { useRef } from 'react';
import NetworkChecker from '@/components/common/networkChecker';
import CustomStatusBar  from '@/components/common/customStatusBar';
import WinnersComponent from './../components/winners/index';
import HeaderLayout from "@/components/header"
import { View } from 'react-native';

export default function WinnersPage() {
  const contentRef = useRef<View>(null);
  return (
      <CustomStatusBar>
        <View ref={contentRef} collapsable={false} style={{flex:1}}>
          <HeaderLayout contentRef={contentRef}/>
          <WinnersComponent contentRef={contentRef}/>
        </View>
        <NetworkChecker/>
      </CustomStatusBar>
  )
}
