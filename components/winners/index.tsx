import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ShareButton from './../common/shareButton';


const seasonMap = {
  2018: 'I',
  2019: 'II',
  2021: 'III',
  2022: 'IV',
  2023: 'V',
  2024: 'VI'
};

const seasonsData = {
    2024: [
      { title: 'Winners', value: 'Bosch Igniters', icon: 'fa-trophy' },
      { title: 'Runners', value: 'Verticul', icon: 'fa-medal' },
      { title: '3rd Place', value: 'Gilbarco', icon: 'fa-award' },
      { title: '4th Place', value: 'Capegemini', icon: 'fa-flag-checkered' },
      { title: 'Fair Play Award', value: 'Iamneo', icon: 'fa-handshake' },
      { title: 'Best Spirited Team', value: 'HCL', icon: 'fa-star' },
      { title: 'Best Batsman', value: 'Dhanajay (Capegemini)', icon: 'fa-person-running' },
      { title: 'Best Bowler', value: 'Sasi (CTS Spartans)', icon: 'fa-baseball' },
      { title: 'Man of the Series', value: 'Kishore (Verticurl)', icon: 'fa-crown' },
      { title: 'Most Catches', value: 'Ananth Krishnan (Verticurl)', icon: 'fa-hand-back-fist' },
      { title: 'Fastest 50', value: 'Anas Mohamad (Wipro)', icon: 'fa-bolt' },
      { title: 'Electric Striker Award', value: 'Natraj (Eleviant)', icon: 'fa-bolt' },
      { title: 'Most 6\'s', value: 'Sathish (Capegemini)', icon: 'fa-six' },
      { title: 'Most 4\'s', value: 'Logesh (Eleviant)', icon: 'fa-four' },
      { title: 'Best Bowling Figure', value: 'Naveen (Iamneo)', icon: 'fa-chart-line' }
  ],
  2023: [
    { title: 'Winners', value: 'Bosch Igniters', icon: 'fa-trophy' },
    { title: 'Runners', value: 'Cummins', icon: 'fa-medal' },
    { title: '3rd Place', value: 'QBSS', icon: 'fa-award' },
    { title: '4th Place', value: 'Objectways', icon: 'fa-flag-checkered' },
    { title: 'Fair Play Award', value: 'Caro Tech', icon: 'fa-handshake' },
    { title: 'Best Batsman', value: 'Manikandan (SKPTS)', icon: 'fa-person-running' },
    { title: 'Best Bowler', value: 'Gopala Krishnan (Bosch Igniters)', icon: 'fa-baseball' },
    { title: 'Man of the Series', value: 'Dinesh (Object Ways)', icon: 'fa-crown' },
    { title: 'Most Catches', value: 'Prasanth (Bosch Igniters)', icon: 'fa-hand-back-fist' },
    { title: 'Fastest 50', value: 'Boobalan (SKPTS)', icon: 'fa-bolt' },
    { title: 'Fastest 100', value: 'Kavin (Object Ways)', icon: 'fa-explosion' },
    { title: 'Most 6\'s', value: 'Manikandan (SKPTS)', icon: 'fa-six' },
    { title: 'Best Strike Rate ', value: 'Saravana Kumar (Pricol)', icon: 'fa-chart-line' },
    { title: 'Best Bowling Figure', value: 'Ganapathy (AHS)', icon: 'fa-chart-line' }
],
2022: [
  { title: 'Winners', value: 'ABT', icon: 'fa-trophy' },
  { title: 'Runners', value: 'SKPTS', icon: 'fa-medal' },
  { title: '3rd Place', value: 'GVR Champs', icon: 'fa-award' },
  { title: '4th Place', value: 'Exterro', icon: 'fa-flag-checkered' },
  { title: 'Fair Play Award', value: 'Exterro', icon: 'fa-handshake' },
  { title: 'Best Batsman', value: 'Vinod (ABT)', icon: 'fa-person-running' },
  { title: 'Best Bowler', value: 'Sethu (SKPTS)', icon: 'fa-baseball' },
  { title: 'Man of the Series', value: 'Natraj (Impiger)', icon: 'fa-crown' }
],
2021: [
{ title: 'Winners', value: 'ABT', icon: 'fa-trophy' },
{ title: 'Runners', value: 'GVR Champs', icon: 'fa-medal' },
{ title: '3rd Place', value: 'SKPTS', icon: 'fa-award' },
{ title: '4th Place', value: 'BH Warriors ', icon: 'fa-flag-checkered' },
{ title: 'Fair Play Award', value: 'BH Warriors ', icon: 'fa-handshake' },
{ title: 'Best Batsman', value: 'Aravind (Kirtilal)', icon: 'fa-person-running' },
{ title: 'Best Bowler', value: 'Murugesh (BH Warriors)', icon: 'fa-baseball' },
{ title: 'Man of the Series', value: 'Syed (ABT)', icon: 'fa-crown' }
],
2019: [
{ title: 'Winners', value: 'HCL', icon: 'fa-trophy' },
{ title: 'Runners', value: 'Impiger', icon: 'fa-medal' },
{ title: '3rd Place', value: 'Bosch Thunderzings', icon: 'fa-award' },
{ title: '4th Place', value: 'Cognizant Slog warriors', icon: 'fa-flag-checkered' },
{ title: 'Fair Play Award', value: 'Information Evolution', icon: 'fa-handshake' },
{ title: 'Best Batsman', value: 'Suresh (Cameron)', icon: 'fa-person-running' },
{ title: 'Best Bowler', value: 'Sugaraj (HCL)', icon: 'fa-baseball' },
{ title: 'Man of the Series', value: 'Bharath (Slog warriors CTS)', icon: 'fa-crown' },
{ title: 'Fastest 50', value: 'Viju (Swigy IT)', icon: 'fa-bolt' },
{ title: 'Most 6\'s', value: 'Natraj (Impiger)', icon: 'fa-six' },
],
2018: [
{ title: 'Winners', value: 'HCL', icon: 'fa-trophy' },
{ title: 'Runners', value: 'Exterro', icon: 'fa-medal' },
{ title: '3rd Place', value: 'Skava', icon: 'fa-award' },
{ title: '4th Place', value: 'Jio', icon: 'fa-flag-checkered' }
],
};

