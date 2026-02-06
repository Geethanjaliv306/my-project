import React, { useRef, useEffect } from 'react';
import { View } from 'react-native';
import CustomStatusBar from '@/components/common/customStatusBar';
import NetworkChecker from '@/components/common/networkChecker';
import Header from '@/components/header';
import MatchFixture from '@/components/matches';

export default function MatchFixturePage() {
    const contentRef = useRef<View>(null);

    return (
        <CustomStatusBar>
            <View ref={contentRef} collapsable={false} style={{ flex: 1 }}>
                <Header contentRef={contentRef}/>
                <MatchFixture contentRef={contentRef} />
            </View>
            <NetworkChecker />
        </CustomStatusBar>
    );
}
