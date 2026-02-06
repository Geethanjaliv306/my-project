import CustomStatusBar from '@/components/common/customStatusBar';
import Teams from '../../components/teams/index';
import React from 'react';
import NetworkChecker from '@/components/common/networkChecker';

export default function TeamsPage() {
  return (
    <CustomStatusBar>
      <Teams/>
      <NetworkChecker/>
    </CustomStatusBar>
  )
}
