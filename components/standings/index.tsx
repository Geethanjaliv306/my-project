import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet, TextInput, ScrollView, RefreshControl, Animated, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { AntDesign, EvilIcons, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { getGroupBasedTeams } from '../../app/services/service';
import LottieView from 'lottie-react-native';
import ShareButton from '../common/shareButton';

const SCROLL_THRESHOLD = 300;

const ScrollTopButton = ({ onPress, visible }:any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  return (
    <Animated.View 
      style={[
        styles.scrollTopButton,
        {
          opacity: fadeAnim,
          transform: [{
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          }],
        }
      ]}
    >
      <TouchableOpacity 
        onPress={onPress}
        style={styles.scrollTopButtonTouchable}
        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
      >
        <MaterialIcons name="keyboard-arrow-up" size={24} color="#ffffff" />
      </TouchableOpacity>
    </Animated.View>
  );
};


export const Standings = ({contentRef}:any) => {
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState('All Groups');
  const [selectedLeague, setSelectedLeague] = useState('All Leagues');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [standingsData, setStandingsData] = useState({});
  const [groupsData, setGroupsData] = useState([]);
  const [teamsData, setTeamsData] = useState([]);
  const [roundsData, setRoundsData] = useState([]);
  const [tournamentData, setTournamentData] = useState([]);
  const [pointsData, setPoints] = useState([]);
  const [noDataMessage, setNoDataMessage] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollViewRef = useRef(null);


  const [animation] = useState(new Animated.Value(0));

  const animateSkeleton = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animation, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animation]);

  useEffect(() => {
    animateSkeleton();
  }, [animateSkeleton]);

  const fetchData = useCallback(async (tournamentId = null) => {
    setLoading(true);
    setNoDataMessage('');
    try {
      const data = await getGroupBasedTeams(tournamentId);
      console.log("Fetched data for tournament ID:", tournamentId, data);
      setGroupsData(data.groups || []);
      console.log("data.groups",data.groups);
      setTeamsData(data.teams || []);
      console.log("data.teams ",data.teams );
      setRoundsData(data.rounds || []);
      console.log("data.rounds",data.rounds);
      setTournamentData(data.tournaments || []);
      console.log("data.tournaments",data.tournaments);
      setPoints(data.points || []);
      
      if (data.groups.length === 0 || data.teams.length === 0) {
        setNoDataMessage('No groups or teams found in this tournament');
      }else {
        setNoDataMessage('');
        processStandingsData(data.groups, data.teams, data.points , data.tournamentGroups , data.touranment_teams);
      }
  
      if (!selectedTournament && data.tournaments.length > 0) {
        setSelectedTournament(data.tournaments[0]);

        if (data.rounds.length > 0) {
          setSelectedLeague(data.rounds[0].type);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setNoDataMessage('Data not found. Please try a different tournament.');
      if (error.message === 'Network request failed') {
        setNoDataMessage('Network error. Please check your internet connection.');
      } else if (error.response && error.response.status === 404) {
        setNoDataMessage('Data not found. Please try a different tournament.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedTournament]);

  const processStandingsData = useCallback((groups: any[], teams: any[], points: any[], tournamentGroups: any[] , touranment_teams : any[]) => {
    const newStandingsData = {};

    // Map teams by their ID
    const teamsById = {};
    teams.forEach(team => {
        teamsById[team.id] = team;
    });

    // Create a map of points by group_id and team_id
    const pointsByGroupAndTeam = {};
    points.forEach((groupPoints) => {
        groupPoints.forEach(point => {
            const key = `${point.group_id}_${point.id}`;
            pointsByGroupAndTeam[key] = point;
        });
    });

    // Process standings for all teams
    const allTeamStandings = tournamentGroups.map(group => {
        const team = teamsById[group.team_id] || {};
        const key = `${group.group_id}_${group.team_id}`;
        const teamPoints = pointsByGroupAndTeam[key] || {};

        return {
            position: 0,
            team: team.name || '',
            played: parseInt(teamPoints.matches_played || 0, 10),
            won: parseInt(teamPoints.wins || 0, 10),
            lost: parseInt(teamPoints.losses || 0, 10),
            nr: parseInt(teamPoints.matches_not_played || 0, 10),
            tied: parseInt(teamPoints.matches_tied || 0, 10),
            netRR: parseFloat(teamPoints.net_run_rate || '0.000').toFixed(3),
            points: parseInt(teamPoints.total_points || 0, 10),
            qualified: group.status === 0, // Add status from tournament_groups
            group_id: group.group_id,
            round_id: group.round_id,
        };
    });

    // Group standings by group ID first
    const standingsByGroup = {};
    allTeamStandings.forEach(standing => {
        if (!standingsByGroup[standing.group_id]) {
            standingsByGroup[standing.group_id] = [];
        }
        standingsByGroup[standing.group_id].push(standing);
    });

    // Sort each group's standings and assign positions
    Object.values(standingsByGroup).forEach(groupStandings => {
      groupStandings.sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          return parseFloat(b.netRR) - parseFloat(a.netRR);
      });
      const allTeamsPlayed3 = groupStandings.every(team => team.played >= 3);

      groupStandings.forEach((team, index) => {
          team.position = index + 1;
          team.status = allTeamsPlayed3 ? (index < 2 ? "Q" : "E") : ""; 
      });
    });

    // Map to group names
    groups.forEach(group => {
        newStandingsData[group.group_name] = standingsByGroup[group.id] || [];
    });

    console.log('Processed standings data:', newStandingsData);
    setStandingsData(newStandingsData);
}, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData(selectedTournament?.id).then(() => setRefreshing(false));
  }, [fetchData, selectedTournament]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedTournament && selectedTournament.id) {
      fetchData(selectedTournament.id);
    }
  }, [selectedTournament]);

  const filteredStandingsData = useMemo(() => {
    let filteredData = {};
    
    const selectedRound = roundsData.find(round => 
      selectedLeague !== 'All Leagues' && round.type === selectedLeague
    );

    const filteredGroups = groupsData.filter(group => {
      const roundMatch = selectedLeague === 'All Leagues' || 
                         (selectedRound && group.round_id === selectedRound.id);
      
      const groupMatch = selectedGroup === 'All Groups' || 
                         group.group_name === selectedGroup;
      
      return roundMatch && groupMatch;
    });

    filteredGroups.forEach(group => {
      const groupData = standingsData[group.group_name] || [];
      const filteredGroupData = groupData.filter(team => 
        team.team.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      if (filteredGroupData.length > 0) {
        filteredData[group.group_name] = filteredGroupData;
      }
    });
    
    return filteredData;
  }, [searchQuery, selectedLeague, selectedGroup,standingsData, groupsData, roundsData]);

  const renderStandings = useCallback(() => {
    console.log('Rendering standings. Filtered Data:', filteredStandingsData);
    
    if (loading) {
      return groupsData.length > 0 ? groupsData.map((group) => (
        <View key={group.id}>
          <Text style={styles.groupTitle}>{group.group_name}</Text>
          <SkeletonLoader animation={animation} />
        </View>
      )) : [1, 2, 3].map((index) => (
        <View key={index}>
          <SkeletonLoader animation={animation} />
        </View>
      ));
    }

    if (noDataMessage) {
      return (
        <View style={styles.noResultsContainer}>
          <LottieView
            source={require('../../assets/images/animation/wicket.json')}
            autoPlay
            loop
            style={styles.animation}
          />
          <Text style={styles.noResultsText}>{noDataMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    if (Object.keys(filteredStandingsData).length === 0) {
      return (
        <View style={styles.noResultsContainer}>
          <Text style={styles.noResultsText}>No standings data available for the selected round</Text>
        </View>
      );
    }
    
    return Object.entries(filteredStandingsData).map(([groupName, data]) => (
      <View key={groupName}>
        <Text style={styles.groupTitle}>{groupName}</Text>
        <StandingsTable data={data} />
      </View>
    ));
  }, [loading, groupsData, filteredStandingsData, animation, noDataMessage, onRefresh]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.y;
    setShowScrollTop(scrollOffset > SCROLL_THRESHOLD);
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View style={styles.containerWrapper}>
    <ScrollView 
        style={styles.container}
        refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      scrollEnabled={true}
      ref={scrollViewRef}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Standings</Text>
        <View style={styles.headerSearchContainer}>
          <EvilIcons name="search" size={22} color="#e0e0e0" style={{marginBottom:2}}/>
          <TextInput
            style={styles.headerSearchInput}
            placeholder="Search team..."
            placeholderTextColor="#e0e0e0"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <ShareButton viewRef={contentRef} marginLeft={12}/>
      </View>
      
      <View style={styles.dropdownContainer}>
        <DropdownSelector
          title="Season"
          options={tournamentData}
          selected={selectedTournament}
          onSelect={(tournament: React.SetStateAction<null>) => {
            console.log('Selected tournament:', tournament);
            setSelectedTournament(tournament);
            setSelectedGroup('All Groups');
            setSelectedLeague('All Leagues');
          }}
        />
        <DropdownSelector
          title="Group"
          options={['All Groups', ...groupsData.map(group => group.group_name)]}
          selected={selectedGroup}
          onSelect={setSelectedGroup}
        />
        <DropdownSelector
          title="League"
          options={['All Leagues', ...roundsData.map(round => round.type)]}
          selected={selectedLeague}
          onSelect={setSelectedLeague}
        />
      </View>
      {renderStandings()}
    </ScrollView>
    <ScrollTopButton 
        visible={showScrollTop} 
        onPress={scrollToTop}
      />
  </View>
  );
};


const SkeletonLoader = ({ animation }:any) => {
  const opacityAnimation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <ScrollView horizontal={true} style={styles.tableContainer}>
      <View>
        <View style={styles.skeletonHeader}>
          {[...Array(9)].map((_, index) => (
            <Animated.View key={index} style={[styles.skeletonHeaderCell, { opacity: opacityAnimation }]} />
          ))}
        </View>
        {[...Array(4)].map((_, rowIndex) => (
          <View key={rowIndex} style={styles.skeletonRow}>
            {[...Array(9)].map((_, cellIndex) => (
              <Animated.View key={cellIndex} style={[styles.skeletonCell, { opacity: opacityAnimation }]} />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const DropdownSelector = ({ title, options, selected, onSelect }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options);

  useEffect(() => {
      setFilteredOptions(
          options.filter((item) => {
              const searchTerm = searchQuery.toLowerCase();
              if (typeof item === 'string') {
                  return item.toLowerCase().includes(searchTerm);
              } else if (item && typeof item === 'object' && item.name) {
                  return item.name.toLowerCase().includes(searchTerm);
              }
              return false;
          })
      );
  }, [searchQuery, options]);

  const getDisplayText = (item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && item.name) return item.name;
      return '';
  };

  return (
      <>
          <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setModalVisible(true)}
          >
              <Text style={styles.dropdownButtonText} numberOfLines={1} ellipsizeMode="tail" >{getDisplayText(selected) || title}</Text>
              <Ionicons name="chevron-down" size={14} color="#666" />
          </TouchableOpacity>

          <Modal
              animationType="slide"
              transparent={true}
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}
          >
              <View style={styles.modalContainer}>
                  <View style={styles.modalContent}>
                      <Text style={styles.modalTitle}>{`Select ${title}`}</Text>
                      <View style={styles.searchContainer}>
                          <EvilIcons name="search" size={20} color="black" />
                          <TextInput
                              style={styles.searchInput}
                              placeholder="Search..."
                              value={searchQuery}
                              onChangeText={setSearchQuery}
                          />
                      </View>
                      <FlatList
                          data={filteredOptions}
                          keyboardShouldPersistTaps="handled"
                          renderItem={({ item }) => (
                              <TouchableOpacity
                                  style={styles.optionItem}
                                  onPress={() => {
                                      onSelect(item);
                                      setModalVisible(false);
                                  }}
                              >
                                  <Text style={styles.optionText}>{getDisplayText(item)}</Text>
                              </TouchableOpacity>
                          )}
                          keyExtractor={(item, index) => (item.id?.toString() || item || index.toString())}
                      />
                      <TouchableOpacity
                          style={styles.closeButton}
                          onPress={() => setModalVisible(false)}
                      >
                          <Text style={styles.closeButtonText}>Close</Text>
                      </TouchableOpacity>
                  </View>
              </View>
          </Modal>
      </>
  );
};

  const StandingsTable = ({ data }:any) => {
      console.log('StandingsTable data:', data);
      return (
        <ScrollView horizontal={true} style={styles.tableContainer}>
          <View style={styles.tableMain}>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.positionCell]}>Pos</Text>
              <Text style={[styles.headerCell, styles.teamCell]}>Team</Text>
              <Text style={styles.headerCell}>P</Text>
              <Text style={styles.headerCell}>W</Text>
              <Text style={styles.headerCell}>L</Text>
              <Text style={styles.headerCell}>N/R</Text>
              <Text style={styles.headerCell}>Tied</Text>
              <Text style={styles.headerCell}>Net RR</Text>
              <Text style={styles.headerCell}>Pts</Text>
            </View>
            {data && data.length > 0 ? (
              data.map((item: { position: number; status: string; team: string; played: number; won: number; lost: number; nr: number; tied: number; netRR: string; points: number }, index: number) => {
              const isQualified = item.status === 'Q';
              const rowBackgroundColor = isQualified ? '#f2f2f2' : 'white';
              
              return (
                <View key={index} style={[styles.tableRow, { backgroundColor: rowBackgroundColor }]}>
                  <View style={[styles.cell, styles.positionCell]}>
                    <Text>{index + 1}</Text>
                    {item.status && (
                      item.status === 'Q' ? (
                        <AntDesign name="checkcircle" size={12} color="#4CAF50" style={styles.qualifyIcon} />
                      ) : item.status === 'E' ? (
                        <AntDesign name="closecircle" size={12} color="red" style={styles.qualifyIcon} />
                      ) : null
                    )}
                  </View>
                  <Text style={[styles.cell, styles.teamCell]}>{item.team}</Text>
                  <Text style={styles.cell}>{item.played}</Text>
                  <Text style={styles.cell}>{item.won}</Text>
                  <Text style={styles.cell}>{item.lost}</Text>
                  <Text style={styles.cell}>{item.nr}</Text>
                  <Text style={styles.cell}>{item.tied}</Text>
                  <Text style={styles.cell}>{item.netRR}</Text>
                  <Text style={styles.cell}>{item.points}</Text>
                </View>
              );
            })
            ) : (
              <Text style={styles.noDataText}>No data available</Text>
            )}
          </View>
        </ScrollView>
      );
  };

const styles = StyleSheet.create({
  containerWrapper: {
    flex: 1,
    position: 'relative',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontFamily:'SairaSemiBold',
    color: 'white',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8542D8',
    padding: 16,
    paddingVertical:10
  },
  headerSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 10,
    flex: 1,
    marginLeft: 16,
    height:40
  },
  headerSearchInput: {
    flex: 1,
    color: 'white',
    paddingVertical: 8,
    paddingLeft: 5,
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  dropdownContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    alignItems:'center',
    backgroundColor:"#fff"
  },
  dropdownButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: '#f0f0f0',
    padding:8,
    marginHorizontal: 5,
  },
  dropdownButtonText: {
    fontSize: 12,
    color: '#333',
    fontFamily:"SairaRegular",
    maxWidth:75
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 16,
    fontFamily:'SairaRegular',
    marginBottom: 10,
    textAlign:'center'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    padding: 5,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 5,
    fontSize: 16,
    fontFamily:'SairaRegular'
  },
  optionItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 16,
    fontFamily:'SairaRegular'
  },
  closeButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#8A2BE2',
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaSemiBold',
  },
  tableContainer: {
    marginHorizontal: 16,
    marginBottom:10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 5,
    overflow:'hidden'
  },
  tableMain:{
    borderRadius: 0,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#8542D8',
    padding: 10,
    borderTopLeftRadius:4,
    borderTopRightRadius:4,
  },
  headerCell: {
    color: 'white',
    textAlign: 'center',
    paddingHorizontal: 10,
    minWidth: 60,
    fontFamily:'SairaSemiBold'
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    padding: 10,
    fontFamily:'SairaRegular'
  },
  cell: {
    textAlign: 'center',
    paddingHorizontal: 10,
    minWidth: 60,
    paddingRight:0,
    fontFamily:'SairaRegular'
  },
  positionCell: {
    minWidth: 40,
  },
  teamCell: {
    minWidth: 150,
    maxWidth: 150,
    textAlign: 'left',
  },
  teamName: {
    fontSize: 12,
    textAlign: 'left',
    fontFamily:'SairaRegular'
  },
  qualifyIcon: {
    position:'absolute',
    right:34,
    top:4
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  legendText: {
    marginLeft: 5,
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  groupTitle: {
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    backgroundColor: '#f5f5f5',
    color: '#000',
    paddingHorizontal:16,
    paddingVertical:4,
    marginBottom:0
  },
  skeletonHeader: {
    flexDirection: 'row',
    backgroundColor: '#e0e0e0',
    padding: 10,
  },
  skeletonHeaderCell: {
    width: 60,
    height: 20,
    backgroundColor: '#cccccc',
    marginHorizontal: 5,
    borderRadius: 4,
  },
  skeletonRow: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  skeletonCell: {
    width: 60,
    height: 20,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 5,
    borderRadius: 4,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  noResultsText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'SairaSemiBold',
    textAlign: 'center'
  },
  animation: {
    width: '100%', 
    height: 200,
    alignSelf: 'center',
    marginBottom:10
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  noDataText:{
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#8542D8',
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily:'SairaSemiBold'
  },
  scrollTopButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#8542D8',
    borderRadius: 30,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  scrollTopButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
