import { useRef } from 'react';
import { Animated, PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';

export function usePanResponder(animation: Animated.Value, onSwipeClose: () => void) {
    const pan = useRef(new Animated.ValueXY()).current;

    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (event: GestureResponderEvent, gestureState: PanResponderGestureState) => {
                return Math.abs(gestureState.dy) > 5;
            },
            onPanResponderMove: Animated.event(
                [null, { dy: pan.y }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (event: GestureResponderEvent, gestureState: PanResponderGestureState) => {
                if (gestureState.dy > 100) {
                    Animated.timing(pan, {
                        toValue: { x: 0, y: 500 },
                        duration: 300,
                        useNativeDriver: true,
                    }).start(() => {
                        onSwipeClose();
                        pan.setValue({ x: 0, y: 0 });
                    });
                } else {
                    Animated.spring(pan, {
                        toValue: { x: 0, y: 0 },
                        useNativeDriver: true,
                    }).start();
                }
            }
        })
    ).current;

    return {
        panHandlers: panResponder.panHandlers,
        panStyle: {
            transform: pan.getTranslateTransform()
        }
    };
}
