declare module 'react-native-pulse' {
    import { Component } from 'react';
    import { ViewStyle, TextStyle } from 'react-native';

    interface PulseProps {
        color?: string;
        numPulses?: number;
        diameter?: number;
        speed?: number;
        duration?: number;
        style?: ViewStyle;
        initialDiameter?:number;
    }

    export default class Pulse extends Component<PulseProps> {}
}