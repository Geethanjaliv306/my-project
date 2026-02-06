import { router } from "expo-router";
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground} from "react-native";


export default function Home() {

    const goToLogin = () => {
        router.push('/login');
    };


    return (
        <View style={styles.dashBoardContainer}>
            <ImageBackground 
                style={styles.backgroundImage} 
                imageStyle={styles.backgroundImageStyle} 
                source={require('../../assets/images/backgrounds/drawing-baseball-player-with-bat-word-cricket-it.jpg')} 
            >
                <View style={styles.contentWrapper}>
                    <Text style={styles.title}>
                        Ready to step up with PitchBurners?
                    </Text>
                    <TouchableOpacity style={styles.startMatchCTA} onPress={goToLogin} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                        <Text style={styles.startMatchCtaText}>Login Your Squad</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    dashBoardContainer: {
        flex: 1,
        position: 'relative',
        backgroundColor: '#181c49'
    },
    backgroundImage: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1
    },
    backgroundImageStyle: {
        opacity: 0.1,
        width: '100%',
        height: '100%',
        resizeMode: 'contain'
    },
    contentWrapper: {
        alignItems: 'center',
        padding: 20,
        width: '100%'
    },
    title: {
        color: '#fff',
        fontSize: 28,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'SairaBold'
    },
    startMatchCTA: {
        backgroundColor: '#FBC638',
        width: '100%',
        padding: 15,
        borderRadius: 30,
    },
    startMatchCtaText: {
        color: '#000',
        textAlign: 'center',
        fontSize: 20,
        fontFamily: 'SairaSemiBold'
    },

});
