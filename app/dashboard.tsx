import CustomStatusBar from '@/components/common/customStatusBar';
import React from 'react';
import Dashboard from '@/components/dashboard';
import HeaderLayout from '@/components/header';

export default function DashBoardPage() {
  return (
    <CustomStatusBar>
        <HeaderLayout/>
        <Dashboard/>
    </CustomStatusBar>
  )
}
