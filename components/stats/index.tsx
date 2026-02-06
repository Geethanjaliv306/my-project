import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Dimensions, Animated, RefreshControl, Platform } from 'react-native';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import AppModal from '../common/AppModal';
import PlayerStatsCard from './playerStatsCard';
import {getBattingStats, getBowlingStats, getTeams, getTournaments } from '@/app/services/service';

const { width } = Dimensions.get('window');

const SkeletonLoader = () => (
  <View style={styles.skeletonContainer}>
    <View style={[styles.skeletonRow, styles.skeletonHeader]}>
      <View style={[styles.skeletonCell, { width: 60 }]} />
      <View style={[styles.skeletonCell, { width: 120 }]} />
      <View style={[styles.skeletonCell, { width: 60 }]} />
      <View style={[styles.skeletonCell, { width: 60 }]} />
    </View>
    
    {[1, 2, 3, 4].map((_, index) => (
      <View key={index} style={[styles.skeletonRow, index % 2 === 0 ? styles.skeletonRowEven : styles.skeletonRowOdd]}>
        <View style={[styles.skeletonCell, { width: 60 }]} />
        <View style={[styles.skeletonCell, { width: 120 }]} />
        <View style={[styles.skeletonCell, { width: 60 }]} />
        <View style={[styles.skeletonCell, { width: 60 }]} />
      </View>
    ))}
    
  </View>
);

const INITIAL_ITEMS_COUNT = 20;
const ITEMS_PER_LOAD = 20;
const SCROLL_THRESHOLD = 200;

const LoadingDots = () => {
  const [dots, setDots] = useState('');
  
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading{dots}</Text>
    </View>
  );
};

const LoadingSpinner = () => {
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startSpinning = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(spinValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          })
        ])
      ).start();
    };

    startSpinning();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.loadingContainer}>
      <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }] }]}>
        <MaterialIcons name="refresh" size={24} color="#4F46E5" />
      </Animated.View>
    </View>
  );
};

