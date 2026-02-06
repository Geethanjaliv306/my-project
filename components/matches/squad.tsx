import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, Animated, Dimensions, Easing, ActivityIndicator } from 'react-native';
import { ASSESTS_URL, getSquadsPlayers } from '@/app/services/service';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';

const PlayerRow = ({ player, onPress }:any) => {
  const imageUrl = `${ASSESTS_URL}/player_images/${player.imageUrl}`;

  return (
    <TouchableOpacity style={styles.playerRow} onPress={() => onPress(player)} hitSlop={{ top: 10, bottom: 10, left: 15, right: 15 }}>
      <CompressedImage imageUrl={imageUrl} />
      <View style={styles.playerInfo}>
        <Text style={styles.playerName} numberOfLines={1} ellipsizeMode="tail">{player.name}</Text>
        <Text style={styles.playerRole}>{player.role}</Text>
      </View>
    </TouchableOpacity>
  );
};

const TeamSquad = ({ team, isPlaying, onPlayerPress }:any) => (
  <View style={styles.teamSquad}>
    <Text style={styles.teamName} numberOfLines={1} ellipsizeMode="tail">{team.name.toUpperCase()}</Text>
    {(isPlaying ? team.playing11 : team.bench).map((player: any, index: any) => (
      <PlayerRow key={index} player={player} onPress={onPlayerPress} />
    ))}
  </View>
);

interface PlayerStats {
  batting: {
    matchesPlayed: number;
    runsScored: number;
    fours: number;
    sixes: number;
    highestScore: number;
    fastest50: number;
    fastest100: number;
    strikeRate: number;
    average: number;
    notOuts: number;
  };
  bowling: {
    matchesPlayed: number;
    wicketsTaken: number;
    oversBowled: number;
    bestBowlingFigure: string;
    threeWicketHauls: number;
    fiveWicketHauls: number;
    economy: number;
    maidens: number;
    average: number;
    strikeRate: number;
  };
}

const getStaticPlayerStats = (player: any): PlayerStats => {
  const statsMap: {[key: string]: PlayerStats} = {
    'Default Player': {
      batting: {
        matchesPlayed: 50,
        runsScored: 1200,
        fours: 120,
        sixes: 45,
        highestScore: 112,
        fastest50: 45,
        fastest100: 90,
        strikeRate: 85.5,
        average: 40.0,
        notOuts: 10
      },
      bowling: {
        matchesPlayed: 50,
        wicketsTaken: 32,
        oversBowled: 180,
        bestBowlingFigure: '4/32',
        threeWicketHauls: 2,
        fiveWicketHauls: 0,
        economy: 6.2,
        maidens: 80,
        average: 35.5,
        strikeRate: 135
      }
    }
  };

  return statsMap[player.name] || statsMap['Default Player'];
};

