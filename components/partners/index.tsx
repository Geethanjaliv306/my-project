import React, { useEffect, useState, useCallback } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView, 
    Image, 
    TouchableOpacity, 
    Linking,
    Dimensions,
    RefreshControl,
    Animated,
    LinearGradient
} from 'react-native';
import { getDataForPartners } from '@/app/services/service';
import { ASSESTS_URL } from '@/app/services/service';
import ShareButton from '../common/shareButton';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 8;
const CARD_WIDTH = (width - 48) / 2;

const ShimmerPlaceholder = () => {
    const shimmerAnimated = new Animated.Value(0);

    useEffect(() => {
        const shimmerAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnimated, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnimated, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        shimmerAnimation.start();
        return () => shimmerAnimation.stop();
    }, []);

    const translateX = shimmerAnimated.interpolate({
        inputRange: [0, 1],
        outputRange: [-CARD_WIDTH, CARD_WIDTH],
    });

    return (
        <View style={styles.shimmerCard}>
            <View style={styles.shimmerImageContainer}>
                <Animated.View
                    style={[
                        StyleSheet.absoluteFill,
                        {
                            transform: [{ translateX }],
                            backgroundColor: 'rgba(255, 255, 255, 0.3)',
                        },
                    ]}
                />
            </View>
            <View style={styles.shimmerText}>
                <Animated.View
                    style={[
                        StyleSheet.absoluteFill,
                        {
                            transform: [{ translateX }],
                            backgroundColor: 'rgba(255, 255, 255, 0.3)',
                        },
                    ]}
                />
            </View>
        </View>
    );
};

const Partners = ({contentRef}) => {
    const [partnersData, setPartnersData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const fadeAnim = new Animated.Value(0);

    const fetchPartners = async () => {
        setLoading(true)
        try {
            const data = await getDataForPartners();
            setPartnersData(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching partners:', error);
            setLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchPartners();
        setRefreshing(false);
    }, []);

    useEffect(() => {
        fetchPartners();
    }, []);

    useEffect(() => {
        if (!loading) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }).start();
        }
    }, [loading]);

    const handlePartnerPress = async (link) => {
        if (link) {
            try {
                const supported = await Linking.canOpenURL(link);
                if (supported) {
                    await Linking.openURL(link);
                } else {
                    console.log("Cannot open URL:", link);
                }
            } catch (error) {
                console.error("Error opening URL:", error);
            }
        }
    };

    const renderPartnerCard = (partner) => {
        const scale = new Animated.Value(1);
        
        const onPressIn = () => {
            Animated.spring(scale, {
                toValue: 0.95,
                useNativeDriver: true,
            }).start();
        };

        const onPressOut = () => {
            Animated.spring(scale, {
                toValue: 1,
                useNativeDriver: true,
            }).start();
        };

        return (
            <TouchableOpacity
                key={partner.id}
                onPress={() => handlePartnerPress(partner.link)}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                disabled={!partner.link}
                activeOpacity={0.5}
            >
                <Animated.View style={[
                    styles.partnerCard,
                    { transform: [{ scale }] }
                ]}>
                    <Image
                        source={{ uri: `${ASSESTS_URL}/partners/${partner.image}` }}
                        style={styles.partnerImage}
                        resizeMode="contain"
                    />
                    {/* <Text style={styles.partnerName}>{partner.title}</Text> */}
                </Animated.View>
            </TouchableOpacity>
        );
    };

    const renderShimmerLoading = () => {
        const shimmerCards = Array(6).fill(null).map((_, index) => (
            <ShimmerPlaceholder key={index} />
        ));

        return (
            <View style={styles.partnersGrid}>
                {shimmerCards}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerText}>Our Partners</Text>
                <View style={styles.shareButtonContainer}>
                    <ShareButton viewRef={contentRef} marginLeft={0} marginRight={0}/>
                </View>
            </View>
            
            <ScrollView 
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#8542D8']}
                    />
                }
            >
                <Animated.View style={[
                    styles.content,
                    { opacity: fadeAnim }
                ]}>
                    <View style={styles.partnersGrid}>
                        {loading ? (
                            renderShimmerLoading()
                        ) : (
                            partnersData && Object.values(partnersData).map(partnerArray => (
                                partnerArray.map(partner => renderPartnerCard(partner))
                            ))
                        )}
                    </View>
                </Animated.View>
            </ScrollView>
        </View>
    );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#8542D8',
        paddingVertical: 12,
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    headerText: {
        color: '#fff',
        fontSize: 20,
        fontFamily: 'SairaSemiBold',
        letterSpacing: 1,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 16,
    },
    subheaderText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
        fontFamily: 'SairaSemiBold',
    },
    partnersGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    partnerCard: {
        width: CARD_WIDTH,
        height: CARD_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    partnerImage: {
        width: '100%',
        height: '70%',
        marginBottom: 8,
    },
    partnerName: {
        fontSize: 14,
        color: '#444',
        textAlign: 'center',
        fontFamily: 'SairaSemiBold',
    },
    shareButtonContainer:{
        position: 'absolute',
        right: 14,
        top: 14,
    },
    shimmerCard: {
        width: CARD_WIDTH,
        height: CARD_WIDTH,
        backgroundColor: '#e0e0e0',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        overflow: 'hidden',
    },
    shimmerImageContainer: {
        width: '100%',
        height: '70%',
        backgroundColor: '#f0f0f0',
        marginBottom: 8,
        overflow: 'hidden',
    },
    shimmerText: {
        width: '80%',
        height: 14,
        backgroundColor: '#f0f0f0',
        alignSelf: 'center',
        overflow: 'hidden',
    },
});

export default Partners;