import { getScoreBoardPresentData, getScoreBoardUptoData, initiateSocket, SOCKET_URL } from '@/app/services/service';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, TouchableOpacity, ActivityIndicator } from 'react-native';
import {io} from 'socket.io-client';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const getDismissalDetails = (matchStatus: any, player:any) => {
  let dismissalType = player.dismissalType?.toString()?.toLowerCase();
  const defaultBattingStatus = matchStatus.matchStatus === 'active' ? 'Batting' : 'Not Out';
  switch (dismissalType) {
    case 'out':
      return `Out by ${player.bowlerName}`;
    case 'caught':
      return `c ${player.fielderName} b ${player.bowlerName}`;
    case 'bowled':
      return `b ${player.bowlerName}`;
    case 'lbw':
      return `lbw b ${player.bowlerName}`;
    case 'stumped':
      let wicketText = player.fielderName ? `st ${player.fielderName} b ${player.bowlerName}` : `wd & stumped`;
      return wicketText;
    case 'runout':
      return `run out ${player.fielderName}`;
    case 'hit wicket':
    case 'run out':
      return `hit wicket b ${player.bowlerName}`;
    case 'retired hurt':
      return `retired hurt`;
    case 'run out (mankaded)':
      return `run out (mankaded) ${player.fielderName}`;
    case 'retired out':
      return `retired out`;
    case 'caught behind':
      return `c ${player.fielderName} b ${player.bowlerName}`;
    case 'caught & bowled':
      return `c & b ${player.bowlerName}`;
    case 'wd+stumped': return `wd & stumped`; 
    case 'wd+w(runout)': return `wd & run out ${player.fielderName}`; 
    case 'wd+hitwicket': return `wd & hit wicket`; 
    case 'nb+w(runout)': return `no ball & run out ${player.fielderName}`; 
    case 'b+w(runout)': return `bye & run out ${player.fielderName}`;
    case 'lb+w(runout)': return `legbye & run out ${player.fielderName}`;
    default:
      return defaultBattingStatus;
  }
};


  const TeamDetailCard = ({matchStatus, team, battingData, bowlingData, extras, totalScore, totalOvers, fallOfWickets, teamName, currOver, isSuperOver, superOverNumber, currentInning, isActive, yetToBat }: any) => {
    const [expanded, setExpanded] = useState(false);
    const animation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const isCurrentInning = currentInning === isActive;
      console.warn("isCurrentInning",isCurrentInning)
      setExpanded(isCurrentInning);
      Animated.timing(animation, {
        toValue: isCurrentInning ? 1 : 0,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }, [currentInning, isActive]);

  
    const toggleExpand = () => {
      setExpanded(!expanded);
      Animated.timing(animation, {
        toValue: expanded ? 0 : 1,
        duration: 500,
        useNativeDriver: false,
      }).start();
    };
  
    const renderBattingTable = () => (
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.playerNameCell]}>Batsman</Text>
          <Text style={styles.headerCell}>R</Text>
          <Text style={styles.headerCell}>B</Text>
          <Text style={styles.headerCell}>4s</Text>
          <Text style={styles.headerCell}>6s</Text>
          <Text style={styles.headerCell}>SR</Text>
        </View>
        {battingData?.map((player: any, index: number) => (
          <View key={index} style={[styles.tableRow,player.isStriker && styles.strikerRow]}>
            <View style={[styles.cell, styles.playerNameCell]}>
              <Text style={[styles.batsmanName,player.isStriker && styles.strikerText]}>
                {player.name} 
                {player.isCaptain ? ' (C) ' : ''}
                {player.isWicketKeeper ? '(wk)' : ''}
                {player.is_striker ? ' * ' : ''}
              </Text>
              <Text style={styles.dismissalInfo}>{getDismissalDetails(matchStatus, player)}</Text>
            </View>
            <Text style={[styles.cell,styles.runCell]}>{player.runs}</Text>
            <Text style={styles.cell}>{player.balls}</Text>
            <Text style={styles.cell}>{player.fours}</Text>
            <Text style={styles.cell}>{player.sixes}</Text>
            <Text style={styles.cell}>{Number(player.strikeRate).toFixed(1)}</Text>
          </View>
        ))}
      </View>
    );
  
    const renderBowlingTable = () => (
      <View style={styles.bowlingTable}>
        <View style={styles.tableBowlerHeader}>
          <Text style={[styles.headerBowlerCell, styles.playerNameCell]}>Bowler</Text>
          <Text style={styles.headerBowlerCell}>O</Text>
          <Text style={styles.headerBowlerCell}>M</Text>
          <Text style={styles.headerBowlerCell}>R</Text>
          <Text style={styles.headerBowlerCell}>W</Text>
          <Text style={styles.headerBowlerCell}>ECO</Text>
        </View>
        {bowlingData?.map((bowler: any, index: number) => (
          <View key={index} style={styles.tableRow}>
            <Text style={[styles.cell, styles.playerNameCell]}>{bowler.name}</Text>
            <Text style={styles.cell}>{Number(bowler.overs).toFixed(1)}</Text>
            <Text style={styles.cell}>{bowler.maidens}</Text>
            <Text style={styles.cell}>{bowler.runs}</Text>
            <Text style={styles.cell}>{bowler.wickets}</Text>
            <Text style={styles.cell}>{Number(bowler.economy).toFixed(1)}</Text>
          </View>
        ))}
      </View>
    );
  
    const renderFallOfWickets = () => (fallOfWickets.length > 0 && 
      <View style={styles.fowContainer}>
          <View style={styles.tableBowlerHeader}>
            <Text style={[styles.headerBowlerCell, styles.playerNameCell]}>Fall of wickets</Text>
            <Text style={styles.headerBowlerCell}>Score</Text>
            <Text style={styles.headerBowlerCell}>Over</Text>
          </View>
          {fallOfWickets?.map((fow: any, index: number) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.cell, styles.playerNameCell]}>{fow.player}</Text>
              <Text style={styles.cell}>{fow.score}/{index + 1}</Text>
              <Text style={styles.cell}>{fow.over}</Text>
            </View>
          ))}
      </View>
    );


    const renderYetToBat = () => (
      <View style={styles.yetToBatContainer}>
        <View style={styles.yetToBatHeader}>
          <Text style={styles.yetToBatTitle}>{ matchStatus?.matchStatus?.toLowerCase() === 'completed' ? "Did not bat" : "Yet to bat"}</Text>
        </View>
        <View style={styles.yetToBatContent}>
          <Text style={styles.yetToBatPlayer}>
            {yetToBat.map((e: any) => `${e.name} ${e.is_captain ? '(C)' : e.is_captain_wicket_keeper ? '(C-WK)' : e.is_wicket_keeper ? '(WK)' : e.is_12th_man ? '(12th)' : ''}`).join(', ')}
          </Text>
        </View>
      </View>
    );
  
    const maxHeight = animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1000],
    });
  
    return (
      <View style={styles.teamDetailContainer}>
        <TouchableOpacity 
          activeOpacity={0.7}
          onPress={toggleExpand} 
          style={styles.teamDetailHeader}
          hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
        >
        <View style={styles.teamHeaderContent}>
          <Text style={styles.teamDetailName}>{team}</Text>
          {isSuperOver && (
            <Text style={styles.superOverLabel}>
              (Super Over {superOverNumber})
            </Text>
          )}
        </View>
          <Ionicons 
            name={expanded ? 'chevron-up' : 'chevron-down'} 
            size={24} 
            color="#fff"
          />
        </TouchableOpacity>
        
        {expanded && (
          <View style={styles.teamDetails}>
            {renderBattingTable()}
            {renderYetToBat()}

            
            {(extras && Object.keys(extras).length) && 
            <View style={styles.extrasContainer}>
              <Text style={styles.extrasTextTitle}>
                Extras: {extras.total}
              </Text>
              <Text style={styles.extrasText}>
                (b {extras.byes}, lb {extras.legByes}, 
                w {extras.wides}, nb {extras.noBalls}, p {extras.penaltyRuns})</Text>
            </View>
          }
            {renderFallOfWickets()}
            {renderBowlingTable()}
            <View style={styles.totalScoreContainer}>
              <Text style={styles.totalScoreText}>Total: {totalScore}</Text>
              <Text style={styles.totalOversText}>{teamName} ({currOver} Overs)</Text>
            </View>
          </View>
        )}
        </View>
    );
  };