const PlayerModal = ({ visible, player, onClose }:any) => {
  // const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'batting' | 'bowling'>('batting');
  const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;

  useEffect(() => { 
    if (visible && player) {
      setStatsLoading(false)
      const fetchPlayerStats = async () => {
        try {
          setStatsLoading(true);
          // setPlayerStats(player);
        } catch (error) {
          console.error('Error fetching player stats:', error);
        } finally {
          setTimeout(() => setStatsLoading(false), 100);
        }
      };

      // fetchPlayerStats();

      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: Dimensions.get('window').height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, player]);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: Dimensions.get('window').height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      // setPlayerStats(null);
    });
  };

  const renderStatsTable = () => {
    if (!player) return null;
    
    const statsConfig = (activeTab === 'batting')
      ? [
        { label: 'Matches', value: player.matchesPlayed },
        { label: 'Runs', value: player.runsScored },
        { label: '4\'s', value: player.fours },
        { label: '6\'s', value: player.sixes },
        { label: 'Highest Score', value: player.highestScore },
        { label: 'Average', value: Number(player.average).toFixed(1) },
        { label: 'Strike Rate', value: Number(player.strikeRate).toFixed(1) },
        { label: 'Not Outs', value: player.notOuts },
        { label: 'Fifty', value: player.fastest50 },
        { label: 'Hundred', value: player.fastest100 }
      ]
    : [
        { label: 'Matches', value: player.matchesBowled },
        { label: 'Wickets', value: player.wicketsTaken ?? 0 },
        { label: 'Overs', value: Number(player.oversBowled).toFixed(1) },
        { label: 'Economy', value: Number(player.economy).toFixed(1) },
        { label: 'Maidens', value: player.maidens ?? 0},
        { label: '3-Wicket Hauls', value: player.threeWicketHauls },
        { label: '5-Wicket Hauls', value: player.fiveWicketHauls }
      ];

    return (
      <View style={styles.statsTableContainer}>
         <Image 
          source={require('../../assets/images/backgrounds/batsman2.png')} 
          style={styles.statsTableBackground} 
        />
        {statsConfig.map((stat, index) => (
          <View key={index} style={styles.statsTableRow}>
            <Text style={styles.statsTableLabel}>{stat.label}</Text>
            <Text style={styles.statsTableValue}>{stat.value}</Text>
          </View>
        ))}
      </View>
    );
  };
  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View 
          style={[
            styles.modalContent,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={['#FFFFFF', '#F0F0F0']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
          <ScrollView 
            contentContainerStyle={styles.playerInfoContainer}
            style={{flex:1}}
          >
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                onPress={handleClose} 
                style={styles.backButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="chevron-back" size={30} color="#333" />
              </TouchableOpacity>
              <Text style={styles.teamNameText} numberOfLines={2} ellipsizeMode='tail'>{player?.team_name}</Text>
            </View>

            <View style={styles.playerHeader}>
              <Image
                source={{ uri: `${ASSESTS_URL}/player_images/${player?.imageUrl}` }}
                style={styles.modalImage}
              />
              <View style={styles.playerHeaderText}>
                <Text style={styles.modalPlayerName} numberOfLines={2} ellipsizeMode='tail'>{player?.name}</Text>
                <Text style={styles.modalPlayerRole} numberOfLines={2} ellipsizeMode='tail'>{player?.role}</Text>
              </View>
            </View>

            <View style={styles.tabContainer}>
              <TouchableOpacity 
                style={[
                  styles.tabButton, 
                  activeTab === 'batting' && styles.activeTabButton
                ]}
                onPress={() => setActiveTab('batting')}
              >
                <Text style={[
                  styles.tabButtonText, 
                  activeTab === 'batting' && styles.activeTabButtonText
                ]}>Batting</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.tabButton, 
                  activeTab === 'bowling' && styles.activeTabButton
                ]}
                onPress={() => setActiveTab('bowling')}
              >
                <Text style={[
                  styles.tabButtonText, 
                  activeTab === 'bowling' && styles.activeTabButtonText
                ]}>Bowling</Text>
              </TouchableOpacity>
            </View>

            {statsLoading ? (
              <ActivityIndicator 
                size="large" 
                color="#4a148c" 
                style={styles.loadingIndicator} 
              />
            ) : (
              renderStatsTable()
            )}

            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={handleClose} 
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <LinearGradient 
                colors={['#4a148c', '#7b1fa2']} 
                style={styles.closeButtonGradient}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const Squad = ({matchId, squadAId, squadBId, squadAName, squadBName }: any) => {
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [squadA, setSquadA] = useState({
    name: squadAName,
    playing11: [],
    bench: [],
  });
  const [squadB, setSquadB] = useState({
    name: squadBName,
    playing11: [],
    bench: [],
  });
  useEffect( () => {
    getSquadsPlayers({match_id: matchId, squadA_id: squadAId, squadB_id: squadBId }).then((res: any) => {
      setSquadA((prev) => ({
        ...prev, 
        playing11: res.squadA_playing_11, 
        bench: res.squadA_bench 
      }));
      setSquadB((prev) => ({
        ...prev, 
        playing11: res.squadB_playing_11, 
        bench: res.squadB_bench 
      }));
    }).catch((error) => console.error('Error fetching squads:', error));
  }, [matchId, squadAId, squadBId]);

  const handlePlayerPress = (player:any) => setSelectedPlayer(player);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.squadWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerText}>PLAYING XI</Text>
        </View>
        <View style={styles.teamsContainer}>
          <TeamSquad team={squadA} isPlaying={true} onPlayerPress={handlePlayerPress} />
          <TeamSquad team={squadB} isPlaying={true} onPlayerPress={handlePlayerPress} />
        </View>
        <View style={styles.header}>
          <Text style={styles.headerText}>BENCH</Text>
        </View>
        <View style={styles.teamsContainer}>
          <TeamSquad team={squadA} isPlaying={false} onPlayerPress={handlePlayerPress} />
          <TeamSquad team={squadB} isPlaying={false} onPlayerPress={handlePlayerPress} />
        </View>
      </ScrollView>
      <PlayerModal
        visible={!!selectedPlayer}
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      />
    </View>
  );
};

