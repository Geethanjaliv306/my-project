import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Linking, StyleSheet, FlatList, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import HeaderLayout from '../header';
import {ASSESTS_URL, getAllVenues} from '@/app/services/service'
import VenueSkeletonLoader from '../common/skeletonLoader';
import ShareButton from '../common/shareButton';

const PLACEHOLDER_IMAGE = 'https://media.istockphoto.com/id/1255328634/photo/cricket-leather-ball-resting-on-bat-on-the-stadium-pitch.webp?s=2048x2048&w=is&k=20&c=5YgTlWqX4GDDcMzS2vLGpbx3PcwuY1a64hlmfo9kfuc=';
const VenueComponent = () => {
  const [venues, setVenues] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  console.log("venues",venues)
  const contentRef = useRef<View>(null);
  

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
     const data = await getAllVenues();
     console.log("data",data)
     setLoading(false);

      setVenues(data);
    } catch (error) {
      console.error('Error fetching venues:', error);
      setLoading(false);
    }
  };

  const openMap = (name:any) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
    Linking.openURL(url);
  };

  const filteredVenues = venues.filter(venue =>
    venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    venue.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setLoading(true)
    fetchVenues().then(() => {
      setRefreshing(false);
      setLoading(false);
    });
  }, []);

  const renderVenueCard = ({ item }:any) => (
    <View style={styles.MapcardWrapper} >
      <Image
        source={{ uri: item.image ? `${ASSESTS_URL}/venues_images/${item.image}` : PLACEHOLDER_IMAGE }}
        style={styles.image}
      />
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.name}</Text>
        <TouchableOpacity onPress={() => openMap(item.name)} style={styles.buttonContainer} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <LinearGradient
            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitButton}
          >
            <Ionicons name="map-outline" size={20} color="white" />
            <Text style={styles.buttonText}>Get Directions</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <VenueSkeletonLoader refreshing={refreshing} onRefresh={onRefresh} />
    );
  }

  return (
    <View ref={contentRef} style={{flex:1}} collapsable={false}>
      <HeaderLayout contentRef={contentRef}/>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.headerText}>Venues</Text>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={16} color="#e0e0e0" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search venue"
              value={searchQuery}
              onChangeText={setSearchQuery}
               placeholderTextColor="#e0e0e0"
            />
          </View>
          <ShareButton viewRef={contentRef} marginLeft={12} marginRight={0}/>
        </View>
         {filteredVenues.length > 0 ? (
          <FlatList
            data={filteredVenues}
            renderItem={renderVenueCard}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        ) : (
          <View style={styles.notFoundContainer}>
            <Text style={styles.notFoundText}>No venues found</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer:{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8542D8',
    padding: 16,
    paddingVertical:10
  },
  headerText: {
    fontSize: 24,
    fontFamily:'SairaSemiBold',
    color: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 10,
    flex: 1,
    marginLeft: 16,
    height:40
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: 'white',
    paddingVertical: 8,
    paddingLeft: 5,
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  listContainer: {
    padding: 16,
    paddingVertical:10,
  },
  MapcardWrapper: {
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 15,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
    backgroundColor: '#f0f0f0',
  },
  infoContainer: {
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  name: {
    fontSize: 16,
    fontFamily:'SairaRegular',
    marginBottom: 16,
    color:'#36454F'
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    fontFamily:'SairaSemiBold'
  },
  buttonContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    height:40,
    alignContent:'center',
    justifyContent:'center',
    flex:1
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // paddingVertical: 12,
    borderRadius: 5,
    height:'100%'
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaRegular',
    marginLeft: 10,
    alignContent:'center',
    justifyContent:'center',
    textAlign:'center'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 18,
    color: '#666',
  },
});

export default VenueComponent;