const WinnersScreen = ({ year }) => {
  const getIconName = (faIcon) => {
    const iconMap = {
      'fa-trophy': 'trophy',
      'fa-medal': 'medal',
      'fa-award': 'star-circle',
      'fa-flag-checkered': 'flag-checkered',
      'fa-handshake': 'handshake',
      'fa-person-running': 'run-fast',
      'fa-baseball': 'baseball',
      'fa-crown': 'crown',
      'fa-hand-back-fist': 'hand-back-left',
      'fa-bolt': 'lightning-bolt',
      'fa-explosion': 'flash',
      'fa-six': 'numeric-6-circle',
      'fa-four': 'numeric-4-circle',
      'fa-chart-line': 'chart-line',
      'fa-star': 'star'
    };
    return iconMap[faIcon] || 'information';
  };

  return (
    <View style={styles.sceneContainer}>
      <ScrollView style={styles.awardsContainer}>
        {seasonsData[year].map((award, index) => (
          <View key={index} style={styles.awardItem}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={getIconName(award.icon)}
                size={24}
                color="#8542D8"
              />
            </View>
            <View style={styles.awardContent}>
              <Text style={styles.awardTitle}>{award.title}</Text>
              <Text style={styles.awardValue}>{award.value}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const WinnersComponent = ({contentRef}:any) => {
  const [index, setIndex] = useState(0);
  const [routes] = useState(
    Object.keys(seasonsData)
      .reverse()
      .map((year) => ({ key: year, title: year }))
  );

  const renderScene = SceneMap(
    Object.keys(seasonsData)
      .reverse()
      .reduce((acc, year) => {
        acc[year] = () => <WinnersScreen year={parseInt(year)} />;
        return acc;
      }, {})
  );

  const renderTabBar = (props) => (
    <TabBar
      {...props}
      scrollEnabled
      style={styles.tabBar}
      tabStyle={styles.tabStyle}
      labelStyle={styles.tabLabel}
      indicatorStyle={styles.tabIndicator}
      activeColor="#8542D8"
      inactiveColor="#666"
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.sceneContainer}>
        <View style={styles.seasonHeader}>
          <Text style={styles.seasonHeaderText}>Season {seasonMap[routes[index].key]} - {routes[index].key}</Text>
          <View style={{position:'absolute',right:12,top:12}}>
            <ShareButton viewRef={contentRef} marginLeft={0} marginRight={0}/>
          </View>
        </View>
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          renderTabBar={renderTabBar}
          onIndexChange={setIndex}
          initialLayout={{ width: Dimensions.get('window').width }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  sceneContainer: {
    flex: 1,
  },
  header: {
    backgroundColor: '#8542D8',
    paddingVertical: 12,
    alignItems: 'center',
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
  },
  seasonHeader: {
    backgroundColor: '#8542D8',
    paddingVertical: 12,
    alignItems: 'center',
    position:'relative'
  },
  seasonHeaderText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'SairaSemiBold',
  },

  tabBar: {
    backgroundColor: '#fff',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    padding:0,
  },
  tabStyle: {
    width: 'auto',
  },
  tabLabel: {
    fontFamily: 'SairaRegular',
    fontSize: 14,
  },
  tabIndicator: {
    backgroundColor: '#8542D8',
  },
  awardsContainer: {
    marginBottom:20,
    paddingHorizontal:16,
    paddingVertical:12
  },
  awardItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 6,
    borderRadius: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 40,
    backgroundColor: 'rgba(35, 0, 75, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  awardContent: {
    flex: 1,
  },
  awardTitle: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'SairaSemiBold',
  },
  awardValue: {
    fontSize: 14,
    color: '#8542D8',
    fontFamily: 'SairaRegular',
  },
});

export default WinnersComponent;