const CompressedImage = ({ imageUrl }: { imageUrl: string }) => {
  const DEFAULT_PLAYER_IMAGE = require('../../assets/images/score-card/batterz.png');


  const [image, setImage] = useState(DEFAULT_PLAYER_IMAGE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadImage = async () => {
      try {
        const result = await ImageManipulator.manipulateAsync(
          imageUrl,
          [{ resize: { width: 100 } }], 
          { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
        );
        setImage({ uri: result.uri });
      } catch (error) {
        console.error('Error loading image:', error);
        setImage(DEFAULT_PLAYER_IMAGE);
      } finally {
        setLoading(false);
      }
    };

    loadImage();
  }, [imageUrl]);

  return (
    <View style={styles.imageContainer}>
      {loading ? (
        <ActivityIndicator size="small" color="#999" />
      ) : (
        <Image
          source={image}
          style={styles.playerImage}
          resizeMode="cover"
          onError={() => setImage(DEFAULT_PLAYER_IMAGE)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  squadWrapper: {
    flex: 1,
  },
  header: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ffffff',
  },
  headerText: {
    fontSize: 16,
    color: '#4a4a4a',
    textAlign: 'center',
    fontFamily:'SairaSemiBold'
  },
  teamsContainer: {
    flexDirection: 'row',
  },
  teamSquad: {
    flex: 1,
  },
  teamName: {
    fontSize: 14,
    color: '#4a4a4a',
    textAlign:'center',
    paddingVertical:10,
    fontFamily:'SairaSemiBold'
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f5f5f5',
    backgroundColor: '#ffffff',
    borderRightColor:'#f5f5f5',
    borderRightWidth:0.5
  },
  playerImage: {
    width: '100%',
    height: '100%',
  },
  playerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  playerName: {
    fontSize: 12,
    color: '#333333',
    marginBottom: 2,
    fontFamily:'SairaSemiBold'
  },
  playerRole: {
    fontSize: 10,
    color: '#666666',
    fontFamily:'SairaRegular'
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '90%',
    overflow: 'hidden',
    borderTopLeftRadius:30, 
    borderTopRightRadius:30
  },
  playerInfoContainer: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 10,
  },
  imageContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 40,
    marginHorizontal:10,
    overflow:'hidden'
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  loadingIndicator: {
    marginVertical: 20,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 15,
    width:'100%',
    justifyContent:'space-between'
  },
  playerHeaderText: {
    flex: 1,
    justifyContent:'center',
    alignItems:'flex-end'
  },
  modalImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  modalPlayerName: {
    fontSize: 22,
    fontFamily: 'SairaBold',
    color: '#333333',
  },
  modalPlayerRole: {
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    color: '#666666',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    backgroundColor: '#f0f0f0',
    borderRadius:8,
    overflow:'hidden',
    width:'100%'
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    flex:1
  },
  activeTabButton: {
    backgroundColor: '#4a148c',
    flex:1
  },
  tabButtonText: {
    fontFamily: 'SairaSemiBold',
    color: '#666666',
    fontSize: 14,
    textAlign:"center"
  },
  activeTabButtonText: {
    color: '#FFFFFF',
  },
  statsTableContainer: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 15,
    padding: 8,
    overflow: 'hidden',
    height:'auto'
  },
  statsTableBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: '50%',
    left: '50%',
    marginTop: -170,
    marginLeft: -170,
    opacity: 0.1,
    resizeMode: 'contain',
  },
  statsTableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 0.2,
    borderBottomColor: '#E0E0E0',
  },
  statsTableLabel: {
    fontFamily: 'SairaRegular',
    fontSize: 14,
    color: '#666666',
  },
  statsTableValue: {
    fontFamily: 'SairaSemiBold',
    fontSize: 14,
    color: '#333333',
  },
  closeButton: {
    marginTop: 20,
    width: '100%',
  },
  closeButtonGradient: {
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'SairaBold',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical:10 ,
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 15,
  },
  teamNameText: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'SairaBold',
    color: '#333333',
    textAlign:'center'
  },
});
export default Squad;