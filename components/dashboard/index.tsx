import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import SelectTeamModal from "./selectTeamModal";
import TeamSelectionList from "./teamSelectionList";
import SelectPlayingSquad from "./selectPlayingSquad";
import SelectCaptain from "./selectCaptainModal";
import SelectUmpire from "./selectUmpireModal";
import OpenSelectUmpire from "./openSelectUmpireModal";
import OpenSelectScorerModal from "./OpenSelectScorerModal";
import { useLocalSearchParams } from 'expo-router';
import { getTeamData } from "@/app/services/service";


const saveToAsyncStorage = async (key: string, state: any) => {
    try {
        const jsonValue = JSON.stringify(state);
        await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
        console.error('Failed to save data:', error);
    }
};

const loadFromAsyncStorage = async (key: string) => {
    try {
        const jsonValue = await AsyncStorage.getItem(key);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
        console.error('Failed to load data:', error);
        return null;
    }
};

export default function Dashboard() {
   
    const [selectTeamModalVisible, setSelectTeamModalVisible] = useState(false);
    const [teamSelectionListVisible, setTeamSelectionListVisible] = useState(false);
    const [selectPlayingSquadVisible, setSelectPlayingSquadVisible] = useState(false); 
    const [selectCaptainModalVisible, setSelectCaptainModalVisible] = useState(false);
    const [selectUmpireModalVisible, setSelectUmpireModalVisible] = useState(false);
    const [selectUmpireSelectModalVisible, setSelectUmpireSelectModalVisible] = useState(false);
    const [selectScorerModalVisible, setSelectScorerModalVisible] = useState(false);


    const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
    const [selectedTeamName, setSelectedTeamName] = useState('');
    const [selectTeamStatus, setSelectTeamStatus] = useState('');
    const [selectTeamLogo, setSelectTeamLogo] = useState('');
    const [selectTeamPlayers, setSelectTeamPlayers] = useState([]);
    const [notSelectedPlayers, setNotSelectedPlayers] = useState([]);
    const [teamData, setTeamData] = useState(null);
    const [TeamId, setTeamId] = useState<number | null>(null);
    const [TeamFilledA , setTeamFilledA] = useState(false);
    const [TeamFilledB , setTeamFilledB] = useState(false);
    const [matchType, setMatchType] = useState('');

    const { id } = useLocalSearchParams();


    console.log("teamData" , teamData);

    useEffect(() => {
            const fetchData = async () => {
                try {
                    const matchId = Array.isArray(id) ? id[0] : id;
                    if (matchId) {
                        const data = await getTeamData(matchId); 
                        setTeamData({ schedule_match_id: Number(matchId), ...data});
                        // console.warn('teamData => ', data);
                        setMatchType(data.matchtype || 'Red Tennis');
                    }
                } catch (error) {
                    console.error('Error fetching team data:', error);
                }
                
            };

            fetchData();
        }, []);

    const [selectedTeamA, setSelectedTeamA] = useState({
        teamId: '' ,
        team: '',
        teamName: '',
        players: [], 
        captain: '',
        wicketkeeper: '',
        twelthmen: '',
        selectedPlayers: '',
        TwelththMenID: '' ,
          CaptainID: ''  ,
          WicketKeeperID: '', 
          teamLogo : '',
          checked: null, 
          TeamFilled: false,
    });

    console.log("selectedTeamA data" , selectedTeamA);
    const [selectedTeamB, setSelectedTeamB] = useState({
        teamId: '' ,
        team: '',
        teamName: '',
        players: [], 
        captain: '',
        wicketkeeper: '',
        twelthmen: '',
        selectedPlayers: '',
        TwelththMenID: '' ,
          CaptainID: ''  ,
          WicketKeeperID: '',
          teamLogo : '',
          checked: null, 
          TeamFilled : false ,
    });

    const handleSelectionTeamId = (teamId: number) => {
        console.log("handlteamid" , teamId);
        setSelectedTeamId(teamId);
    }

    useEffect(() => {
        const initializeData = async () => {
            const teamAData = await loadFromAsyncStorage('selectedTeamA');
            const teamBData = await loadFromAsyncStorage('selectedTeamB');
            if (teamAData){
                setSelectedTeamA(teamAData);
                setTeamFilledA(teamAData.TeamFilled);
            } 
            if (teamBData){
                setSelectedTeamB(teamBData);
                setTeamFilledB(teamBData.TeamFilled);
            }
        };
        initializeData();
    }, []);

    useEffect(() => {
        saveToAsyncStorage('selectedTeamA', selectedTeamA);
    }, [selectedTeamA]);

    useEffect(() => {
        saveToAsyncStorage('selectedTeamB', selectedTeamB);
    }, [selectedTeamB]);

    const handleUploadData = (data: { [x: string]: any; team: string; teamName: any; players: any; Captain: any; selectedPlayers: any , teamLogo :any}) => {
        console.log("data from index", data);

        if (data.team === 'teamA') {
            setSelectedTeamA(prevState => ({
                ...prevState,
                teamId: data.teamId || prevState.teamId ,
                team: data.team || prevState.team,
                teamName: data.teamName || prevState.teamName,
                players: data.players || prevState.players,
                captain: data.Captain || prevState.captain,
                wicketkeeper: data['Wicket Keeper'] || prevState.wicketkeeper,
                twelthmen: data['12th Men'] || prevState.twelthmen,
                selectedPlayers: data.selectedPlayers || prevState.selectedPlayers,
                TwelththMenID: data.TwelththMenID ,
                CaptainID: data.CaptainID  ,
                WicketKeeperID: data.WicketKeeperID, 
                teamLogo : data.teamLogo,
                checked: prevState.checked == null ? data.checked : data.checked == null ? prevState.checked : data.checked,
                TeamFilled : matchType === 'Green Tennis' ? data.players?.length >= 6 : data.players?.length >= 11,
            }));
        } else if (data.team === 'teamB') {
            setSelectedTeamB(prevState => ({
                ...prevState,
                teamId: data.teamId || prevState.teamId ,
                team: data.team || prevState.team,
                teamName: data.teamName || prevState.teamName,
                players: data.players || prevState.players,
                captain: data.Captain || prevState.captain,
                wicketkeeper: data['Wicket Keeper'] || prevState.wicketkeeper,
                twelthmen: data['12th Men'] || prevState.twelthmen,
                selectedPlayers: data.selectedPlayers || prevState.selectedPlayers,
                TwelththMenID: data.TwelththMenID ,
                CaptainID: data.CaptainID  ,
                WicketKeeperID: data.WicketKeeperID, 
                teamLogo : data.teamLogo,
                checked: prevState.checked == null ? data.checked : data.checked == null ? prevState.checked : data.checked,
                TeamFilled : matchType === 'Green Tennis' ? data.players?.length >= 6 : data.players?.length >= 11,
            }));
        }
    };

    const { openmodal } = useLocalSearchParams();
    const {test} = useLocalSearchParams();

    useEffect(() => {
        if (openmodal === 'true') {
            setSelectTeamModalVisible(true);
        }
    }, [openmodal]); 

    // useEffect(() => {
    //     if (test === 'true') {
    //         setSelectUmpireModalVisible(true);
    //     }
    // }, [openmodal]); 

    const handleStartMatchPress = () => {
        setSelectTeamModalVisible(true);
    };

    const handleCloseSelectTeamModal = () => {
        setSelectTeamModalVisible(false);
    };

    const handleOpenTeamSelectionList = (team : any , teamId:any) => {
        setSelectTeamStatus(team);
        setTeamId(teamId);
        setSelectTeamModalVisible(false);
        setTeamSelectionListVisible(false);
        setSelectPlayingSquadVisible(true)
    };

    const handleCloseTeamSelectionList = () => {
        setTeamSelectionListVisible(false);
        setSelectTeamModalVisible(true);
    };

    const handleSelectTeam = () => {
        setTeamSelectionListVisible(false);
        setSelectTeamModalVisible(true);
    };

    const handleOpenSelectPlayingSquad = (teamId : any, teamName : any , team : any , teamlogo :any) => {
        setSelectedTeamId(teamId); 
        setSelectedTeamName(teamName);
        setSelectTeamStatus(team);
        setSelectTeamLogo(teamlogo);
        setTeamSelectionListVisible(false);
        setSelectPlayingSquadVisible(true);
    };

    const handleCloseSelectPlayingSquad = () => {
        setSelectPlayingSquadVisible(false);
        setTeamSelectionListVisible(false);
        setSelectTeamModalVisible(true)
    };

    const handleOpenSelectCaptain = (teamId  : any, teamName  : any, players  : any , teamLogo: any, notSelectedPlayers: any, team: any) => {
        setSelectedTeamId(teamId);
        setSelectedTeamName(teamName);
        setSelectTeamPlayers(players);
        setSelectTeamLogo(teamLogo);
        setSelectCaptainModalVisible(true);
        setSelectPlayingSquadVisible(false);
        setNotSelectedPlayers(notSelectedPlayers);
    };

    const handleCloseSelectCaptain = () => {
        setSelectCaptainModalVisible(false);
        setSelectPlayingSquadVisible(true);
    };

    const handleNextSelectCaptain = (teamId  : any, teamName  : any, players  : any) => {
        setSelectTeamPlayers(players);
        setSelectedTeamId(teamId);
        setSelectedTeamName(teamName);
        setSelectCaptainModalVisible(false);
        setSelectTeamModalVisible(true);
    };

    const handleOpenSelectUmpire = (teamId  : any, teamName  : any) => {
        setSelectedTeamId(teamId);
        setSelectedTeamName(teamName);
        setSelectUmpireModalVisible(true);
        setSelectTeamModalVisible(false);
    };

    const handleCloseSelectUmpire = () => {
        setSelectUmpireModalVisible(false);
        setSelectTeamModalVisible(true);
    };

    const handleCloseSelectUmpireSelect = () => {
        setSelectUmpireSelectModalVisible(false);
        setSelectUmpireModalVisible(true);
    };

    const handleCloseSelectScorer = () => {
        setSelectScorerModalVisible(false);
        setSelectUmpireModalVisible(true);
    };

    const handleOpenUmpireSelectModal = () => {
        setSelectUmpireModalVisible(false);
        setSelectUmpireSelectModalVisible(true);
    }

    const handleOpenScorerModal = () => {
        setSelectUmpireModalVisible(false);
        setSelectScorerModalVisible(true);
    }

    

    return (
        <View style={styles.dashBoardContainer}>
            <ImageBackground 
                style={styles.backgroundImage} 
                imageStyle={styles.backgroundImageStyle} 
                source={require('../../assets/images/backgrounds/drawing-baseball-player-with-bat-word-cricket-it.jpg')} 
            >
                <View style={styles.contentWrapper}>
                    <Text style={styles.title}>Want to start a match?</Text>
                    <TouchableOpacity style={styles.startMatchCTA} onPress={handleStartMatchPress} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                        <Text style={styles.startMatchCtaText}>Start a Match</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>

            <SelectTeamModal 
                visible={selectTeamModalVisible} 
                onClose={handleCloseSelectTeamModal} 
                onOpenTeamSelectionList={handleOpenTeamSelectionList}
                onOpenSelectUmpireModal={handleOpenSelectUmpire}
                onUploadData={handleUploadData}
                teamData = {teamData}
                TeamFilledA= {TeamFilledA}
                TeamFilledB = {TeamFilledB}
                selectTeamStatus={selectTeamStatus}
                selectedTeamId={selectedTeamId}
                onSelectTeamId={handleSelectionTeamId}
                TeamId={TeamId}
            />

            <TeamSelectionList 
                visible={teamSelectionListVisible} 
                onClose={handleCloseTeamSelectionList} 
                onSelectTeam={handleSelectTeam}
                onOpenSelectPlayingSquad={handleOpenSelectPlayingSquad}
                onUploadData={handleUploadData}
                selectTeamStatus={selectTeamStatus}
                selectedTeamId = {selectedTeamId}
                onSelectTeamId = {handleSelectionTeamId}
                teamData = {teamData}
                TeamId = {TeamId}
            />

            <SelectPlayingSquad 
                visible={selectPlayingSquadVisible}
                onClose={handleCloseSelectPlayingSquad}
                onOpenSelectCaptain={handleOpenSelectCaptain}
                teamId={selectedTeamId}
                teamName={selectedTeamName}
                team={selectTeamStatus}
                onUploadData={handleUploadData}   
                Players={selectTeamPlayers}    
                teamLogo ={selectTeamLogo}
                TeamId = {TeamId}
                scheduleMatchId={id}
                matchType={matchType}
            />

            <SelectCaptain 
                visible={selectCaptainModalVisible}
                onClose={handleCloseSelectCaptain}
                next={handleNextSelectCaptain}
                teamId={selectedTeamId}
                onUploadData={handleUploadData}
                teamName={selectedTeamName}
                team={selectTeamStatus}
                teamLogo={selectTeamLogo} Players={selectTeamPlayers} notSelectedPlayers={notSelectedPlayers}
                matchType={matchType}
            />

            <SelectUmpire 
                visible={selectUmpireModalVisible}
                onClose={handleCloseSelectUmpire} 
                OpenSelectUmpireModal={handleOpenUmpireSelectModal} 
                OpenSelectScorerModal={handleOpenScorerModal} 
                teamData={teamData}
            />
            <OpenSelectUmpire 
                visible={selectUmpireSelectModalVisible}
                onClose={handleCloseSelectUmpireSelect} umpiresData={[]} />

          <OpenSelectScorerModal
                visible={selectScorerModalVisible}
                onClose={handleCloseSelectScorer} scorersData={[]}/>
        </View>
    );
}

const styles = StyleSheet.create({
    dashBoardContainer: {
        flex: 1,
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
        fontFamily: 'SairaSemiBold'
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

