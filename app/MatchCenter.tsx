import CustomStatusBar from '@/components/common/customStatusBar';
import Header from '@/components/header';
import React from 'react';
import MatchCenter from '@/components/matches/MatchCenter/[matchId]';
import NetworkChecker from '@/components/common/networkChecker';

export default function MatchCenterPage() {
  return (
    <CustomStatusBar>
      <Header/>
      <MatchCenter/>
      <NetworkChecker/>
    </CustomStatusBar>
  )
}
