import CustomStatusBar from "@/components/common/customStatusBar"
import NetworkChecker from "@/components/common/networkChecker"
import HeaderLayout from "@/components/header"
import Statistics from "@/components/stats"
import React, { useRef } from "react"
import { View } from "react-native"

export default function Stats(){
    const contentRef = useRef<View>(null);
    

    return (
            <CustomStatusBar>
                <View ref={contentRef} collapsable={false} style={{flex:1}}>
                    <HeaderLayout contentRef={contentRef}/>
                    <Statistics contentRef={contentRef}/>
                    <NetworkChecker/>
                </View>
            </CustomStatusBar>
    )
}