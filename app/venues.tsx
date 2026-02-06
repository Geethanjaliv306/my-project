import React from 'react';
import CustomStatusBar from '@/components/common/customStatusBar';
import VenueComponent from '@/components/venues';
import NetworkChecker from '@/components/common/networkChecker';

export default function RegisterPage() {
  return (
      <CustomStatusBar>
        <VenueComponent/>
        <NetworkChecker/>
      </CustomStatusBar>
  )
}
