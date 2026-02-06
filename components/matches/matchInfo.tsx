import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const matchData = {
  info: {
    venue: 'Sri Krishna Arts & Science College',
    date: 'September 15, 2024',
    time: '7:30 AM',
    tossResult: 'Pending',
    umpires: 'Marimuthu, Manikandan',
    referee: 'Sapareshan, Santhosh',
    seriesInfo: 'Kovai Corporate League 2024',
  },
  teamA: {
    name: 'Dsignz Media',
    score: '112/7',
    overs: '10.0',
    players: [
      'Sapareshan', 'Santhosh Rajan', 'Santhosh Pachaimuthu', 'Dinesh Chidambaram', 'Shyam Sundar',
      'Mohan', 'Praveen', 'Logu singaravel', 'Logesh', 'Ayyan Raj', 'Ranjith'
    ]
  },
  teamB: {
    name: 'Accenture',
    score: '-',
    overs: '-',
    players: [
      'MariMuthu Maruthasalam', 'Manikandan Rangan', 'Madhu', 'Ashwin', 'Ramesh',
      'Hari Vignesh', 'Saso Baby', 'Vishwa', 'Gokul', 'Kalidasan', 'Meganathan'
    ]
  }
};

const TeamInfo = ({ team, players }:any) => (
  <View style={styles.teamContainer}>
    <Text style={styles.teamName}>{team}</Text>
    <View style={styles.playersContainer}>
      {players.map((player:any, index:any) => (
        <Text key={index} style={styles.playerName}>{player.name},</Text>
      ))}
    </View>
  </View>
);

const MatchInfo = ({info, teamA, teamB}: any) => {
    return ( <ScrollView style={styles.container}>
      <Text style={styles.infoTitle}>Match Information</Text>
      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Ionicons name="location" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>{info.venue}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="calendar" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>{info.date}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="time" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>{info.time}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="medal" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>Toss: {info.tossResult}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="person" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>
            <Text style={{fontFamily:'SairaSemiBold',color:'#333'}}>Umpires: </Text>
            {info.umpires}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="pencil" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>
            <Text style={{fontFamily:'SairaSemiBold',color:'#333'}}>Scorer: </Text>
            {info.referee}
          </Text>
        </View>
        {/* <View style={styles.infoItem}>
          <Ionicons name="trophy" size={20} color="#4a0e78" />
          <Text style={styles.infoText}>{info.seriesInfo}</Text>
        </View> */}
         <View style={[styles.infoItem, styles.fullWidth]}>
          <Ionicons name="trophy" size={20} color="#4a0e78" />
          <Text style={[styles.infoText, styles.seriesInfoText]}>{info.seriesInfo}</Text>
        </View>
      </View>
      
      <Text style={styles.teamsTitle}>Teams</Text>
      <TeamInfo 
        team={teamA.name}
        score={teamA.score}
        overs={teamA.overs}
        players={teamA.players}
      />
      <TeamInfo 
        team={teamB.name}
        score={teamB.score}
        overs={teamB.overs}
        players={teamB.players}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  infoTitle: {
    fontSize: 20,
    color: '#4a0e78',
    textAlign: 'center',
    padding: 10,
    fontFamily:'SairaSemiBold'
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 12,
    color: '#333',
    marginLeft: 10,
    flex: 1,
    fontFamily:'SairaRegular'
  },
  teamsTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold',
    color: '#4a0e78',
    textAlign: 'center',
    padding:10
  },
  teamContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal:20
  },
  teamName: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    color: '#4a0e78',
    marginBottom: 10,
  },
  playersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  playerName: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
    paddingRight:2,
    fontFamily:'SairaRegular',
  },
  fullWidth: {
    width: '100%',
  },
  seriesInfoText: {
    textAlign: 'left',
  },
});

export default MatchInfo;