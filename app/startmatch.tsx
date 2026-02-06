import CustomStatusBar from '@/components/common/customStatusBar';
import React from 'react';
import StartMatchScreen from '@/components/startmatch';
import HeaderLayout from '@/components/header';
import NetworkChecker from '@/components/common/networkChecker';

export default function ScoreCardPage() {
  return (
    <CustomStatusBar>
        <HeaderLayout/>
        <StartMatchScreen/>
        <NetworkChecker/>
    </CustomStatusBar>
  )
}