// Scroll to top button with fade animation
const ScrollTopButton = ({ onPress, visible }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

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
        },
      ]}
    >
      <TouchableOpacity onPress={onPress} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
        <MaterialIcons name="keyboard-arrow-up" size={24} color="#ffffff" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const Statistics = ({contentRef}:any) => {
  const [selectedSeason, setSelectedSeason] = useState('All Seasons');
  const [selectedCategory, setSelectedCategory] = useState('Batting');
  const [selectedTeam, setSelectedTeam] = useState('All Teams');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [currentDropdown, setCurrentDropdown] = useState(null);
  const [modalSearchQuery, setModalSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [displayedData, setDisplayedData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const scrollViewRef = useRef(null);
  const [scrollY] = useState(new Animated.Value(0));
  const [seasons, setSeasons] = useState(['All Seasons']); 
  const [teams, setTeams] = useState(['All Teams']); 
  const categories = ['Batting', 'Bowling'];
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);
  const [seasonsId, setSeasonsId] = useState([]); 

  useEffect(() => {
    if (selectedSeasonId !== null) {
      fetchData(); 
    } else {
      fetchData();
    }
  }, [selectedSeasonId, selectedCategory]); 

  const fetchData = async () => {
    setIsInitialLoading(true);
    setHasMoreData(true);
  
    try {
      const data = selectedCategory === 'Batting'
        ? await getBattingStats(selectedSeasonId) 
        : await getBowlingStats(selectedSeasonId); 
  
      setAllData(data);
      setDisplayedData(data.slice(0, INITIAL_ITEMS_COUNT));
      setHasMoreData(data.length > INITIAL_ITEMS_COUNT);
    } catch (error) {
      console.error('Error fetching data:', error);
      setAllData([]);
      setDisplayedData([]);
      setHasMoreData(false);
    } finally {
      setIsInitialLoading(false);
    }
  };

  const loadMoreData = useCallback(async () => {
    if (!isLoadingMore) {
      setIsLoadingMore(true);
      try {
        const filteredLength = allData.filter(item => {
          if (!item) return false;
          return selectedTeam === 'All Teams' || (item.team && item.team === selectedTeam);
        }).length;
        
        const currentSize = displayedData.length;
        const nextSize = Math.min(currentSize + ITEMS_PER_LOAD, filteredLength);
        setDisplayedData(allData.slice(0, nextSize));
        setHasMoreData(nextSize < filteredLength);
      } catch (error) {
        console.error('Error loading more data:', error);
      } finally {
        setIsLoadingMore(false);
      }
    }
  }, [allData, displayedData.length, isLoadingMore, selectedTeam]);

  const handleScrollPosition = useCallback((currentScrollY: number) => {
    setShowScrollTop(currentScrollY > SCROLL_THRESHOLD);
  }, []);

  const handleInfiniteScroll = useCallback((event: { nativeEvent: { contentOffset: any; layoutMeasurement: any; contentSize: any; }; }) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isCloseToBottom = 
      layoutMeasurement.height + contentOffset.y >= 
      contentSize.height - paddingToBottom;
    
    if (isCloseToBottom && !isLoadingMore && hasMoreData) {
      loadMoreData();
    }
  }, [isLoadingMore, hasMoreData, loadMoreData]);

  const handleScroll = useCallback((event: { nativeEvent: any; }) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    handleScrollPosition(currentScrollY);
    handleInfiniteScroll(event);
  }, [handleScrollPosition, handleInfiniteScroll]);

  const handleScrollToTop = useCallback(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: 0,
        animated: true,
      });
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setHasMoreData(true);
  
    try {
      const data = selectedCategory === 'Batting'
        ? await getBattingStats(selectedSeasonId)
        : await getBowlingStats(selectedSeasonId);
  
      setAllData(data);
      setDisplayedData(data.slice(0, INITIAL_ITEMS_COUNT));
      setHasMoreData(data.length > INITIAL_ITEMS_COUNT);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [selectedCategory, selectedSeasonId]);

  const getDropdownOptions = useCallback(() => {
    switch (currentDropdown) {
      case 'season': return seasons;
      case 'category': return categories;
      case 'team': return teams;
      default: return [];
    }
  }, [currentDropdown, seasons, teams]);
  

  const handleDropdownSelect = useCallback((value: string) => {
    switch (currentDropdown) {
      case 'season':
        setSelectedSeason(value);
       
        const seasonIndex = seasons.indexOf(value);
        const newSeasonId = seasonIndex === 0 ? null : seasonsId[seasonIndex - 1];
        setSelectedSeasonId(newSeasonId);
        break;
  
      case 'category':
        setSelectedCategory(value);
        break;
  
      case 'team':
        setSelectedTeam(value);
        setDisplayedData(allData.slice(0, INITIAL_ITEMS_COUNT));
        break;;
    }
    setModalVisible(false);
    setModalSearchQuery('');
  }, [currentDropdown, seasons, seasonsId, allData]);

  useEffect(() => {
    getTeams().then((data) => {
      const uniqueTeams = [...new Set(data.map((team: { name: string }) => team.name))] as string[];
      setTeams(['All Teams', ...uniqueTeams]);
    });
  
    getTournaments().then(data => {
      const tournamentNames = data.map((tournament: { name: string }) => tournament.name);
      const tournamentIds = data.map((tournament: { id: any }) => tournament.id);
      setSeasons(['All Seasons', ...tournamentNames]);
      setSeasonsId(tournamentIds);
    });
  }, []);

  
  const filteredData = useMemo(() => {
    const teamFiltered = allData.filter(item => {
      if (!item) return false;
      const matchesTeam = selectedTeam === 'All Teams' || 
        (item.team && item.team === selectedTeam);
      
      const matchesSearch = !searchQuery || 
        (item.player && item.player.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.team && item.team.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesTeam && matchesSearch;
    });
    return teamFiltered.slice(0, displayedData.length);
  }, [allData, displayedData.length, searchQuery, selectedTeam]);

    const filteredModalOptions = useMemo(() => {
      const options = getDropdownOptions();
      return options.filter(option =>
        option.toLowerCase().includes(modalSearchQuery.toLowerCase())
      );
    }, [getDropdownOptions, modalSearchQuery]);


  const renderTableHeader = () => (
    <View style={styles.headerRow}>
      <View style={styles.headerContent}>
        <Text style={[styles.headerCell, styles.posHeaderCell]}>POS</Text>
        <Text style={[styles.headerCell, styles.playerHeaderCell]}>PLAYER</Text>
        {selectedCategory === 'Batting' ? (
          <>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>RUNS</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>MAT</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>INNIG</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>BF</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>AVG</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>SR</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>HS</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>4s</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>6s</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>100s</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>50s</Text>
          </>
        ) : (
          <>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>WKTS</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>MAT</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>OV</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>RUNS</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>ECO</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>3W</Text>
            <Text style={[styles.headerCell, styles.statsHeaderCell]}>5W</Text>
          </>
        )}
      </View>
    </View>
  );


  const renderRow = (item, index) => (
    <View 
      key={index} 
      style={[
        styles.row,
        { backgroundColor: '#ffffff' }
      ]}
    >
      <Text style={[styles.cell, styles.posCell]}>{index + 1}</Text>
      <View style={[styles.cell, styles.playerCell]}>
        <Text style={styles.playerName} numberOfLines={1}>{item.player}</Text>
        <Text style={styles.teamText}>{item.team}</Text>
      </View>
      {selectedCategory === 'Batting' ? (
        <>
          <Text style={[styles.cell, styles.statsCell, styles.runsHighlight]}>{item.runs}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.matches}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.innings}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.bf}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.avg}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.sr}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.highest}</Text>
          <Text style={[styles.cell, styles.statsCell, styles.runsBestHighlight]}>{item.fours}</Text>
          <Text style={[styles.cell, styles.statsCell, styles.runsBestHighlight]}>{item.sixes}</Text>
          <Text style={[styles.cell, styles.statsCell, styles.runsBestHighlight]}>{item.hundreds}</Text>
          <Text style={[styles.cell, styles.statsCell, styles.runsBestHighlight]}>{item.fifties}</Text>
        </>
      ) : (
        <>
          <Text style={[styles.cell, styles.statsCell, styles.runsHighlight]}>{item.wickets}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.matches}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.overs_bowled}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.runs}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.economy}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.threeFer}</Text>
          <Text style={[styles.cell, styles.statsCell]}>{item.fiveFer}</Text>
        </>
      )}
    </View>
  );

   return (
    <ScrollView 
    ref={scrollViewRef}
    style={styles.mainScrollView}
    refreshControl={
      <RefreshControl
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    }
    scrollEventThrottle={16}
    onScroll={Animated.event(
      [{ nativeEvent: { contentOffset: { y: scrollY } } }],
      { 
        useNativeDriver: false,
        listener: handleScroll
      }
    )}
    >

    <View style={styles.container}>
        {isLoadingMore && (
          <View style={styles.centeredLoadingMoreContainer}>
            <LoadingSpinner />
          </View>
        )}

      <ScrollTopButton 
        visible={showScrollTop} 
        onPress={handleScrollToTop}
      />

      <PlayerStatsCard 
      category={selectedCategory}
      selectedSeasonId={selectedSeasonId}
      contentRef={contentRef}
      selectedTeam={selectedTeam} 
      />
      
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.dropdownsContainer}>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setCurrentDropdown('season');
                setModalVisible(true);
              }}
            >
              <Text style={styles.dropdownText}>{selectedSeason}</Text>
              <MaterialIcons name="keyboard-arrow-down" size={20} color="#6B7280" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setCurrentDropdown('category');
                setModalVisible(true);
              }}
            >
              <Text style={styles.dropdownText}>{selectedCategory}</Text>
              <MaterialIcons name="keyboard-arrow-down" size={20} color="#6B7280" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setCurrentDropdown('team');
                setModalVisible(true);
              }}
            >
              <Text style={styles.dropdownText} numberOfLines={1} ellipsizeMode='tail'>{selectedTeam}</Text>
              <MaterialIcons name="keyboard-arrow-down" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      <View style={styles.globalSearchContainer}>
         <View style={styles.globalSearch}>
            <MaterialIcons name="search" size={20} color="#E5E7EB" />
            <TextInput
              style={styles.globalSearchInput}
              placeholder="Search"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
      </View>
        <View style={styles.mainContent}>
          {isInitialLoading ? (
              <SkeletonLoader />
          ) : (
          <ScrollView 
            horizontal 
            style={styles.tableWrapper} 
            contentContainerStyle={{ flexGrow: 1 }}
          >
              <View style={styles.tableContainer}>
                {renderTableHeader()}
                {Array.isArray(filteredData) && filteredData.length > 0 ? (
                  <>
                    {filteredData.map((item, index) => 
                      item ? renderRow(item, index) : null
                    )}
                    {hasMoreData && !isLoadingMore && (
                      <TouchableOpacity 
                        style={styles.loadMoreButton}
                        onPress={loadMoreData}
                      >
                        <Text style={styles.loadMoreText}>Load More</Text>
                      </TouchableOpacity>
                    )}
                  </>
                ) : (
                  <View style={styles.noDataContainer}>
                    <Text style={styles.noDataText}>No data available</Text>
                  </View>
                )}
              </View>
          </ScrollView>
        )}
        </View>
      <AppModal
        isVisible={modalVisible}
        onBackdropPress={() => setModalVisible(false)}
        onBackButtonPress={() => setModalVisible(false)}
        style={styles.modal}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.modalIndicator} />
            <Text style={styles.modalTitle}>Select {currentDropdown}</Text>
          </View>

          <View style={styles.modalSearchContainer}>
            <MaterialIcons name="search" size={20} color="#6B7280" />
            <TextInput
              style={styles.modalSearchInput}
              placeholder="Search..."
              value={modalSearchQuery}
              onChangeText={setModalSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <ScrollView 
            style={styles.modalList}
            contentContainerStyle={styles.modalListContent}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={true}
            bounces={true}
            showsVerticalScrollIndicator={true}
            {...Platform.select({
              ios: {
                alwaysBounceVertical: true,
              }
            })}
            >
            {filteredModalOptions.map((option,index) => (
              <TouchableOpacity
                key={`${option}-${index}`}
                style={styles.modalOption}
                onPress={() => handleDropdownSelect(option)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalOptionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </AppModal>
    </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  mainScrollView: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  filtersContainer: {
    padding: 16,
    paddingBottom:0
  },
  dropdownsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  dropdown: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingVertical:6,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  dropdownText: {
    fontSize: 12,
    color: '#374151',
    marginRight: 8,
    flex: 1,
    fontFamily:'SairaRegular',
  },
  header: {
    padding: 16,
    backgroundColor: '#4c1d95',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    color: '#ffffff',
  },
  globalSearchContainer:{
    paddingHorizontal:16,
    paddingVertical:12
  },
  globalSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flex: 1,
    justifyContent: 'flex-start',
    height: 40,
    paddingHorizontal:8
  },
  globalSearchInput: {
    marginLeft: 8,
    fontSize: 14,
    color: '#000',
    flex: 1,
    fontFamily: 'SairaRegular',
    height: 40,
  },
  tableWrapper: {
    flex: 1,
    marginHorizontal:16,
    marginBottom:16
  },
  tableContainer: {
    backgroundColor: '#ffffff',
    minWidth: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow:'hidden'
  },
  scrollTopButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#8542D8',
    borderRadius: 25,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex:1000
  },
  headerRow: {
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerCell: {
    color: '#374151',
    fontSize: 12,
    paddingVertical: 16,
  },
  cell: {
    justifyContent: 'center',
  },
  posCell: {
    width: 50,
    textAlign: 'center',
    fontFamily:'SairaRegular'
  },
  posHeaderCell: {
    width: 50,
    textAlign: 'center',
    fontFamily:'SairaSemiBold',
  },
  playerCell: {
    width: 150,
    maxWidth:200,
    paddingHorizontal: 12,
  },
  playerHeaderCell: {
    width: 150,
    maxWidth:200,
    paddingHorizontal: 12,
    fontFamily:'SairaSemiBold',
  },
  statsCell: {
    width: 70,
    textAlign: 'center',
    fontFamily:'SairaRegular',
    verticalAlign:'middle'
  },
  statsHeaderCell:{
    fontFamily:'SairaSemiBold',
    fontSize: 12,
    width: 70,
    textAlign:'center'
  },
  playerName: {
    fontSize: 14,
    color: '#1F2937',
    fontFamily:'SairaSemiBold'
  },
  teamText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
    fontFamily:'SairaRegular'
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
    maxHeight: '100%',
    ...Platform.select({
      ios: {
        minHeight: 300,
      }
    }),
  },
  modalHeader: {
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: '#1F2937',
  },
  modalSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    margin: 16,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
  },
  modalSearchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1F2937',
    fontFamily:'SairaRegular'
  },
  modalList: {
    maxHeight: '60%',
    ...Platform.select({
      ios: {
        flex: 1,
      }
    }),
  },
  modalListContent: {
    flexGrow: 1,
    ...Platform.select({
      ios: {
        paddingBottom: 20,
      }
    }),
  },
  modalOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#ffffff',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily:'SairaRegular'
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 12,
    minWidth: width,
    backgroundColor: '#ffffff',
  },
  rowEven: {
    backgroundColor: '#ffffff',
  },
  rowOdd: {
    backgroundColor: '#F9FAFB',
  },
  runsHighlight: {
    fontFamily:'SairaSemiBold',
    backgroundColor: '#F3F4F6',
    padding: 4,
    textAlign:'center',
    verticalAlign:'middle',
    borderRadius:4
  },
  runsBestHighlight: {
    fontFamily:'SairaSemiBold',
    backgroundColor: '#ddd',
    padding: 4,
    textAlign:'center',
    verticalAlign:'middle'
  },
  loadMoreButton: {
    padding: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  loadMoreText: {
    color: '#374151',
    fontSize: 14,
    fontFamily:'SairaSemiBold'
  },
  skeletonText: {
    height: 14,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginVertical: 2,
  },
  skeletonSubtext: {
    width: '60%',
    height: 12,
  },
  loadingDotsContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    transform: [{ translateY: -25 }],
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingDotsText: {
    color: '#6B7280',
    fontSize: 14,
    fontFamily:'SairaSemiBold'
  },
  skeletonContainer: {
    backgroundColor: '#ffffff',
    flex: 1,
  },
  skeletonRow: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  skeletonHeader: {
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 0,
  },
  skeletonRowEven: {
    backgroundColor: '#ffffff',
  },
  skeletonRowOdd: {
    backgroundColor: '#F9FAFB',
  },
  skeletonCell: {
    height: 20,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  loadingTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1000,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily:'SairaSemiBold'
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.5,
  },
  loadingMoreContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noDataText: {
    color: '#6B7280',
    fontSize: 16,
    fontFamily:'SairaSemiBold'
  },
  loadingWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  mainContent: {
    flex: 1,
    position: 'relative',
  },
  
  centeredLoaderContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    transform: [{ translateY: -50 }],
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  centeredLoadingMoreContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  spinner: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Statistics;