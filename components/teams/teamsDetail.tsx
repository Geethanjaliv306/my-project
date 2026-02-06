import React, { useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { 
  View, 
  Text, 
  StatusBar, 
  Image, 
  StyleSheet, 
  ImageBackground, 
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  TouchableOpacity
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import HeaderLayout from "../header";
import { fetchPlayersDetailsByTeam } from "@/app/services/service";
import { ASSESTS_URL } from "@/app/services/service";
import ShareButton from "../common/shareButton";

interface Player {
  id: number;
  role: string;
  image: string;
  name: string;
  bgImage: string;
}

const LoadingState = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#614092" />
    <Text style={styles.loadingText}>Loading team details...</Text>
  </View>
);

const ErrorState = ({ message, onRetry }) => (
  <View style={styles.errorContainer}>
    <Text style={styles.errorText}>{message}</Text>
    {onRetry && (
      <Text style={styles.retryText} onPress={onRetry}>
        Tap to retry
      </Text>
    )}
  </View>
);

const PlayerCard = ({ player }) => (
  <View style={styles.playerInfoWrapper}>
    <ImageBackground 
      style={styles.playerInfoCard} 
      source={require('../../assets/images/backgrounds/teambg_1.jpg')}
    >
      <Image
        source={{ uri: `${ASSESTS_URL}/player_images/${player.image}` }}
        style={styles.playerImage}
      />
    </ImageBackground>
    <Text style={styles.playerName}>{player.name}</Text>
    <View style={styles.cta_container}>
      <View style={styles.mainLabel}>
        <Text style={styles.text}>{player.role}</Text>
      </View>
      <View style={styles.shadow} />
    </View>
  </View>
);

const SearchAndSort = ({ onSearch, sortOrder, onSort }:any) => (
    <View style={styles.filterContainer}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or role..."
          placeholderTextColor="#666"
          onChangeText={onSearch}
        />
      </View>
      <TouchableOpacity 
        style={styles.sortButton}
        onPress={onSort}
        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
      >
        <Text style={styles.sortButtonText}>
          Sort {sortOrder === 'asc' ? '↑' : '↓'}
        </Text>
      </TouchableOpacity>
    </View>
  );
  

export default function TeamsDetail() {
  const { teamId, teamSlug } = useLocalSearchParams();
  const [players, setPlayers] = useState([]);
  const [teamLogo, setTeamLogo] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filteredPlayers, setFilteredPlayers] = useState([]);
  const contentRef = useRef<View>(null);


  const loadPlayers = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);

    try {
      const data = await fetchPlayersDetailsByTeam(teamId);
      if (data && data.players) {
        setPlayers(data.players);
        setTeamLogo(data.teamLogo);
      } else {
        setError('No player data available');
      }
    } catch (error) {
      console.error('Error fetching players:', error);
      setError('Failed to load team details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlayers();
  }, [teamId]);

  useEffect(() => {
    let result = [...players];    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(player => 
        player.name.toLowerCase().includes(query) || 
        player.role.toLowerCase().includes(query)
      );
    }
        result.sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      if (sortOrder === 'asc') {
        return nameA.localeCompare(nameB);
      }
      return nameB.localeCompare(nameA);
    });
    
    setFilteredPlayers(result);
  }, [players, searchQuery, sortOrder]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleSort = () => {
    setSortOrder(current => current === 'asc' ? 'desc' : 'asc');
  };


  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadPlayers(false).finally(() => setRefreshing(false));
  }, [teamId]);

  const renderContent = () => {
    if (isLoading) {
      return <LoadingState />;
    }

    if (error) {
      return <ErrorState message={error} onRetry={() => loadPlayers()} />;
    }

    if (!players || players.length === 0) {
      return <ErrorState message="No players found for this team" onRetry={() => loadPlayers()} />;
    }

    return (
        <View style={styles.squadInfo}>
            <SearchAndSort 
                onSearch={handleSearch}
                sortOrder={sortOrder}
                onSort={handleSort}
            />
            {filteredPlayers.length === 0 ? (
            <View style={styles.noResultsContainer}>
                <Text style={styles.noResultsText}>No players match your search</Text>
            </View>
            ) : (
            filteredPlayers.map((player) => (
                <PlayerCard key={player.id} player={player} />
            ))
            )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} ref={contentRef} collapsable={false}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#614092"
        networkActivityIndicatorVisible={true}
        translucent={true}
        hidden={false}
      />
      <HeaderLayout />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#614092']}
          />
        }
      >
        <View style={styles.squadBannerWrapper}>
          <ImageBackground
            source={require('../../assets/images/backgrounds/squadbg.jpg')}
            style={styles.squadBanner}
          />
          <View style={styles.logoContainer}>
            {teamLogo ? (
              <Image
                source={{ uri:  `${ASSESTS_URL}/team_logos/${teamLogo}`}}
                style={styles.logo}
              />
            ) : (
              <View style={[styles.logo, styles.logoPlaceholder]} />
            )}
            <Text style={styles.teamName}>{teamSlug}</Text>
          </View>
        </View>
        {renderContent()}
      </ScrollView>
      <View style={styles.shareButtonContainer}>
        <ShareButton viewRef={contentRef} marginLeft={0} marginRight={0}/>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  squadBannerWrapper: {
    height: 250,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  squadBanner: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    width: '100%',
    height: '100%',
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    backgroundColor: 'white',
    borderRadius: 100,
    borderWidth: 3,
    borderColor: '#FBC638',
  },
  logoPlaceholder: {
    backgroundColor: '#e1e1e1',
  },
  teamName: {
    color: 'white',
    fontSize: 32,
    fontFamily: 'SairaRgular',
  },
  playerInfoWrapper: {
    width: '100%',
    marginBottom:30
  },
  playerInfoCard: {
    borderRadius: 12,
    marginBottom: 10,
    width: 'auto',
    height: 400,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    padding: 30,
  },
  playerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    objectFit: 'cover',
  },
  playerName: {
    fontFamily: 'SairaRegular',
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
  },
  mainLabel: {
    backgroundColor: '#FBC638',
    paddingVertical: 10,
    paddingHorizontal: 20,
    transform: [{ skewX: '-20deg' }],
    zIndex: 1,
    width: '100%',
  },
  text: {
    color: 'black',
    fontSize: 16,
    transform: [{ skewX: '10deg' }],
    textAlign: 'center',
  },
  shadow: {
    position: 'absolute',
    left: 6,
    top: 6,
    width: '100%',
    height: '100%',
    backgroundColor: '#6225E6',
    transform: [{ skewX: '-20deg' }],
  },
  cta_container:{
    width:230,
    height:40,
    marginHorizontal:'auto',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#614092',
    fontFamily: 'SairaRegular',
    fontSize: 16,
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#666',
    fontFamily: 'SairaRegular',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  retryText: {
    color: '#614092',
    fontFamily: 'SairaSemiBold',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingBottom: 20,
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 8,
    marginRight:10
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 15,
    fontFamily: 'SairaRegular',
    fontSize: 16,
    color: '#333',
  },
  sortButton: {
    height: 40,
    backgroundColor: '#614092',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  sortButtonText: {
    color: 'white',
    fontFamily: 'SairaRegular',
    fontSize: 16,
  },
  noResultsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontFamily: 'SairaRegular',
    fontSize: 16,
    color: '#666',
  },
squadInfo:{
   paddingVertical:20,
   paddingHorizontal:15
},
title: {
    marginBottom: 30,
    fontFamily: 'SairaSemiBold',
    fontSize: 32,
},
playerInfo:{
    flexDirection:'column',
    justifyContent:'center',
    alignItems:'center',
    width:'100%'
},
shareButtonContainer:{
  position: 'absolute',
    bottom: 20,
    right: 0,
    backgroundColor: '#8542D8',
    borderRadius: 30,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 1000,
}
});


