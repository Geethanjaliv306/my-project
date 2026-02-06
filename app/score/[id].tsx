import CustomStatusBar from '@/components/common/customStatusBar';
import React from 'react';
import ScoreCard from '@/components/score';

export default function ScoreCardPage() {
  return (
    <CustomStatusBar>
        <ScoreCard/>
    </CustomStatusBar>
  )
}
