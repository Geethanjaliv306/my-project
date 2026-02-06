import { LinearGradient } from "expo-linear-gradient";
import React, { useState, useEffect } from "react";
import { View, Text, Modal, Animated, TouchableOpacity, Pressable, StyleSheet, Dimensions, Platform , Image} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASSESTS_URL } from "@/app/services/service";
import CustomToast from "../common/toaster";
import { Ionicons } from '@expo/vector-icons';
import NetworkChecker from "../common/networkChecker";

const { height: screenHeight } = Dimensions.get('window');
const ANIMATION_DURATION = 300;

const SelectTeamModal = ({ visible, onClose, onOpenTeamSelectionList, onOpenSelectUmpireModal, onUploadData , selectedTeamA , selectedTeamB , teamData, selectTeamStatus, selectedTeamId, onSelectTeamId, TeamId }: any) => {
    if (!visible) return null;
    const [showModal, setShowModal] = useState(false);
    const translateY = React.useRef(new Animated.Value(screenHeight)).current;
    const overlayOpacity = React.useRef(new Animated.Value(0)).current;
    const [team, setTeam] = useState('');
    const [teamNameA, setTeamNameA] = useState('');
    const [teamNameB, setTeamNameB] = useState('');
    const [teamLogoA, setTeamLogoA] = useState(''); 
    const [teamLogoB, setTeamLogoB] = useState(''); 
    const [toastVisible, setToastVisible] = useState(false);
    const [TeamLogoA, SetTeamLogoA] = useState('');
    const [TeamLogoB, SetTeamLogoB] = useState('');
    const [teamFilledA, setTeamFilledA] = useState(false);
    const [teamFilledB, setTeamFilledB] = useState(false);

    useEffect(() => {
        const getSelectedTeam = async () => {
            try {
                const selectedTeamA = await AsyncStorage.getItem('selectedTeamA');
                const selectedTeamB = await AsyncStorage.getItem('selectedTeamB');
    
                if (selectedTeamA) {
                    const teamAData = JSON.parse(selectedTeamA);
                    setTeamNameA(teamAData.teamName);
                    setTeamLogoA(teamAData.teamLogo);
                    setTeamFilledA(teamAData.TeamFilled);
                }
                
                if (selectedTeamB) {
                    const teamBData = JSON.parse(selectedTeamB);
                    setTeamNameB(teamBData.teamName);
                    setTeamLogoB(teamBData.teamLogo);
                    setTeamFilledB(teamBData.TeamFilled);
                }
            } catch (error) {
                console.error('Failed to retrieve team data:', error);
            }
        };
        getSelectedTeam();
    }, [visible]);

    useEffect(() => {
        if (teamData) {
            SetTeamLogoA(teamData.teamA_logo);
            SetTeamLogoB(teamData.teamB_logo);
        }
    }, [teamData]); 

    const handleTeamSelection = (teamName: string, teamId: any, scheduleMatchId: any) => {

        console.log("teamiddddddddd" , teamId);
        if (!teamId) {
            console.log("teamId is null or undefined. Returning early.");
            return;
        }

        setTeam(teamName);
        if (onSelectTeamId) {
            console.log("teamiddddddddd after" , teamId);

            onSelectTeamId(teamId);
        }

        const uploadData = {
            team: teamName,
            teamName: teamName === 'teamA' ? 'Team A Name' : 'Team B Name',
            players: [],
            Captain: 'Captain Name',
            'Wicket Keeper': 'Wicket Keeper Name',
            '12th Men': '12th Man Name',
            TwelththMenID: '',
            CaptainID: '' ,
            WicketKeeperID: '', 
        };
        onUploadData(uploadData);
        onOpenTeamSelectionList(teamName , teamId, scheduleMatchId);
    };

    useEffect(() => {
        if (visible) {
            setShowModal(true);
            Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
                Animated.timing(overlayOpacity, {
                    toValue: 1,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                })
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(translateY, {
                    toValue: screenHeight,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
                Animated.timing(overlayOpacity, {
                    toValue: 0,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                })
            ]).start(() => setShowModal(false));
        }
    }, [visible]);

    const handleStartPress = () => {
        if (!teamNameA || !teamNameB) {
            setToastVisible(true);
        } else {
            onOpenSelectUmpireModal();
        }
    };

    const GlowingCheckmark = () => (
        <View style={{
            position: 'absolute',
            top: -5,
            right: -5,
            zIndex: 999,
            backgroundColor: 'white',
            borderRadius: 12,
            padding: 2,
        }}>
            <Ionicons 
                name="checkmark-circle" 
                size={30} 
                color="#4CAF50"
            />
        </View>
    );

    const GlowingCheckmarks = () => (
        <Animated.View style={styles.checkmarkWrapper}>
            <View style={styles.checkmarkBackground}>
                <Ionicons 
                    name="checkmark-circle" 
                    size={28} 
                    color="#4CAF50"
                />
            </View>
        </Animated.View>
    );
    
    const AnimatedTeamCircle = ({ children, isSelected }) => {
        const pulseAnim = useState(new Animated.Value(1))[0];
        const shadowAnim = useState(new Animated.Value(0))[0];
    
        useEffect(() => {
            if (!isSelected) {
                Animated.loop(
                    Animated.parallel([
                        Animated.sequence([ 
                            Animated.timing(pulseAnim, {
                                toValue: 1.05,
                                duration: 1500,
                                useNativeDriver: true,
                            }),
                            Animated.timing(pulseAnim, {
                                toValue: 1,
                                duration: 1500,
                                useNativeDriver: true,
                            }),
                        ]),
                        // Shadow animation
                        Animated.sequence([
                            Animated.timing(shadowAnim, {
                                toValue: 10,
                                duration: 1500,
                                useNativeDriver: true,
                            }),
                            Animated.timing(shadowAnim, {
                                toValue: 2,
                                duration: 1500,
                                useNativeDriver: true,
                            }),
                        ])
                    ])
                ).start()
            } else {
                pulseAnim.setValue(1);
                shadowAnim.setValue(0);
            }
        }, [isSelected]);
    
        return (
            <Animated.View 
                style={[ 
                    styles.teamCircle, 
                    { 
                        transform: [{ scale: pulseAnim }],
                        shadowOpacity: 0.5,
                        shadowColor: '#614092',
                        shadowOffset: { width: 0, height: 0 },
                        shadowRadius: shadowAnim,
                        elevation: shadowAnim,
                    }
                ]}
            >
                {children}
            </Animated.View>
        );
    };
    
    return (
        <Modal
            transparent={true}
            visible={Platform.OS === 'ios' ? visible : showModal}
            animationType={Platform.OS === 'ios' ? 'slide' : 'none'}
            onRequestClose={onClose}
        >
            <NetworkChecker/>
            <Animated.View style={[styles.modalOverlay, { opacity: overlayOpacity }]}>
                <Pressable 
                    style={styles.modalOverlay} 
                    onPress={onClose}
                />
            </Animated.View>

            <Animated.View
                style={[styles.modalContent, { transform: [{ translateY }] }]}
            >
                <View style={styles.modalHeader}>
                    <Text style={styles.modalHeaderText}>Select Team</Text>
                </View>

                <View style={styles.teamSelectionContainer}>
                    <TouchableOpacity 
                        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                        onPress={() => teamData?.teamAId && handleTeamSelection('teamA', teamData.teamAId, teamData.scheduleMatchId)}
                    >
                        <AnimatedTeamCircle isSelected={teamFilledA}>
                            {TeamLogoA ? (
                                <Image 
                                    style={styles.teamImage} 
                                    source={{ 
                                        uri: `${ASSESTS_URL}/team_logos/${TeamLogoA}` 
                                            ? `${ASSESTS_URL}/team_logos/${teamData?.teamA_logo}` 
                                            : `${ASSESTS_URL}/team_logos/${TeamLogoA}`
                                    }} 
                                />
                            ) : (
                                <Text style={styles.teamCircleText}>Select Team A</Text>
                            )}
                        </AnimatedTeamCircle>
                        {teamFilledA && <GlowingCheckmarks />}
                    </TouchableOpacity>

                    <View style={styles.vsContainer}>
                        <View style={styles.divider} />
                        <View style={styles.vsCircle}>
                            <Text style={styles.vsText}>VS</Text>
                        </View>
                    </View>

                    <TouchableOpacity 
                        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
                        onPress={() => teamData?.teamBId && handleTeamSelection("teamB", teamData.teamBId, teamData.scheduleMatchId)}
                    >
                        <AnimatedTeamCircle isSelected={teamFilledB}>
                            {TeamLogoB ? (
                                <Image 
                                    style={styles.teamImage} 
                                    source={{ 
                                        uri: `${ASSESTS_URL}/team_logos/${TeamLogoB}` 
                                            ? `${ASSESTS_URL}/team_logos/${teamData?.teamB_logo}` 
                                            : `${ASSESTS_URL}/team_logos/${TeamLogoB}`
                                    }} 
                                />
                            ) : (
                                <Text style={styles.teamCircleText}>Select Team B</Text>
                            )}
                        </AnimatedTeamCircle>
                        {teamFilledB && <GlowingCheckmarks />}
                    </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={handleStartPress}  style={[styles.buttonContainer, (teamFilledA && teamFilledB) ? {} : styles.disabledButtonContainer]} disabled={!teamFilledA || !teamFilledB} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                    <LinearGradient
                        colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                        start={{ x: 0.1, y: 0.1 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.startButton}
                    >
                        <Text style={styles.startButtonText}>Start</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
            <CustomToast
                message="Please Select Players!"
                visible={toastVisible}
                onHide={() => setToastVisible(false)}
                backgroundColor="#D9534F"
                textColor="#fff"
                borderColor='#D9534F'
            />
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    modalHeader: {
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#dee2e6',
    },
    modalHeaderText: {
        fontSize: 18,
        fontFamily: 'SairaSemiBold',
    },
    teamCircleText: {
        fontSize: 18,
        fontFamily: 'SairaRegular',
    },
    vsText: {
        fontFamily: 'SairaRegular',
        fontSize: 16,
        color: '#23004b',
        textAlign: 'center',
    },
    teamSelectionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#dee2e6',
        paddingVertical: 20,
        paddingHorizontal: 4,
    },
    teamCircle: {
        width: 130,
        height: 130,
        borderRadius: 65,
        borderWidth: 0.5,
        borderColor: '#e0e1e1',
        alignItems: 'center',
        justifyContent: 'center',
        overflow:'hidden',
        backgroundColor: 'white',
    },
    vsContainer: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        height: 130,
    },
    divider: {
        position: 'absolute',
        width: 1,
        height: '100%',
        backgroundColor: '#ccc',
    },
    vsCircle: {
        backgroundColor: '#f1f1f1',
        borderWidth: 1,
        borderColor: '#e0e1e1',
        borderRadius: 24,
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    buttonContainer: {
        borderRadius: 30,
        overflow: 'hidden',
        width: '75%',
        alignSelf: 'center',
        marginVertical: 20,
    },
    startButton: {
        paddingVertical: 12,
        borderRadius: 5,
        alignItems: 'center',
    },
    startButtonText: {
        color: '#fff',
        fontFamily: 'SairaSemiBold',
        fontSize: 18,
    },
    teamImage: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
        objectFit:'contain',
        overflow:'hidden'
    },
    checkmarkContainer: {
        position: 'absolute',
        top: -10,
        right: -10,
        backgroundColor: 'rgba(0, 255, 0, 0.2)',
        borderRadius: 15,
        padding: 4,
    },
    container: {
        position: 'absolute',
        top: -5,
        right: -5,
        zIndex: 1,
    },
    checkmark: {
        backgroundColor: 'white',
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    disabledButtonContainer: {
        opacity: 0.5,
    },
    checkmarkWrapper: {
        position: 'absolute',
        top: 0,
        right: 0,
        elevation: 6,
        zIndex: 999,
    },
    checkmarkBackground: {
        backgroundColor: 'white',
        borderRadius: 14,
        padding: 0,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
});

export default SelectTeamModal;