``  


  const MatchScoreBoard = (matchStatus:any, teamAName: any, teamBName: any) => {
    const [firstInning, setFirstInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '00 ',
      batting: [],
      bowling: [],
      fallOfWickets: [],
      currOver: "0.0/0",
      extras: null,
      yetToBat: [],
    });
    const [secondInning, setSecondInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '00',
      batting: [],
      bowling: [],
      fallOfWickets: [],
      currOver: "0.0/0",
      extras: {},
      yetToBat: [],
    });
    const [superOverFirstInning, setSuperOverFirstInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '01',
      batting: [],
      bowling: [],
      fallOfWickets: [],
      currOver: "0.0/0",
      extras: {},
      yetToBat: [],
    });
    const [superOverSecondInning, setSuperOverSecondInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '01',
      batting: [],
      bowling: [],
      fallOfWickets: [],
      currOver: "0.0/0",
      extras: {},
      yetToBat: [],
    });
    const [secondSuperOverFirstInning, setSecondSuperOverFirstInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '01',
      batting: [],
      bowling: [],
      fallOfWickets: [],
      currOver: "0.0/0",
      extras: {},
      yetToBat: [],
    });
    const [secondSuperOverSecondInning, setSecondSuperOverSecondInning] = useState({
      name: 'Batting Team',
      totalScores: '0/0',
      totalOvers: '01',
      batting: [],
      bowling: [],
      fallOfWickets: [], 
      currOver: "0.0/0",
      extras: {},
      yetToBat: [],
    });
    const [currentMatchData, setCurrentMatchData] = useState({scheduleMatchId: null, matchId: null, battingTeam: null, bowlingTeam: null, inningsCompleted: 0});
    const [pdfUri, setPdfUri] = useState<string | undefined>();
    const [generatingPdf, setGenereatingPdf] = useState(false);
    const [isActiveInning, setIsActiveInning] = useState<any>(null)

    useEffect(() => {
    // const socket  = io(SOCKET_URL, {
    //   withCredentials: true, // Include credentials if necessary
    //   transports: ['websocket'],
    // });
    const socket = initiateSocket();
    socket.on('connect', () => {
      console.warn('Match scoreboard socket connected...');
    });
      const matchData = async (isFromScoket: boolean) => {
        let data:any = await AsyncStorage.getItem('currentMatchData');
        data = JSON.parse(data);
        if(data.matchId) {
          setCurrentMatchData(data);
          const matchId = data.matchId;
          const {batting_data, bowler_data, fall_of_wicket, team_details} = await getScoreBoardUptoData(data.matchId);
          console.log("batting_data",batting_data);
          console.log("bowler_data",bowler_data);
          console.log("team_details",team_details)  
          setFirstInning((prev) => {
            return {
              ...prev,
              batting: batting_data.firstInningsBatsMen,
              bowling: bowler_data.firstInningsBowlers,
              fallOfWickets: fall_of_wicket.firstInningsFallOfWickets,
              name: team_details.firstInningsDetails.name,
              totalScores: team_details.firstInningsDetails.score,
              totalOvers: team_details.overs,
              currOver: team_details.firstInningsDetails.curr_over,
              extras: team_details.firstInningsDetails.extras,
              yetToBat: team_details.firstInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
           return batting_data.firstInningsBatsMen.length ? 0 : prev
          })
          setSecondInning((prev) => {
            return {
              ...prev,
              batting: batting_data.secondInningsBatsMen,
              bowling: bowler_data.secondInningsBowlers,
              fallOfWickets: fall_of_wicket.secondInningsFallOfWickets,
              name: team_details.secondInningsDetails.name,
              totalScores: team_details.secondInningsDetails.score,
              totalOvers: team_details.overs,
              currOver: team_details.secondInningsDetails.curr_over,
              extras: team_details.secondInningsDetails.extras,
              yetToBat: team_details.secondInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
            return batting_data.secondInningsBatsMen.length ? 1 : prev
           })
          setSuperOverFirstInning((prev) => {
            return {
              ...prev,
              batting: batting_data.superOverFirstInningsBatsMen,
              bowling: bowler_data.superOverFirstInningsBowlers,
              fallOfWickets: fall_of_wicket.superOverFirstInningsFallOfWickets,
              name: team_details.superOverFirstInningsDetails.name,
              totalScores: team_details.superOverFirstInningsDetails.score,
              currOver: team_details.superOverFirstInningsDetails.curr_over,
              extras: team_details.superOverFirstInningsDetails.extras,
              yetToBat: team_details.superOverFirstInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
            return batting_data.superOverFirstInningsBatsMen.length ? 2 : prev
           })
          setSuperOverSecondInning((prev) => {
            return {
              ...prev,
              batting: batting_data.superOverSecondInningsBatsMen,
              bowling: bowler_data.superOverSecondInningsBowlers,
              fallOfWickets: fall_of_wicket.superOverSecondInningsFallOfWickets,
              name: team_details.superOverSecondInningsDetails.name,
              totalScores: team_details.superOverSecondInningsDetails.score,
              currOver: team_details.superOverSecondInningsDetails.curr_over,
              extras: team_details.superOverSecondInningsDetails.extras,
              yetToBat: team_details.superOverSecondInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
            return batting_data.superOverSecondInningsBatsMen.length ? 3 : prev
           })
          setSecondSuperOverFirstInning((prev) => {
            return {
              ...prev,
              batting: batting_data.secondSuperOverFirstInningsBatsMen,
              bowling: bowler_data.secondSuperOverFirstInningsBowlers,
              fallOfWickets: fall_of_wicket.secondSuperOverFirstInningsFallOfWickets,
              name: team_details.secondSuperOverFirstInningsDetails.name,
              totalScores: team_details.secondSuperOverFirstInningsDetails.score,
              currOver: team_details.secondSuperOverFirstInningsDetails.curr_over,
              extras: team_details.secondSuperOverFirstInningsDetails.extras,
              yetToBat: team_details.secondSuperOverFirstInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
            return batting_data.secondSuperOverFirstInningsBatsMen.length ? 4 : prev
           })
          setSecondSuperOverSecondInning((prev) => {
            return {
              ...prev,
              batting: batting_data.secondSuperOverSecondInningsBatsMen,
              bowling: bowler_data.secondSuperOverSecondInningsBowlers,
              fallOfWickets: fall_of_wicket.secondSuperOverSecondInningsFallOfWickets,
              name: team_details.secondSuperOverSecondInningsDetails.name,
              totalScores: team_details.secondSuperOverSecondInningsDetails.score,
              currOver: team_details.secondSuperOverSecondInningsDetails.curr_over,
              extras: team_details.secondSuperOverSecondInningsDetails.extras,
              yetToBat: team_details.secondSuperOverSecondInningsDetails.yetToBat,
            }
          });
          setIsActiveInning((prev: any) => {
            return batting_data.secondSuperOverSecondInningsBatsMen.length ? 5 : prev
           })
          // if(!isFromScoket){
            socket.on(`set-scoreboard-match-data-${matchId}`, async (matchId) =>{
              let {inning, batting_data, bowling_data, fall_of_wicket, team_details} = await getScoreBoardPresentData(matchId);
              setIsActiveInning(inning)
              if(inning == 0) {
                setFirstInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.overs,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
              if(inning == 1) {
                setSecondInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.name,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
              if(inning == 2) {
                setSuperOverFirstInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.name,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
              if(inning == 3) {
                setSuperOverSecondInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.name,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
              if(inning == 4) {
                setSecondSuperOverFirstInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.name,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
              if(inning == 5) {
                setSecondSuperOverSecondInning((prev: any) => {
                  // const batsMenData: any[] = handlePresentBatsMenData(prev.batting, batting_data, fall_of_wicket);
                  const batsMenData: any[] = batting_data.length ? batting_data : prev.batting;
                  // bowling_data = bowling_data ? [bowling_data] : null;
                  // const bowlersData: any[] = handlePresentBowlersData(prev.bowling, bowling_data);
                  const bowlersData: any[] = bowling_data.length ? bowling_data : prev.bowling;
                  fall_of_wicket = fall_of_wicket.length ? fall_of_wicket : prev.fallOfWickets;
                  return {
                    ...prev,
                    batting: [...batsMenData],
                    bowling: [...bowlersData],
                    fallOfWickets: [...fall_of_wicket],
                    name: team_details.name,
                    totalScores: team_details.score,
                    totalOvers: team_details.name,
                    currOver: team_details.curr_over,
                    extras: team_details.extras,
                    yetToBat: team_details.yetToBat,
                  }
                });
              }
            });
            socket.on(`undo-score-board-${matchId}`, async() => {
              socket.off(`set-scoreboard-match-data-${matchId}`);
              matchData(true);
              console.warn("from undo scoreBoard => ", matchId);
            })
          // }
        }
      }
      matchData(false);
      return () => {
        socket.disconnect();
      }
    }, []);
    const handlePresentBatsMenData = (prev: any, data: any, fallOfWickets: any):any[] => {
      if(!data || !data.length) {
        return [...prev]
      }
      let isOverAlreadyThere = false;
      prev?.forEach((e:any) => {
          if(data.some((v: any)=> v.id == e.id)){
            isOverAlreadyThere = true;
          }
      });
      if(!isOverAlreadyThere && data.length) {
        // console.warn('no existing over and data is there')
        // console.warn('prev => ', prev);
        // console.warn('data => ', data);
        return [...prev, ...data];
      }
      if(!isOverAlreadyThere && !prev?.length && !data.length) {
        // console.warn('no existing over, prev is empty and data is not there')
        // console.warn('prev => ', prev);
        // console.warn('data => ', data);
        return [...prev]
      }
      if(!isOverAlreadyThere && !prev?.length && data.length) {
        // console.warn('no existing over, prev is empty and data is there')
        // console.warn('prev => ', prev);
        // console.warn('data => ', data);
        return [...data]
      }
      let newPrev = prev.map((e:any, prevIndex: any) => {
        let isAlreadyThere = data?.find((v:any, i: any) => {
          if(e.id == v.id){
            return true;
          }
        });
        let isOut = fallOfWickets.find((v: any) => {
          if(e.id == v.id){
            return true;
          }
        });
        if(isOut)  {
          return {...e, dismissalType: isOut.dismissalType, bowlerName: isOut.bowlerName, fielderName: isOut.fielderName, is_striker: false,
                runs: isOut.runs, balls: isOut.balls, strikeRate: isOut.strikeRate, fours: isOut.fours, sixes: isOut.sixes};
        }
        if(isAlreadyThere) {
          return {...e,runs: isAlreadyThere.runs, balls: isAlreadyThere.balls, strikeRate: isAlreadyThere.strikeRate, fours: isAlreadyThere.fours, sixes: isAlreadyThere.sixes, is_striker: isAlreadyThere.is_striker};
        }
        return {...e};
        // return isAlreadyThere ? 
        // {...e,runs: isAlreadyThere.runs, balls: isAlreadyThere.balls, strikeRate: isAlreadyThere.strikeRate, fours: isAlreadyThere.fours, sixes: isAlreadyThere.sixes, is_striker: isAlreadyThere.is_striker}
        // : isOut ? {...e, dismissalType: isOut.dismissalType, bowlerName: isOut.bowlerName, fielderName: isOut.fielderName, is_striker: false,
        // runs: isOut.runs, balls: isOut.balls, strikeRate: isOut.strikeRate, fours: isOut.fours, sixes: isOut.sixes
        // }:{...e};
      });
      let notAlreadyThere:any = [];
      data.forEach((v: any, i: any) => {
        let find = newPrev.some((e: any, eIndex: any) => e.id == v.id);
        if(!find) {
          notAlreadyThere.push(v);
        }
      });

      if(isOverAlreadyThere && newPrev && newPrev.length) {
        // console.warn('existing over, prev is not empty and data is there')
        // console.warn('prev => ', prev);
        // console.warn('data => ', data);
        // console.warn('newPrev => ', newPrev);
        // console.warn('notAlreadThere => ', notAlreadyThere);
        return [...newPrev, ...notAlreadyThere];
      }
      return [...prev]
    }
    const handlePresentBowlersData = (prev: any, data: any):any[] => {
      if(!data || !data.length) {
        return [...prev]
      }
      let isOverAlreadyThere = false;
      prev?.forEach((e:any) => {
         isOverAlreadyThere = data.some((v: any)=> v.id == e.id);
      });
      if(!isOverAlreadyThere && data.length) {
        // console.warn('no existing over and data is there')
        return [...prev, ...data];
      }
      if(!isOverAlreadyThere && !prev?.length && !data.length) {
        // console.warn('no existing over, prev is empty and data is not there')
        return [...prev]
      }
      if(!isOverAlreadyThere && !prev?.length && data.length) {
        // console.warn('no existing over, prev is empty and data is there')
        return [...data]
      }
      let newPrev = prev.map((e:any) => {
        let isAlreadyThere = data?.find((v:any) => {
          return v.id == e.id
        });
          return isAlreadyThere ? {...e, runs: isAlreadyThere.runs, maidens: isAlreadyThere.maidens, economy: isAlreadyThere.economy, overs: isAlreadyThere.overs, wickets: isAlreadyThere.wickets} : {...e};
      });
      if(isOverAlreadyThere && newPrev && newPrev.length) {
        // console.warn('existing over, prev is not empty and data is there')
        return [...newPrev];
      }
      return [...prev]
    }
    const teamDetailsModel = (data) => `
    <div class="team-detail-container">
      <div class="team-detail-header">
        <span class="team-name">${data.name}</span>
      </div>
      <div class="team-details">
        <div class="table-container">
          <h3 class="section-title">Batting</h3>
          <table class="table">
            <tr>
              <th>Batsman</th>
              <th>R</th>
              <th>B</th>
              <th>4s</th>
              <th>6s</th>
              <th>SR</th>
            </tr>
            ${data.batting.map((e:any) => `
              <tr>
                <td class="player-name">
                  ${e.name} ${e.is_striker ? '*' : ''}
                  <br>
                  <span class="dismissal">${getDismissalDetails(matchStatus, e)}</span>
                </td>
                <td>${e.runs}</td>
                <td>${e.balls}</td>
                <td>${e.fours}</td>
                <td>${e.sixes}</td>
                <td>${Number(e.strikeRate).toFixed(1)}</td>
              </tr>
            `).join('')}
          </table>
        </div>

        <div class="table-container">
          <h3 class="section-title">Bowling</h3>
          <table class="table">
            <tr>
              <th>Bowler</th>
              <th>O</th>
              <th>M</th>
              <th>R</th>
              <th>W</th>
              <th>ECO</th>
            </tr>
            ${data.bowling.map((e) => `
              <tr>
                <td class="player-name">${e.name}</td>
                <td>${Number(e.overs).toFixed(1)}</td>
                <td>${e.maidens}</td>
                <td>${e.runs}</td>
                <td>${e.wickets}</td>
                <td>${Number(e.economy).toFixed(1)}</td>
              </tr>
            `).join('')}
          </table>
        </div>

        <div class="extras-card">
          <h3 class="section-title">Extras</h3>
          <div class="extras-content">
            <span class="extra-item">b ${data.extras?.byes ?? 0}</span>
            <span class="extra-item">lb ${data.extras?.legByes ?? 0}</span>
            <span class="extra-item">w ${data.extras?.wides ?? 0}</span>
            <span class="extra-item">nb ${data.extras?.noBalls ?? 0}</span>
            <span class="extra-item">p ${data.extras?.penaltyRuns ?? 0}</span>
          </div>
        </div>

        ${data.fallOfWickets.length ? `
          <div class="table-container">
            <h3 class="section-title">Fall of Wickets</h3>
            <table class="table">
              <tr>
                <th>Player</th>
                <th>Score</th>
                <th>Over</th>
              </tr>
              ${data.fallOfWickets.map((e, i) => `
                <tr>
                  <td class="player-name">${e.player}</td>
                  <td>${e.score}/${i + 1}</td>
                  <td>${e.over}</td>
                </tr>
              `).join('')}
            </table>
          </div>
        ` : ''}

        <div class="total-score-card">
          <div class="total-score-item">
            <span class="score-label">Total</span>
            <span class="score-value">${data.totalScores}</span>
          </div>
          <div class="total-score-item">
            <span class="score-label">Overs</span>
            <span class="score-value">${data.currOver}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const html = async () => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${matchStatus.teamAName} vs ${matchStatus.teamBName}</title>
      <link href="https://fonts.googleapis.com/css2?family=Saira:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        @font-face {
          font-family: 'SairaRegular';
          src: url('${require('../../assets/fonts/Saira-Regular.ttf')}');
        }
        @font-face {
          font-family: 'SairaSemiBold';
          src: url('${require('../../assets/fonts/Saira-SemiBold.ttf')}');
        }
        @font-face {
          font-family: 'SairaBold';
          src: url('${require('../../assets/fonts/Saira-Bold.ttf')}');
        }

        body {
          font-family: 'Saira', sans-serif;
          margin: 0;
          padding: 20px;
          background-color: #f5f5f5;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          background-color: white;
          border-radius: 10px;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .app-logo {
          height: 60px;
          width: auto;
        }

        .match-title {
          font-family: 'SairaBold', sans-serif;
          color: rgba(58, 21, 120, 1);
          font-size: 24px;
          text-align: right;
        }

        .team-detail-container {
          background-color: white;
          border-radius: 10px;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          overflow: hidden;
        }

        .team-detail-header {
          background-color: rgba(58, 21, 120, 1);
          color: white;
          padding: 15px 20px;
          font-family: 'SairaSemiBold', sans-serif;
          font-size: 20px;
        }

        .team-details {
          padding: 20px;
        }

        .section-title {
          color: rgba(58, 21, 120, 1);
          font-family: 'SairaSemiBold', sans-serif;
          margin: 15px 0;
          font-size: 18px;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0;
          background-color: white;
        }

        .table th {
          background-color: rgba(58, 21, 120, 1);
          color: white;
          padding: 12px;
          font-family: 'SairaSemiBold', sans-serif;
          text-align: center;
        }

        .table td {
          padding: 10px;
          border: 1px solid #eee;
          text-align: center;
        }

        .player-name {
          font-family: 'SairaSemiBold', sans-serif;
          color: #23004b;
          text-align: left;
          width:'100%'
        }

        .dismissal {
          font-size: 0.9em;
          color: #666;
        }

        .extras-card {
          background-color: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
          margin: 15px 0;
        }

        .extras-content {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          padding: 10px;
        }

        .extra-item {
          background-color: white;
          padding: 8px 15px;
          border-radius: 5px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .total-score-card {
          display: flex;
          justify-content: space-between;
          background-color: rgba(58, 21, 120, 1);
          color: white;
          padding: 15px 20px;
          border-radius: 8px;
          margin-top: 20px;
        }

        .total-score-item {
          text-align: center;
        }

        .score-label {
          display: block;
          font-family: 'SairaSemiBold', sans-serif;
          font-size: 14px;
          opacity: 0.9;
        }

        .score-value {
          display: block;
          font-family: 'SairaBold', sans-serif;
          font-size: 24px;
          margin-top: 5px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <svg width="200" height="60" viewBox="0 0 200 60" class="header-logo">
            <defs>
              <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style="stop-color:#3A1578;stop-opacity:1" />
                <stop offset="100%" style="stop-color:#4B1B96;stop-opacity:1" />
              </linearGradient>
            </defs>
            <rect width="200" height="60" fill="url(#logoGradient)"/>
            <text x="50%" y="50%" fill="white" font-family="Saira, sans-serif" 
              font-size="24" text-anchor="middle" dominant-baseline="middle">
              PitchBurners
            </text>
          </svg>
        <div class="match-title">${matchStatus.teamAName} vs ${matchStatus.teamBName}</div>
      </div>
      ${firstInning.batting.length ? teamDetailsModel(firstInning) : ''}
      ${secondInning.batting.length ? teamDetailsModel(secondInning) : ''}
    </body>
    </html>
  `;}
      const generatePdf = async () => {
        console.warn('Generating PDF...');
        try {
          setGenereatingPdf(true);
          const htmlContent = await html();
          const print = await Print.printToFileAsync({ html: htmlContent });
          const newFilePath = `${FileSystem.documentDirectory}${matchStatus.teamAName}_vs_${matchStatus.teamBName}.pdf`;
          await FileSystem.moveAsync({
            from: print.uri,
            to: newFilePath,
          });
      
          setPdfUri(newFilePath);
          await Sharing.shareAsync(newFilePath);
          setGenereatingPdf(false)
          console.warn('PDF generated successfully:', newFilePath);
        } catch (err) {
          console.error('Error while generating PDF:', err);
          setGenereatingPdf(false)
        }
      };
      const renderPdf = () => (
        <TouchableOpacity style={styles.shareButton} onPress={generatePdf}>
           {generatingPdf === false ? 
            <>
              <Ionicons name="share-social-outline" size={12} color="#23004b" />
              <Text style={styles.shareText}>Share Scorecard</Text> 
            </>:
          <ActivityIndicator size={12} color="#23004b" /> }
        </TouchableOpacity>
    );
    
    return (
      <ScrollView style={styles.container}>
        <View style={{width:'100%',flexDirection:'row',alignItems:'center',justifyContent:'flex-end'}}>
          { matchStatus?.matchStatus?.toLowerCase() === 'completed' && renderPdf()}
        </View>
      {/* <Text style={styles.resultText}>Dsignz Media beat Accenture by 6 runs</Text> */}
      


      {/* NOTE: second superover innings */}
      {secondSuperOverSecondInning.batting.length > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={5} matchStatus={matchStatus} team={secondSuperOverSecondInning.name} battingData={secondSuperOverSecondInning.batting} bowlingData={secondSuperOverSecondInning.bowling} fallOfWickets={secondSuperOverSecondInning.fallOfWickets} extras={secondSuperOverSecondInning.extras} totalScore={secondSuperOverSecondInning.totalScores} totalOvers={secondSuperOverSecondInning.totalOvers} teamName={secondSuperOverSecondInning.name} currOver={secondSuperOverSecondInning.currOver} isSuperOver={true} superOverNumber={2} yetToBat={secondSuperOverSecondInning.yetToBat}/> }
      {secondSuperOverFirstInning.batting.length > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={4} matchStatus={matchStatus} team={secondSuperOverFirstInning.name} battingData={secondSuperOverFirstInning.batting} bowlingData={secondSuperOverFirstInning.bowling} fallOfWickets={secondSuperOverFirstInning.fallOfWickets} extras={secondSuperOverFirstInning.extras} totalScore={secondSuperOverFirstInning.totalScores} totalOvers={secondSuperOverFirstInning.totalOvers} teamName={secondSuperOverFirstInning.name} currOver={secondSuperOverFirstInning.currOver} isSuperOver={true} superOverNumber={2} yetToBat={secondSuperOverFirstInning.yetToBat}/> }

      {/* NOTE: superover innings */}
      {superOverSecondInning.batting.length > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={3} matchStatus={matchStatus} team={superOverSecondInning.name} battingData={superOverSecondInning.batting} bowlingData={superOverSecondInning.bowling} fallOfWickets={superOverSecondInning.fallOfWickets} extras={superOverSecondInning.extras} totalScore={superOverSecondInning.totalScores} totalOvers={superOverSecondInning.totalOvers} teamName={superOverSecondInning.name} currOver={superOverSecondInning.currOver} isSuperOver={true} superOverNumber={1} yetToBat={superOverSecondInning.yetToBat}/> }
      {superOverFirstInning.batting.length > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={2} matchStatus={matchStatus} team={superOverFirstInning.name} battingData={superOverFirstInning.batting} bowlingData={superOverFirstInning.bowling} fallOfWickets={superOverFirstInning.fallOfWickets} extras={superOverFirstInning.extras} totalScore={superOverFirstInning.totalScores} totalOvers={superOverFirstInning.totalOvers} teamName={superOverFirstInning.name} currOver={superOverFirstInning.currOver} isSuperOver={true} superOverNumber={1} yetToBat={superOverFirstInning.yetToBat}/> }
      
      {/* NOTE: normal innings */}
      {secondInning.batting.length > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={1} matchStatus={matchStatus} team={secondInning.name} battingData={secondInning.batting} bowlingData={secondInning.bowling} fallOfWickets={secondInning.fallOfWickets} extras={secondInning.extras} totalScore={secondInning.totalScores} totalOvers={secondInning.totalOvers} teamName={secondInning.name} currOver={secondInning.currOver} isSuperOver={false} superOverNumber={0} yetToBat={secondInning.yetToBat}/> }
      {firstInning.batting.length  > 0 && 
      <TeamDetailCard isActive={isActiveInning} currentInning={0} matchStatus={matchStatus} team={firstInning.name} battingData={firstInning.batting} bowlingData={firstInning.bowling} fallOfWickets={firstInning.fallOfWickets} extras={firstInning.extras} totalScore={firstInning.totalScores} totalOvers={firstInning.totalOvers} teamName={firstInning.name} currOver={firstInning.currOver}   isSuperOver={false} superOverNumber={0} yetToBat={firstInning.yetToBat}/> }
    </ScrollView>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f5f5f5',
      padding: 16,
      paddingBottom:20
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      backgroundColor: '#fff',
      borderRadius: 8,
      padding: 16,
      elevation: 2,
    },
    teamScore: {
      alignItems: 'center',
    },
    teamName: {
      fontSize: 16,
      fontFamily:'SairaBold',
      color: '#333',
    },
    score: {
      fontSize: 24,
      fontFamily:'SairaBold',
      color: '#4a148c',
    },
    overs: {
      fontSize: 14,
      color: '#666',
      fontFamily:'SairaSemiBold'
    },
    vs: {
      backgroundColor: '#4a148c',
      borderRadius: 20,
      width: 36,
      height: 36,
      justifyContent: 'center',
      alignItems: 'center',
    },
    vsText: {
      color: '#fff',
      fontFamily:'SairaBold',
      fontSize:12,
    },
    result: {
      fontSize: 16,
      fontFamily:'SairaBold',
      color: '#4a148c',
      textAlign: 'center',
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily:'SairaBold',
      color: '#333',
      marginVertical:4,
    },
    sectionbattingTitle:{
      fontSize: 16,
      fontFamily:'SairaBold',
      color: '#333',
      marginVertical:4,
      paddingLeft:8
    },
    sectionbowlingTitle:{
      fontSize: 16,
      fontFamily:'SairaBold',
      color: '#333',
      marginVertical:4,
      paddingLeft:8
    },
    table: {
      backgroundColor: '#fff',
      overflow: 'hidden',
      marginBottom: 12,
    },
    bowlingTable:{
      backgroundColor: '#fff',
      overflow: 'hidden',
      marginBottom: 12,
      borderRadius:8
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: '#f1f1f1',
      padding: 8,
    },
    tableBowlerHeader:{
      flexDirection: 'row',
      backgroundColor: '#4a148c',
      padding: 8,
    },
    headerCell: {
      color: '#296073',
      fontFamily:'SairaBold',
      flex: 1,
      textAlign: 'center',
      fontSize:14
    },
    headerBowlerCell:{
      color: '#fff',
      fontFamily:'SairaBold',
      flex: 1,
      textAlign: 'center',
      fontSize:14
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
      padding: 8,
    },
    cell: {
      flex: 1,
      textAlign: 'center',
      fontFamily:'SairaRegular',
      fontSize:12
    },
    runCell:{
      flex: 1,
      textAlign: 'center',
      fontFamily:'SairaSemiBold',
      fontSize:12
    },
    playerNameCell: {
      flex: 3,
      textAlign: 'left',
      fontFamily:'SairaSemiBold',
    },
    extrasContainer: {
      backgroundColor: '#fff',
      borderRadius: 8,
      padding: 8,
      marginBottom: 10,
      flexDirection:'row',
      justifyContent:'space-between'
    },
    extrasTextTitle: {
      color: '#666',
      fontFamily:'SairaSemiBold',
      fontSize:12
    },
    extrasText: {
      color: '#666',
      fontFamily:'SairaRegular',
      fontSize:12
    },
    totalScoreContainer: {
      backgroundColor: '#4a148c',
      borderRadius: 8,
      padding: 8,
      marginBottom: 16,
      flexDirection:'row',
      alignItems:'center',
      justifyContent:'space-between'
    },
    totalScoreText: {
      color: '#fff',
      fontSize: 14,
      fontFamily:'SairaBold',
    },
    totalOversText: {
      color: '#fff',
      fontSize: 14,
    },
    fowContainer: {
      backgroundColor: '#fff',
      overflow: 'hidden',
      marginBottom: 12,
      borderRadius:8
    },
    fowText: {
      color: '#666',
      marginBottom: 4,
      fontSize:14,
      fontFamily:'SairaSemiBold'
    },
    teamOneDetailCard:{
      backgroundColor:'#4a148c',
      padding:8,
      flexDirection:'row',
      alignItems:'center',
      justifyContent:'space-between',
      borderTopLeftRadius:8,
      borderTopRightRadius:8
    },
    teamDetailContainer: {
      marginVertical: 8,
      borderRadius: 8,
       overflow: 'hidden'
    },
    teamDetailHeader: {
      backgroundColor: '#4a148c',
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderTopLeftRadius:8,
      borderTopRightRadius:8
    },
    teamDetailName: {
      color: '#fff',
      fontSize: 16,
      fontFamily:'SairaBold',
    },
    expandableContent: {
      overflow: 'hidden',
      backgroundColor: '#f5f5f5',
    },
    teamDetails: {
      backgroundColor: '#f5f5f5',
      padding: 0,
    },
    resultText:{
      color:'#4a148c',
      fontSize:14,
      fontFamily:'SairaBold',
      textAlign:'center'
    },
    batsmanName: {
      fontFamily:'SairaSemiBold',
      fontSize: 12,
      color:'#296073'
    },
    dismissalInfo: {
      fontSize: 11,
      color: '#666666',
      marginTop: 2,
      fontFamily:'SairaRegular'
    },
    strikerRow: {
      backgroundColor: '#f5f5f5',
    },
    strikerText: {
      fontFamily:'SairaBold',
      color: '#333',
    },
    superOverLabel: {
      color: '#fff',
      marginLeft: 8,
      fontSize: 14,
      fontFamily:'SairaRegular'
    },
    teamHeaderContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    shareButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff',
      padding: 12,
      width:'100%',
      justifyContent:'center'
    },
    shareText: {
      marginLeft: 8,
      fontFamily: 'SairaSemiBold',
      color: '#23004b',
      fontSize: 12,
      textAlign:'center'
    },
    yetToBatContainer: {
      backgroundColor: '#fff',
      borderRadius: 8,
      padding: 8,
      marginBottom: 10,
    },
    yetToBatHeader: {
      marginBottom: 5,
    },
    yetToBatTitle: {
      color: '#296073',
      fontFamily:'SairaSemiBold',
      fontSize:14
    },
    yetToBatContent: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    yetToBatPlayer: {
      fontSize: 12,
      color: '#666',
    },
  });

  export default MatchScoreBoard;