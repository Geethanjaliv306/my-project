import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Easing, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getInningStatus, getPresentMatchData, getUptoMatchData, initiateSocket, SOCKET_URL } from '@/app/services/service';
import io from "socket.io-client";
import AnimatedScore from './animatedScore';

const LiveMatch = ({}:any) => {
  const [contentHeights, setContentHeights] = useState({});
  const [matchData, setMatchData] = useState({
    teams: {
      team1: { name: 'Dsignz Media', score: '112/7', overs: '10 ov' },
      team2: { name: 'Accenture', score: '-', overs: '-' },
    },
    batsmen: [
      { name: 'Santhosh', runs: '42', balls: '38', fours: '3', sixes: '1', strikeRate: '110.53' },
      { name: 'MariMuthu Maruthasalam', runs: '18', balls: '14', fours: '2', sixes: '0', strikeRate: '128.57' },
    ],
    bowler: { name: 'Saparee', overs: '3.2', maidens: '0', runs: '28', wickets: '1', economy: '8.40' },
    commentary: [
      { over: '15.2', text: 'FOUR! Brilliant cover drive by Santhosh.', runs: 4, total: '126/4' },
      { over: '15.1', text: 'Single taken, good running between the wickets.', runs: 1, total: '122/4' },
      { over: '14.6', text: 'End of the over. 7 runs from it.', runs: 0, total: '121/4' },
      { over: '14.5', text: 'WICKET! Santhosh caught at long-on. Big wicket for ACCENTURE.', runs: 0, total: '121/4' },
      { over: '14.4', text: 'Dot ball, good length delivery.', runs: 0, total: '121/3' },
      { over: '14.3', text: 'SIX! Massive hit over long-off by MariMuthu Maruthasalam.', runs: 6, total: '121/3' },
    ],
    overSummary: [
      { over: 15, runs: 5, wickets: 0, balls: ['1', '4', '0', '0', '0', '0'] },
      { over: 14, runs: 7, wickets: 1, balls: ['6', '0', 'W', '0', '1', '0'] },
    ],
  });

  const [expandedOverCard, setExpandedOverCard] = useState({over: null, teamId: null});
  const animationsRef = useRef({});
  const [batsMen, setBatsMen] = useState([
      { id: null, name: 'Striker', runs: '0', balls: '0', fours: '0', sixes: '0', strikeRate: '0.00', is_striker: 0 },
      { id: null, name: 'Non Striker', runs: '0', balls: '0', fours: '0', sixes: '0', strikeRate: '0.00', is_striker: 0 },
  ]);
  const contentRefs = useRef({});
  const ANIMATION_DURATION = 200;
  const EASING = Easing.ease;


  const [bowler, setBowler] = useState({name: 'Bowler', overs: '0.0', maidens: '0', runs: '0', wickets: '0', economy: '0.0'});
  const [team1OverSummary, setTeam1OverSummary] = useState({
    id: null,
    overSummary: [],
    commentary: [],
    superOverSummary: [],
    superOverCommentary: [],
    secondSuperOverSummary: [],
    secondSuperOverCommentary: [],
    isFirstInningBatter: null,
    isSecondInningBatter: null,
    isSuperOverFirstInningBatter: null,
    isSuperOverSecondInningBatter: null,
    isSecondSuperOverFirstInningBatter:null,
    isSecondSuperOverSecondInningBatter:null,
    name: '',
  });
  const [team2OverSummary, setTeam2OverSummary] = useState({
    id: null,
    overSummary: [],
    commentary: [],
    superOverSummary: [],
    superOverCommentary: [],
    secondSuperOverSummary: [],
    secondSuperOverCommentary: [],
    isFirstInningBatter: null,
    isSecondInningBatter: null,
    isSuperOverFirstInningBatter: null,
    isSuperOverSecondInningBatter: null,
    isSecondSuperOverFirstInningBatter:null,
    isSecondSuperOverSecondInningBatter:null,
    name: '',
  });
  const [currentMatchData, setCurrentMatchData] = useState({scheduleMatchId: null, matchId: null, battingTeam: null, bowlingTeam: null, inningsCompleted: 0});
  const [showScoreAnimation, setShowScoreAnimation] = useState(false);
  const [displayAnimatedRun, setDisplayAnimatedRun] = useState(null);
  const [currentActiveOver, setCurrentActiveOver] = useState({over: null, teamId: null});
  useEffect( () => {
    let data: any = async () => {
      return await AsyncStorage.getItem('currentMatchData')
    };
    // const socket  = io(SOCKET_URL, {
    //   withCredentials: true, // Include credentials if necessary
    //   transports: ['websocket'],
    // });
    const socket = initiateSocket();


    socket.on('connect', () => {
      console.warn('Live match socket connected...');
    });


    const index = async () => {
      let matchData = await data();

      matchData = JSON.parse(matchData);
      if(matchData.matchId) {
        const matchId = matchData.matchId;
        socket.on(`updated-players-${matchId}`, (data) => {
          const {batsMen, bowler} = data;

          if(batsMen) setBatsMen(batsMen);
          else console.warn('batsMen were null or something => ', batsMen);
          
          if(bowler) setBowler(bowler);
          else console.warn('bowler were null or something => ', bowler);
          
        });
        //initially collecting all available match data
        getUptoMatchData(matchData.matchId).then((data:any) => {
          let {batsMen, bowler, summary, undoData} = data;
          let {team1Summary , team2Summary, battingTeamId, bowlingTeamId, battingTeamName, bowlingTeamName} = summary;
          setCurrentMatchData((prev) => ({...prev, battingTeam: undoData.batting_team_id, bowlingTeam: undoData.bowling_team_id, inningsCompleted: undoData.innings_completed}));
          setBatsMen(batsMen);
          setBowler(bowler);
          setTeam1OverSummary((prev) => ( {
            ...prev,
            id: battingTeamId,
            name: battingTeamName,
            overSummary: team1Summary.overSummary,
            commentary: team1Summary.commentary,
            superOverSummary: team1Summary.superOverSummary,
            superOverCommentary: team1Summary.superOverCommentary,
            secondSuperOverSummary: team1Summary.secondSuperOverSummary,
            secondSuperOverCommentary: team1Summary.secondSuperOverCommentary,
            isFirstInningBatter: team1Summary.isFirstInningBatter,
            isSecondInningBatter: team1Summary.isSecondInningBatter,
            isSuperOverFirstInningBatter: team1Summary.isSuperOverFirstInningBatter,
            isSuperOverSecondInningBatter: team1Summary.isSuperOverSecondInningBatter,
            isSecondSuperOverFirstInningBatter: team1Summary.isSecondSuperOverFirstInningBatter,
            isSecondSuperOverSecondInningBatter: team1Summary.isSecondSuperOverSecondInningBatter
          }));
          setTeam2OverSummary((prev) => ( {
            ...prev,
            id: bowlingTeamId,
            name: bowlingTeamName,
            overSummary: team2Summary.overSummary,
            commentary: team2Summary.commentary,
            superOverSummary: team2Summary.superOverSummary,
            superOverCommentary: team2Summary.superOverCommentary,
            secondSuperOverSummary: team2Summary.secondSuperOverSummary,
            secondSuperOverCommentary: team2Summary.secondSuperOverCommentary,
            isFirstInningBatter: team2Summary.isFirstInningBatter,
            isSecondInningBatter: team2Summary.isSecondInningBatter,
            isSuperOverFirstInningBatter: team2Summary.isSuperOverFirstInningBatter,
            isSuperOverSecondInningBatter: team2Summary.isSuperOverSecondInningBatter,
            isSecondSuperOverFirstInningBatter: team2Summary.isSecondSuperOverFirstInningBatter,
            isSecondSuperOverSecondInningBatter: team2Summary.isSecondSuperOverSecondInningBatter
          }));

        });
        socket.on(`set-updated-match-data-${matchId}`, async (matchId) => {
          const presentMatchData = await getPresentMatchData(matchId);
          let {batsMen, bowler, summary, undoData} = presentMatchData;
          let {overSummary, commentary, innings, battingTeamId, battingTeamName}  = summary;
          let wantedOver = overSummary.over;
          let {balls} = overSummary;
          if(balls.length) {
            setDisplayAnimatedRun(balls[balls.length - 1]);
            setShowScoreAnimation(true)
          }

          // const {battingTeam, completedInning} = await getInningStatus({matchId, inning: innings});
          // setInningsCompleted(battingTeam, completedInning);

          setCurrentMatchData((prev) => ({...prev, battingTeam: undoData.batting_team_id, bowlingTeam: undoData.bowling_team_id, inningsCompleted: undoData.innings_completed}));
          setBatsMen((prev:any) => {
            return [...batsMen]
          });
          setBowler(bowler);
          if(innings == 0) {
              setTeam1OverSummary((prev: any) => { 
                  let overSummaryData = handlePresentSummaryData(prev.overSummary, overSummary, wantedOver);
                  let commentaryData = handlePresentCommentaryData(prev.commentary, commentary);
                  return {
                    ...prev,
                    id: battingTeamId,
                    name: battingTeamName,
                    overSummary: overSummaryData,
                    commentary: commentaryData,
                  }
              });
          }
          if(innings == 1) {
              setTeam2OverSummary((prev: any) => {
                    let overSummaryData = handlePresentSummaryData(prev.overSummary, overSummary, wantedOver);
                    let commentaryData = handlePresentCommentaryData(prev.commentary, commentary);
                    return {
                      ...prev,
                      id: battingTeamId,
                      name: battingTeamName,
                      overSummary: overSummaryData,
                      commentary: commentaryData,
                    }
              });
          }
          if(innings == 2) {
              setTeam2OverSummary((prev: any) => {
                let overSummaryData = handlePresentSummaryData(prev.superOverSummary, overSummary, wantedOver);
                let commentaryData = handlePresentCommentaryData(prev.superOverCommentary, commentary);
                return {
                  ...prev,
                  superOverSummary: overSummaryData,
                  superOverCommentary: commentaryData,
                }
              });
          }
          if(innings == 3) {
              setTeam1OverSummary((prev:any) => {
                let overSummaryData = handlePresentSummaryData(prev.superOverSummary, overSummary, wantedOver);
                let commentaryData = handlePresentCommentaryData(prev.superOverCommentary, commentary);
                return {
                  ...prev,
                  superOverSummary: overSummaryData,
                  superOverCommentary: commentaryData,
                }
              });
          }
          if(innings == 4) {
              setTeam1OverSummary((prev: any) => {
                let overSummaryData = handlePresentSummaryData(prev.secondSuperOverSummary, overSummary, wantedOver);
                let commentaryData = handlePresentCommentaryData(prev.secondSuperOverCommentary, commentary);
                return {
                  ...prev,
                  secondSuperOverSummary: overSummaryData,
                  secondSuperOverCommentary: commentaryData,
                }
              });
          }
          if(innings == 5) {
              setTeam2OverSummary((prev: any) => {
                let overSummaryData = handlePresentSummaryData(prev.secondSuperOverSummary, overSummary, wantedOver);
                let commentaryData = handlePresentCommentaryData(prev.secondSuperOverCommentary, commentary);
                return {
                  ...prev,
                  secondSuperOverSummary: overSummaryData,
                  secondSuperOverCommentary: commentaryData,
                }
              });
          }
        });
        socket.on(`set-innings-completed-${matchId}`, async(data) => {
          const {battingTeam, completedInning, status} = await getInningStatus(data);
          setInningsCompleted(status, battingTeam, completedInning);
        });
        socket.on(`undo-live-match-${matchId}`, async(matchId: any) => {
          const presentMatchData = await getPresentMatchData(matchId);
          // const innings = currentMatchData.inningsCompleted;
          let {batsMen, bowler, undoData, summary} = presentMatchData;
          // let {overSummary, commentary, innings} = summary;
          let {overSummary, commentary} = summary;
          let wantedOver = overSummary.over;
          let innings = undoData.innings_completed;
          setCurrentMatchData((prev) => ({...prev, matchId , battingTeam: undoData.batting_team_id, bowlingTeam: undoData.bowling_team_id, inningsCompleted: undoData.innings_completed}));
          setBatsMen(batsMen);
          setBowler(bowler);
          if(innings == 0) {
            setTeam1OverSummary((prev: any) => { 
                // let overSummaryData = handleUndoData([...prev.overSummary]);
                let overSummaryData = handleUndoSummaryData(prev.overSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData([...prev.commentary], commentary);
                return {
                  ...prev,
                  overSummary: overSummaryData,
                  commentary: commentaryData,
                  superOverSummary: [],
                  superOverCommentary: [],
                  secondSuperOverSummary: [],
                  secondSuperOverCommentary: [],
                  // isFirstInningBatter: null,
                  isSecondInningBatter: null,
                  isSuperOverFirstInningBatter: null,
                  isSuperOverSecondInningBatter: null,
                  isSecondSuperOverFirstInningBatter:null,
                  isSecondSuperOverSecondInningBatter:null,
                }
            });
            setTeam2OverSummary((prev) => ({
              ...prev,
              overSummary: [],
              commentary: [],
              superOverSummary: [],
              superOverCommentary: [],
              secondSuperOverSummary: [],
              secondSuperOverCommentary: [],
              isFirstInningBatter: null,
              isSecondInningBatter: null,
              isSuperOverFirstInningBatter: null,
              isSuperOverSecondInningBatter: null,
              isSecondSuperOverFirstInningBatter:null,
              isSecondSuperOverSecondInningBatter:null,
            }));
          }
          if(innings == 1) {
              setTeam2OverSummary((prev: any) => {
                let overSummaryData = handleUndoSummaryData(prev.overSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData(prev.commentary, commentary);
                return {
                  ...prev,
                  overSummary: overSummaryData,
                  commentary: commentaryData,
                  superOverSummary: [],
                  superOverCommentary: [],
                  secondSuperOverSummary: [],
                  secondSuperOverCommentary: [],
                  // isSecondInningBatter: null,
                  isSuperOverFirstInningBatter: null,
                  isSuperOverSecondInningBatter: null,
                  isSecondSuperOverFirstInningBatter:null,
                  isSecondSuperOverSecondInningBatter:null,
                }
              });
              setTeam1OverSummary((prev) => ({
                ...prev,
                superOverSummary: [],
                superOverCommentary: [],
                secondSuperOverSummary: [],
                secondSuperOverCommentary: [],
                isSecondInningBatter: null,
                isSuperOverFirstInningBatter: null,
                isSuperOverSecondInningBatter: null,
                isSecondSuperOverFirstInningBatter:null,
                isSecondSuperOverSecondInningBatter:null,
              }));
          }
          if(innings == 2) {
              setTeam2OverSummary((prev: any) => {
                let overSummaryData = handleUndoSummaryData(prev.superOverSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData(prev.superOverCommentary, commentary);
                return {
                  ...prev,
                  superOverSummary: overSummaryData,
                  superOverCommentary: commentaryData,
                  secondSuperOverSummary: [],
                  secondSuperOverCommentary: [],
                  // isSuperOverFirstInningBatter: null,
                  // isSuperOverSecondInningBatter: null,
                  isSecondSuperOverFirstInningBatter:null,
                  isSecondSuperOverSecondInningBatter:null,
                }
              });
              setTeam1OverSummary((prev) => ({
                ...prev,
                superOverSummary: [],
                superOverCommentary: [],
                secondSuperOverSummary: [],
                secondSuperOverCommentary: [],
                // isSuperOverFirstInningBatter: null,
                // isSuperOverSecondInningBatter: null,
                isSecondSuperOverFirstInningBatter:null,
                isSecondSuperOverSecondInningBatter:null,
              }));
          }
          if(innings == 3) {
              setTeam1OverSummary((prev:any) => {
                let overSummaryData = handleUndoSummaryData(prev.superOverSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData(prev.superOverCommentary, commentary);
                return {
                  ...prev,
                  superOverSummary: overSummaryData,
                  superOverCommentary: commentaryData,
                  secondSuperOverSummary: [],
                  secondSuperOverCommentary: [],
                  // isSuperOverFirstInningBatter: null,
                  // isSuperOverSecondInningBatter: null,
                  isSecondSuperOverFirstInningBatter:null,
                  isSecondSuperOverSecondInningBatter:null,
                }
              });
              setTeam2OverSummary((prev) => ({
                ...prev,
                secondSuperOverSummary: [],
                secondSuperOverCommentary: [],
                // isSuperOverSecondInningBatter: null,
                isSecondSuperOverFirstInningBatter:null,
                isSecondSuperOverSecondInningBatter:null,
              }));
          }
          if(innings == 4) {
              setTeam1OverSummary((prev: any) => {
                let overSummaryData = handleUndoSummaryData(prev.secondSuperOverSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData(prev.secondSuperOverCommentary, commentary);
                return {
                  ...prev,
                  secondSuperOverSummary: overSummaryData,
                  secondSuperOverCommentary: commentaryData,
                  // isSecondSuperOverFirstInningBatter:null,
                  // isSecondSuperOverSecondInningBatter:null,
                }
              });
              setTeam2OverSummary((prev) => ({
                ...prev,
                secondSuperOverSummary: [],
                secondSuperOverCommentary: [],
                // isSecondSuperOverFirstInningBatter:null,
                // isSecondSuperOverSecondInningBatter:null,
              }));
          }
          if(innings == 5) {
              setTeam2OverSummary((prev: any) => {
                let overSummaryData = handleUndoSummaryData(prev.secondSuperOverSummary, overSummary, wantedOver);
                let commentaryData = handleUndoData(prev.secondSuperOverCommentary, commentary);
                return {
                  ...prev,
                  secondSuperOverSummary: overSummaryData,
                  secondSuperOverCommentary: commentaryData,
                  // isSecondSuperOverFirstInningBatter:null,
                  // isSecondSuperOverSecondInningBatter:null,
                }
              });
          }
        });
      }else {
        console.warn('match data in local storage is null => ', matchData);
      }
    }
    index();
    return () =>  {
      // socket.off(`set-update-score`);
      // socket.off(`updated-players`);
      socket.disconnect();
    }
  }, []);

  const getCurrentActiveOver = (summary, teamId) => {
    if (!summary || !summary.length) return null;
    
    const sortedOvers = [...summary].sort((a, b) => b.over - a.over);
    if (sortedOvers.length > 0) {
      return {
        over: sortedOvers[0].over,
        teamId: teamId
      };
    }
    return null;
  };


  const handlePresentSummaryData = (prev: any, overSummaryData: any, wantedOver: any) => {
      let isOverAlreadyThere = prev?.find((e:any) => e.over == wantedOver);
      let overSummaryDatakeys = Object.keys(overSummaryData);

      if(!isOverAlreadyThere && overSummaryDatakeys.length) {
        // console.warn('no existing over and data is there')
        return [...prev, overSummaryData];
      }
      if(!isOverAlreadyThere && !prev?.length && !overSummaryDatakeys.length) {
        // console.warn('no existing over, prev is empty and data is not there')
        return [...prev]
      }
      if(!isOverAlreadyThere && !prev?.length && overSummaryDatakeys.length) {
        // console.warn('no existing over, prev is empty and data is there')
        return [overSummaryData]
      }
      let newPrev = prev.map((e:any) => {
          return e.over == wantedOver ? {...e, wickets: overSummaryData.wickets, runs: overSummaryData.runs, balls: [...overSummaryData?.balls]} : {...e};
      });
      if(isOverAlreadyThere && newPrev && newPrev.length) {
        // console.warn('existing over, prev is not empty and data is there')
        return [...newPrev];
      }
      // return [...prev];

      if (overSummaryDatakeys.length) {
        setCurrentActiveOver({
          over: wantedOver,
          teamId: currentMatchData.battingTeam
        });
      }
      
  }
  const handlePresentCommentaryData = (prev: any, commentaryData: any) => {
    // let isAlreadyThere = prev.find((e: any) => e.over == commentaryData.over);
    // return isAlreadyThere ? [...prev] : [...prev, commentaryData]
    return [...prev, commentaryData]
  }
  const handleUndoData = (prev: any, data:any) =>{
    let commentaryLastOver = data.over;
    let commentaryLastBallByBallId = data.ballByBallId;
    console.warn('commentary => ', data);
    console.warn('prev commentary => ', prev);
    // return prev.filter((e:any) => e.over <= commentaryLastOver);
    return prev.filter((e:any) => e.ballByBallId <= commentaryLastBallByBallId);
  }
  const handleUndoSummaryData = (prev: any, overSummaryData: any, wantedOver: any) => {
      let isOverAlreadyThere = prev?.find((e:any) => e.over == wantedOver);
      let overSummaryDatakeys = Object.keys(overSummaryData);
      let excessOvers = prev?.find((e: any) => e.over > wantedOver)
      const isInningThere = prev?.find((e: any) => e.inning === overSummaryData.inning);
      if(!isInningThere){
        return [];
      }
      if(excessOvers) {
        let filteredOvers = prev?.filter((e:any) => e.over <= wantedOver);
        return filteredOvers;
      }
      if(!isOverAlreadyThere && overSummaryDatakeys.length) {
        // console.warn('no existing over and data is there')
        return [...prev, overSummaryData];
      }
      if(!isOverAlreadyThere && !prev?.length && !overSummaryDatakeys.length) {
        // console.warn('no existing over, prev is empty and data is not there')
        return [...prev]
      }
      if(!isOverAlreadyThere && !prev?.length && overSummaryDatakeys.length) {
        // console.warn('no existing over, prev is empty and data is there')
        return [overSummaryData]
      }
      let newPrev = prev.map((e:any) => {
          return e.over == wantedOver ? {...e, wickets: overSummaryData.wickets, runs: overSummaryData.runs, balls: [...overSummaryData?.balls]} : {...e};
      });
      if(isOverAlreadyThere && newPrev && newPrev.length) {
        // console.warn('existing over, prev is not empty and data is there')
        return [...newPrev];
      }
      return [];
  }
  const setInningsCompleted = (status: string, battingTeam:any, completedInning:any) => {
      setTeam1OverSummary((prev: any) => {
        if(status === 'found' && battingTeam == prev.id) {
          return {
            ...prev,
              isFirstInningBatter: completedInning == 1 ? true : false,
              isSecondInningBatter: completedInning == 2 ? true : false,
              isSuperOverFirstInningBatter: completedInning == 3 ? true : false,
              isSuperOverSecondInningBatter: completedInning == 4 ? true: false,
              isSecondSuperOverFirstInningBatter:completedInning == 5 ? true : false,
              isSecondSuperOverSecondInningBatter: completedInning == 6 ? true : false
          }
        }
        if(status !== 'found') {
          return {
            ...prev,
              isFirstInningBatter: completedInning == 1 && prev.isFirstInningBatter ? false : prev.isFirstInningBatter,
              isSecondInningBatter: completedInning == 2 && prev.isSecondInningBatter ? false : prev.isSecondInningBatter,
              isSuperOverFirstInningBatter: completedInning == 3 && prev.isSuperOverFirstInningBatter ? false : prev.isSuperOverFirstInningBatter,
              isSuperOverSecondInningBatter: completedInning == 4 && prev.isSuperOverSecondInningBatter ? false: prev.isSuperOverSecondInningBatter,
              isSecondSuperOverFirstInningBatter:completedInning == 5 && prev.isSecondSuperOverFirstInningBatter ? false : prev.isSecondSuperOverFirstInningBatter,
              isSecondSuperOverSecondInningBatter: completedInning == 6 && prev.isSecondSuperOverSecondInningBatter ? false : prev.isSecondSuperOverSecondInningBatter
          }
        }
        return {...prev}
      });
      setTeam2OverSummary((prev: any) => {
        if(status === 'found' && battingTeam == prev.id) {
          return {
            ...prev,
              isFirstInningBatter: completedInning == 1 ? true : false,
              isSecondInningBatter: completedInning == 2 ? true : false,
              isSuperOverFirstInningBatter: completedInning == 3 ? true : false,
              isSuperOverSecondInningBatter: completedInning == 4 ? true: false,
              isSecondSuperOverFirstInningBatter:completedInning == 5 ? true : false,
              isSecondSuperOverSecondInningBatter:completedInning == 6 ? true : false
          }
        }
        if(status !== 'found') {
          return {
            ...prev,
              isFirstInningBatter: completedInning == 1 && prev.isFirstInningBatter ? false : prev.isFirstInningBatter,
              isSecondInningBatter: completedInning == 2 && prev.isSecondInningBatter ? false : prev.isSecondInningBatter,
              isSuperOverFirstInningBatter: completedInning == 3 && prev.isSuperOverFirstInningBatter ? false : prev.isSuperOverFirstInningBatter,
              isSuperOverSecondInningBatter: completedInning == 4 && prev.isSuperOverSecondInningBatter ? false: prev.isSuperOverSecondInningBatter,
              isSecondSuperOverFirstInningBatter:completedInning == 5 && prev.isSecondSuperOverFirstInningBatter ? false : prev.isSecondSuperOverFirstInningBatter,
              isSecondSuperOverSecondInningBatter: completedInning == 6 && prev.isSecondSuperOverSecondInningBatter ? false : prev.isSecondSuperOverSecondInningBatter
          }
        }
        return {...prev}
      });
  }

  const measureContent = (over, teamId) => {
    const overKey = `${over}-${teamId}`;
    if (contentRefs.current[overKey]?.current) {
      contentRefs.current[overKey].current.measure((x, y, width, height) => {
        setContentHeights(prev => ({
          ...prev,
          [overKey]: height
        }));
      });
    }
  };

  const animateCard = (animation, toValue) => {
    Animated.timing(animation, {
      toValue,
      duration: ANIMATION_DURATION,
      easing: EASING,
      useNativeDriver: false
    }).start();
  };

  const toggleOverExpansion = (overNumber, teamId) => {
    const overKey = `${overNumber}-${teamId}`;
    const isCurrentlyExpanded = 
      expandedOverCard.over === overNumber && 
      expandedOverCard.teamId === teamId;

    if (!animationsRef.current[overKey]) {
      animationsRef.current[overKey] = new Animated.Value(0);
    }

    if (expandedOverCard.over !== null && expandedOverCard.teamId !== null) {
      const currentKey = `${expandedOverCard.over}-${expandedOverCard.teamId}`;
      animateCard(animationsRef.current[currentKey], 0);
    }

    if (!isCurrentlyExpanded) {
      measureContent(overNumber, teamId);
      setExpandedOverCard({ over: overNumber, teamId });
      animateCard(animationsRef.current[overKey], 1);
    } else {
      setExpandedOverCard({ over: null, teamId: null });
    }
  };

  useEffect(() => {
    const initializeOvers = (overSummary) => {
      overSummary?.overSummary?.forEach(over => {
        const overKey = `${over.over}-${overSummary.id}`;
        if (!animationsRef.current[overKey]) {
          animationsRef.current[overKey] = new Animated.Value(0);
        }
        if (!contentRefs.current[overKey]) {
          contentRefs.current[overKey] = React.createRef();
        }
      });
    };

    initializeOvers(team1OverSummary);
    initializeOvers(team2OverSummary);
  }, [team1OverSummary?.overSummary, team2OverSummary?.overSummary]);

  useEffect(() => {
    if (showScoreAnimation) {
      const timer = setTimeout(() => {
        setShowScoreAnimation(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [showScoreAnimation]);

  useEffect(() => {
    if (currentActiveOver.over !== null && currentActiveOver.teamId !== null) {
      const overKey = `${currentActiveOver.over}-${currentActiveOver.teamId}`;
      
      if (!animationsRef.current[overKey]) {
        animationsRef.current[overKey] = new Animated.Value(0);
      }
      
      setExpandedOverCard(currentActiveOver);
      
      measureContent(currentActiveOver.over, currentActiveOver.teamId);
      animateCard(animationsRef.current[overKey], 1);
    }
  }, [currentActiveOver]);

  useEffect(() => {
    if (currentMatchData.battingTeam === team1OverSummary.id) {
      const activeOver = getCurrentActiveOver(team1OverSummary.overSummary, team1OverSummary.id);
      if (activeOver && activeOver.over !== expandedOverCard.over) {
        if (expandedOverCard.over !== null && expandedOverCard.teamId !== null) {
          const previousKey = `${expandedOverCard.over}-${expandedOverCard.teamId}`;
          if (animationsRef.current[previousKey]) {
            animateCard(animationsRef.current[previousKey], 0);
          }
        }        
        setCurrentActiveOver(activeOver);
      }
    } else if (currentMatchData.battingTeam === team2OverSummary.id) {
      const activeOver = getCurrentActiveOver(team2OverSummary.overSummary, team2OverSummary.id);
      if (activeOver && activeOver.over !== expandedOverCard.over) {
        if (expandedOverCard.over !== null && expandedOverCard.teamId !== null) {
          const previousKey = `${expandedOverCard.over}-${expandedOverCard.teamId}`;
          if (animationsRef.current[previousKey]) {
            animateCard(animationsRef.current[previousKey], 0);
          }
        }        
        setCurrentActiveOver(activeOver);
      }
    }
  }, [team1OverSummary.overSummary, team2OverSummary.overSummary, currentMatchData.battingTeam]);

  const getRunStyle = (run: string) => {
    if(run.includes('+')) run = run.slice(0, run.indexOf('+'));
    
    switch (run) {
      case '0': return { bgColor: '#FFFFFF', fontColor: '#000000' };
      case '1': return { bgColor: '#FFFFFF', fontColor: '#000000' };
      case '2': return { bgColor: '#FFFFFF', fontColor: '#000000' };
      case '3': return { bgColor: '#FFFFFF', fontColor: '#000000' };
      case '4': return { bgColor: '#FFC75F', fontColor: '#000000' };
      case '6': return { bgColor: '#845EC2', fontColor: '#FFFFFF' };
      case 'W': return { bgColor: '#FF0000', fontColor: '#FFFFFF' };
      case 'NB': return { bgColor: '#e0e1e1', fontColor: '#000000' };
      case 'WD': return { bgColor: '#FEFEDF', fontColor: '#000000' };
      case 'BYE': return { bgColor: '#FEFEDF', fontColor: '#000000' }
      case 'LB': return { bgColor: '#E0E0E0', fontColor: '#000000' };
      case '5':
      case '8': return { bgColor: '#FFFFFF', fontColor: '#000000' };
      default: return { bgColor: '#e0e1e1', fontColor: '#000000' };
    }
  };

  const displayRUn = (run: string) => {
    if (run === '0') {
      return '•';
    }
    return run;
  };

  const highlightRuns = (text:any) => {
    const words = text.split(' ');
    return words.map((word:any, index:any) => {
      const runMatch = word.match(/^(FOUR|SIX|WICKET)!?$/);
      if (runMatch) {
        const run = runMatch[1] === 'FOUR' ? '4' : runMatch[1] === 'SIX' ? '6' : 'W';
        const style = getRunStyle(run);
        return <Text key={index} style={{fontFamily:'SairaSemiBold', color: style.bgColor}}>{word}{' '}</Text>;
      }
      return <Text key={index}>{word}{' '}</Text>;
    });
  };

const penaltyData = [
  {
    id: '1',
    over: 1,
    team: { name: 'Mumbai Indians Cricket Team 34567898765rtybvcgfhjv', id: '1' },
    runs: 5,
    reason: 'Ball tampering violation detected by match officials during the over inspection Dangerous pitch conditions created by groundstaff negligence',
    timestamp: new Date().toISOString()
  }
];

  const summaryCard = (summaryData:any, summaryCardData:any, commentaryCardData:any) => (
  summaryCardData?.toReversed()?.map((over:any, index:any) => {
    const overKey = `${over.over}-${summaryData.id}`;
    const isExpanded = expandedOverCard.over === over.over && expandedOverCard.teamId === summaryData.id;
    const penalties = penaltyData.filter((p) => p.over === over.over);
    // if (penalties.length === 0) return null;
    return (
      <View key={`${overKey}-${index}`} style={styles.overSummaryContainer}>
        <TouchableOpacity onPress={() => toggleOverExpansion(over.over, summaryData.id)} activeOpacity={1} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
          <LinearGradient
            colors={['#4a148c', '#7b1fa2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.overSummaryHeader}
          >
            <Text style={styles.overNumber}>Over {over.over}</Text>
            <Text style={styles.overStats}>{`${over.runs} runs • ${over.wickets} wicket${over.wickets !== 1 ? 's' : ''}`}</Text>
            <Animated.View style={{
              transform: [{
                rotate: animationsRef.current[overKey]?.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '180deg']
                }) || '0deg'
              }]
            }}>
              <AntDesign 
                name="down"
                size={16} 
                color="white" 
              />
            </Animated.View>
          </LinearGradient>
        </TouchableOpacity>
        <Animated.View 
        style={[
          styles.expandableContent,
          {
            maxHeight: animationsRef.current[overKey]?.interpolate({
              inputRange: [0, 1],
              outputRange: [0, contentHeights[overKey] || 1000]
            }),
            opacity: animationsRef.current[overKey]
          }
        ]}
          >
          <View 
            ref={contentRefs.current[overKey]}
            onLayout={() => measureContent(over.over, summaryData.id)}
          >
          <ScrollView horizontal style={styles.ballByBallContainer}>
            {over.balls?.map((ball, ballIndex) => (
              <View key={ballIndex} style={[styles.ballContainer, { backgroundColor: getRunStyle(ball).bgColor }]}>
                <Text style={[styles.ballText, { color: getRunStyle(ball).fontColor }, ball === '0' && { fontSize: 16 }]}> {displayRUn(ball)}</Text>
              </View>
            ))}
          </ScrollView>

            {/* <LinearGradient
              colors={penalties[0]?.team.id !== team1OverSummary.id ? 
                ['#ffcdd2', '#ffffff'] : 
                ['#ffab91', '#ffffff']} 
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.penaltySection}>
              <Text style={styles.penaltySectionTitle}>Penalty Runs Added</Text>
              <View style={styles.penaltyContainer}>
                {penalties?.map((penalty: any) => (
                  <View key={penalty.id} style={styles.penaltyRow}>
                    <View style={styles.penaltyInfo}>
                      <Text style={styles.penaltyTeamName} numberOfLines={1} ellipsizeMode='tail'>{penalty.team.name}</Text>
                      <Text style={styles.penaltyReason} numberOfLines={3}>{penalty.reason}</Text>
                    </View>
                    <View style={styles.penaltyRunsContainer}>
                      <Text style={styles.penaltyRunsText}>+{penalty.runs}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </LinearGradient> */}
          {commentaryCardData?.filter((comment: any) => (((parseFloat((comment.over).split('.').shift()) + 1)) === over.over  && (!comment.over.toString().includes('.0')) )|| (comment.over === `${over.over}.0`)).sort((a:any, b:any) => a.over - b.over).toReversed()
          .map((comment, commentIndex) => {
            const parts = comment.text.split('\n');
            const firstPart = parts[0].split("delivers to");
            const bowler = firstPart[0];
            const striker = firstPart[1];
            return (
              <View key={commentIndex} style={styles.commentaryItem}>
                <Text style={styles.commentaryOver}>{(Number(comment.over)).toFixed(1)}</Text>
                <View>
                  <Text style={styles.commentaryText}>
                    <Text style={{fontFamily: 'SairaSemiBold'}}>{bowler}</Text>
                    <Text style={{fontFamily: 'SairaRegular'}}>{' '}delivers to{' '}</Text>
                    <Text style={{fontFamily: 'SairaSemiBold'}}>{striker}</Text>
                  </Text>
                  <Text style={styles.commentaryText}>{parts[1]}</Text>
                </View>
                <Text style={styles.commentaryScore}>{comment.total}</Text>
              </View>
            );
          })
        }
          </View>
        </Animated.View>
      </View>
    );
  })
  );
  return (
  <ScrollView style={styles.scrollableContent}>
    <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.cardSection}>
            <Text style={styles.cardTitle}>Batsmen</Text>
            {batsMen.map((batsman, index) => (
              <View key={index} style={styles.playerRow}>
                <Text style={{...styles.playerName,fontFamily: batsman.is_striker ? 'SairaSemiBold': 'SairaRegular',maxWidth:150}} numberOfLines={1} ellipsizeMode='tail'>{batsman.name}{batsman.is_striker ? ' * ': ''}</Text>
                <Text style={{...styles.playerStats, fontFamily: batsman.is_striker ? 'SairaSemiBold': 'SairaRegular'}}>
                  {`${batsman.runs}(${batsman.balls})  4s:${batsman.fours}  6s:${batsman.sixes}  SR:${batsman.strikeRate}`}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.cardSection}>
            <Text style={styles.cardTitle}>Bowler</Text>
            <View style={styles.playerRow}>
              <Text style={{...styles.playerName,maxWidth:150}} numberOfLines={1} ellipsizeMode='tail'>{bowler.name}</Text>
              <Text style={styles.playerStats}>
                {/* {`${bowler.overs}-${bowler.maidens}-${bowler.runs}-${bowler.wickets} Econ:${bowler.economy}`} */}
                {`${bowler.wickets}/${bowler.runs}`} {' '} {`${parseFloat(bowler.overs).toFixed(1)}`} {' '} {`Econ:${bowler.economy}`}
              </Text>
            </View>
          </View>
          <AnimatedScore  
            visible={showScoreAnimation}
            run={displayAnimatedRun} 
            style={undefined}        
          />
        </View>
        {(team1OverSummary.isSecondSuperOverSecondInningBatter  || team2OverSummary.isSecondSuperOverSecondInningBatter) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isSecondSuperOverSecondInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (2)  Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isSecondSuperOverSecondInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (2)  Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>
        )}
        {summaryCard(team2OverSummary, team2OverSummary.secondSuperOverSummary, team2OverSummary.secondSuperOverCommentary)}
        {(team1OverSummary.isSecondSuperOverFirstInningBatter  || team2OverSummary.isSecondSuperOverFirstInningBatter) && 

          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isSecondSuperOverFirstInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (2)  First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isSecondSuperOverFirstInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (2)  First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>

        }
        {summaryCard(team1OverSummary, team1OverSummary.secondSuperOverSummary, team1OverSummary.secondSuperOverCommentary)}
        {(team1OverSummary.isSuperOverSecondInningBatter  || team2OverSummary.isSuperOverSecondInningBatter) &&

          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isSuperOverSecondInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (1) Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isSuperOverSecondInningBatter ? 
              <Text  numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (1) Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>

        }
        {summaryCard(team1OverSummary, team1OverSummary.superOverSummary, team1OverSummary.superOverCommentary)}
        {(team1OverSummary.isSuperOverFirstInningBatter  || team2OverSummary.isSuperOverFirstInningBatter) &&
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isSuperOverFirstInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (1)  First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isSuperOverFirstInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Super Over (1) First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>
        }
        {summaryCard(team2OverSummary, team2OverSummary.superOverSummary, team2OverSummary.superOverCommentary)}
        {(team1OverSummary.isSecondInningBatter  || team2OverSummary.isSecondInningBatter) && 

          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isSecondInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isSecondInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                Second Innings Completed (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>

        }
        {summaryCard(team2OverSummary, team2OverSummary.overSummary, team2OverSummary.commentary)}
        {(team1OverSummary.isFirstInningBatter || team2OverSummary.isFirstInningBatter) && 
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 8 }}>
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
            {team1OverSummary.isFirstInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team1OverSummary?.name}</Text>)
              </Text>
              : team2OverSummary.isFirstInningBatter ? 
              <Text numberOfLines={1} ellipsizeMode='tail' style={{...styles.overNumber, marginHorizontal: 10,color:'#296073'}}>
                First Innings Break (<Text numberOfLines={1} ellipsizeMode='tail'>{team2OverSummary?.name}</Text>)
              </Text>
              : ''
            }
            <View style={{ flex: 1, height: 2, backgroundColor: '#296073' }} />
          </View>
        }
        {summaryCard(team1OverSummary, team1OverSummary.overSummary, team1OverSummary.commentary)}
    </View>
  </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  penaltySection: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  penaltySectionTitle: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
    color: '#614092',
  },
  penaltyContainer: {
    overflow: 'hidden',
  },
  penaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  penaltyInfo: {
    flex: 1,
  },
  penaltyTeamName: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
  },
  penaltyReason: {
    fontSize: 12,
    fontFamily: 'SairaRegular',
    marginTop: 2,
  },
  penaltyRunsContainer: {
    backgroundColor: '#7b1fa2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4a148c',
  },
  penaltyRunsText: {
    fontSize: 14,
    fontFamily: 'SairaSemiBold',
    color: '#fff',
  },
  stickyHeader: {

  },
  card: {
    backgroundColor: '#ffffff',
    paddingHorizontal:20,
  },
  cardSection: {
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 10,
    position:'relative'
  },
  cardTitle: {
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    marginBottom: 5,
    color: '#4a148c',
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  playerName: {
    fontSize: 14,
    color: '#333',
    fontFamily:'SairaSemiBold',
  },
  playerStats: {
    fontSize: 12,
    color: '#666',
    fontFamily:'SairaRegular'
  },
  scrollableContent: {
    flex: 1,
  },
  overSummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  overNumber: {
    fontSize: 16,
    fontFamily:'SairaSemiBold',
    color: '#fff',
  },
  overStats: {
    fontSize: 14,
    color: '#fff',
    fontFamily:'SairaRegular'
  },
  ballByBallContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#f0f0f0',
  },
  ballContainer: {
    width: 36,
    height: 36,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  ballText: {
    fontSize: 10,
    fontFamily:'SairaSemiBold',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  commentaryItem: {
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  commentaryOver: {
    fontSize: 12,
    color: '#8e44ad',
    fontFamily:'SairaSemiBold',
  },
  commentaryText: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    fontFamily:'SairaRegular'
  },
  commentaryScore: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily:'SairaRegular'
  },
expandableContent: {
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  expandedHeader: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
    overSummaryContainer: {
    marginVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 3,
    marginHorizontal: 10,
  },
});

export default LiveMatch;