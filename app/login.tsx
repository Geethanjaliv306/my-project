import CustomStatusBar from '@/components/common/customStatusBar';
import Login from '../components/login/index';
import React from 'react';
import NetworkChecker from '@/components/common/networkChecker';

export default function LoginPage() {
  return (
    <CustomStatusBar>
      <Login/>
      <NetworkChecker/>
    </CustomStatusBar>
  )
}
