import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ImageBackground, View, StyleSheet, TouchableOpacity } from "react-native"

export default function RegisterBannerComponent() {

    const redirectToHome = () => {
        router.navigate('/')
    }
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                    <TouchableOpacity onPress={redirectToHome} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
            </View>
            <ImageBackground
                style={styles.bgImage}
                source={require('../../assets/images/backgrounds/register-bg.jpg')}
                imageStyle={styles.imageStyle}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 200,
        position:'relative'
    },
    bgImage: {
        width: '100%',
        height: '100%',
        resizeMode:'cover'
    },
    imageStyle: {
        height:300,
        width:'auto'
    },
    header: {
        position:'absolute',
        zIndex:99,
        left:6,
        top:6
    },
    backButton: {
        fontSize: 24,
        color: 'white',
    },
});
