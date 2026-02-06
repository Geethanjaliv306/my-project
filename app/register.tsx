import React from 'react';
import Register from '../components/register/index';
import CustomStatusBar from '@/components/common/customStatusBar';
import NetworkChecker from '@/components/common/networkChecker';

export default function RegisterPage() {
  return (
      <CustomStatusBar>
        <Register/>
        <NetworkChecker/>
      </CustomStatusBar>
  )
}
