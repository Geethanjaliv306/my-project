import React, { useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    Modal,
    Animated,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Platform,
    Image,
    FlatList,
    TextInput
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { fetchTeamCaptain, fetchTeams } from "@/app/services/service";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ASSESTS_URL } from "@/app/services/service";
import CustomToast from "../common/toaster";
import NetworkChecker from "../common/networkChecker";

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const ANIMATION_DURATION = 300;

const TeamSelectionList = ({
    visible,
    onClose,
    onSelectTeam,
    onOpenSelectPlayingSquad,
    onUploadData,
    selectTeamStatus,
    selectedTeamId,
    teamlogo,
    onSelectTeamId,
    teamData,
    TeamId
}: any) => {

    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTeam, setSelectedTeam] = useState<{ name: string; id: string; logo: string } | null>(null);
    const translateX = useRef(new Animated.Value(screenHeight)).current;

    const [teams, setTeams] = useState<any[]>([]);

    const [captains, SetCaptains] = useState<{ [key: number]: any }>({});

    const [teamNameA, setTeamNameA] = useState('');
    const [teamNameB, setTeamNameB] = useState('');

    const [toastVisible, setToastVisible] = useState(false);
    const [inital_teams, setInitialTeams] = useState<any[]>([]);

    useEffect(() => {
        const getSelectedTeam = async () => {
            try {
                const selectedTeamA = await AsyncStorage.getItem('selectedTeamA');
                const selectedTeamB = await AsyncStorage.getItem('selectedTeamB');

                if (selectedTeamA) {
                    const teamAData = JSON.parse(selectedTeamA);
                    setTeamNameA(teamAData.teamName);
                    if(selectedTeamB && selectTeamStatus == 'teamA') {
                        const teamBData = JSON.parse(selectedTeamB);
                        let filtered_teams = inital_teams.filter(e => {
                            e.checked = false;
                            if(teamAData.teamId == e.id){
                                e.checked = true;
                                onSelectTeamId(teamAData.teamId);
                            }
                            return teamBData.teamId != e.id
                        });
                        setTeams(filtered_teams);
                    }
                }

                if (selectedTeamB) {
                    const teamBData = JSON.parse(selectedTeamB);
                    setTeamNameB(teamBData.teamName);
                    if(selectedTeamA && selectTeamStatus == 'teamB'){
                        const teamAData = JSON.parse(selectedTeamA);
                        let filtered_teams = inital_teams.filter(e => {
                            e.checked = false;
                            if(teamBData.teamId == e.id){
                                e.checked = true;
                                onSelectTeamId(teamBData.teamId);
                            }
                            return teamAData.teamId != e.id
                        });
                        setTeams(filtered_teams);
                    }
                }
            } catch (error) {
                console.error('Failed to retrieve team data:', error);
            }
        };
        getSelectedTeam();
    }, [visible]);

    useEffect(() => {
        const loadTeams = async () => {
            try {
                const data = await fetchTeams();
                if (data && data.Teams) {
                    setTeams(data.Teams);
                    setInitialTeams(data.Teams);
                    const teamIds = data.Teams.map((team: { id: any; }) => team.id);
                    loadCaptains(teamIds);
                } else {
                    console.error("No teams found in the response.");
                }
            } catch (error) {
                console.error('Error fetching teams:', error);
            }
        };
        loadTeams();
    }, []);

    const loadCaptains = async (teamIds: any[]) => {
        try {
            const data = await fetchTeamCaptain(teamIds);
            if (data && data.captains) {
                SetCaptains(data.captains);
            } else {
                console.error("No Captain found.");
                SetCaptains({});
            }
        } catch (error) {
            console.error('Error fetching captains:', error);
            SetCaptains({});
        }
    };

    useEffect(() => {
        if (visible) {
            setShowModal(true);
            setSelectedTeam(null);
            setSearchQuery('');
            Animated.timing(translateX, {
                toValue: 0,
                duration: ANIMATION_DURATION,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(translateX, {
                toValue: screenHeight,
                duration: ANIMATION_DURATION,
                useNativeDriver: true,
            }).start(() => setShowModal(false));
        }
    }, [visible]);

    useEffect(() => {
        if (TeamId) {
            const team = teams.find(team => team.id === TeamId);
            if (team) {
                setSelectedTeam(team);
            }
        }
    }, [TeamId, teams]);

    const filteredTeams = teams.filter(team =>
        team.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectTeam = (team: { name: string; id: string; logo: string }) => {
        setSelectedTeam(prevSelected => (prevSelected?.id === team.id ? null : team));
        onSelectTeamId(team.id);
    };

    const handleApply = () => {
        if (!TeamId) {
            setToastVisible(true);
           return;
         }
        if (selectedTeam) {
            const uploadData = {
                teamId: TeamId,
                team: selectTeamStatus,
                teamName: selectedTeam.name,
                players: [],
                Captain: '',
                'Wicket Keeper': '',
                '12th Men': '',
                TwelththMenID: '',
                CaptainID: '',
                WicketKeeperID: '',
                teamLogo: selectedTeam.logo,
                checked: true ,
            };
            onUploadData(uploadData);
            onOpenSelectPlayingSquad(selectedTeam.id, selectedTeam.name, selectTeamStatus, selectedTeam.logo);
        }
    };

    const renderItem = ({ item }: any) => {
        const captain = captains[item.id] || 'No captain';
        const isSelected = TeamId === item.id;
        const isDisabled = !isSelected;
    
        return (
            <TouchableOpacity
                style={[
                    styles.teamItem,
                    isSelected && styles.selectedTeam,
                    isDisabled && styles.disabledTeam,
                ]}
                onPress={() => {
                    if (!isDisabled) {
                        handleSelectTeam({ name: item.name, id: TeamId, logo: item.logo });
                    }
                }}
                disabled={isDisabled} 
            >
                <Image source={{ uri: `${ASSESTS_URL}/team_logos/${item.logo}` }} style={styles.teamImage} />
                <View style={styles.teamInfo}>
                    <Text style={styles.teamName}>{item.name}</Text>
                    <View style={styles.captainContainer}>
                        <Text style={styles.teamCaptain}>
                            {typeof captain === 'object' ? captain.name : captain}
                        </Text>
                        <Text style={styles.captainLabel}>C</Text>
                    </View>
                </View>
                {isSelected && (
                    <View style={styles.checkmark}>
                        <Ionicons name="checkmark" size={14} color="white" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            transparent={true}
            visible={Platform.OS === 'ios' ? visible : showModal}
            animationType={Platform.OS === 'ios' ? 'slide' : 'none'}
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.safeArea}>
                <Animated.View
                    style={[
                        styles.modalContent,
                        { transform: [{ translateX }] }
                    ]}
                >
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                            <Ionicons name="arrow-back" size={24} color="white" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Select Team</Text>
                    </View>

                    <View style={styles.searchContainer}>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search Team"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor="black"
                        />
                        <TouchableOpacity style={styles.searchIcon} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                            <Ionicons name="search" size={24} color="#614092" />
                        </TouchableOpacity>
                    </View>

                    {filteredTeams.length > 0 ? (
                        <FlatList
                            data={filteredTeams}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={styles.teamListContainer}
                            keyboardShouldPersistTaps="handled"
                        />
                    ) : (
                        <View style={styles.teamListContainer}>
                            <Text style={styles.noTeamsText}>No teams found</Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.buttonContainer}
                        onPress={handleApply}
                    >
                        <LinearGradient
                            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.startButton}
                        >
                            <Text style={styles.startButtonText}>Apply</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>
                
                <CustomToast
                    message="Please select Team"
                    visible={toastVisible}
                    onHide={() => setToastVisible(false)}
                    backgroundColor="#D9534F"
                    textColor="#fff"
                    borderColor='#D9534F'
                />
            </SafeAreaView>
            <NetworkChecker/>

        </Modal>
    );
};

const styles = StyleSheet.create({
    disabledTeam: {
        opacity: 0.7, 
    },    
    modalContent: {
        flex:1
    },
    safeArea: {
        flex: 1,
      },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#614092',
    },
    backButton: {
        fontSize: 24,
        color: 'white',
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'SairaSemiBold',
        color: 'white',
        marginLeft:20
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingVertical:10,
        backgroundColor: '#fafafa',
        borderBottomWidth:1,
        borderBottomColor:'#dee2e6'
    },
    searchInput: {
        flex: 1,
        height: 40,
        backgroundColor: 'white',
        borderRadius: 8,
        paddingHorizontal: 16,
        marginRight: 8,
        borderWidth:1,
        borderColor:'#dee2e6'
    },
    searchIcon: {
    },
    teamListContainer: {
        flexGrow: 1,
        padding: 16,
        backgroundColor:'white',
    },
    teamItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        padding: 12,
        paddingVertical:10,
        backgroundColor: '#fff',
        borderRadius: 8,
        borderWidth:1,
        borderColor:'#f0f0f0'
    },
    selectedTeam: {
        backgroundColor: '#f6f1ff',
    },
    teamImage: {
        width: 40,
        height: 40,
        borderRadius: 30,
        marginRight: 20,
        borderWidth:1,
        borderColor:'#e0e0e0',
    },
    teamInfo: {
        flex: 1,
    },
    teamName: {
        fontSize: 14,
        fontFamily: 'SairaSemiBold',
    },
    captainContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    captainLabel: {
        fontSize: 10,
        fontFamily: 'SairaRegular',
        color: '#666',
        marginLeft: 8,
        backgroundColor: '#ddd',
        borderRadius: 10,
        width:16,
        height:16,
        textAlign:'center'
    },
    teamCaptain: {
        fontSize: 12,
        color: '#666',
        fontFamily:'SairaRegular'
    },
    checkmark: {
        width: 20,
        height: 20,
        borderRadius: 12,
        backgroundColor: 'green',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmarkText: {
        color: 'white',
        fontFamily: 'SairaSemiBold',
    },
    buttonContainer: {
        padding:20,
        backgroundColor:'#fafafa',
        borderTopColor:'#dee2e6',
        borderTopWidth:1
      },
      startButton: {
        backgroundColor: '#614092',
        paddingVertical: 12,
        borderRadius: 30,
        alignItems: 'center',
      },
    startButtonText: {
        color: '#fff',
        fontFamily: 'SairaSemiBold',
        fontSize: 18,
    },
    noTeamsText: {
        textAlign: 'center',
        fontSize: 16,
        fontFamily: 'SairaRegular',
        color: '#666',
        marginTop: 20,
    },    
});

export default TeamSelectionList;