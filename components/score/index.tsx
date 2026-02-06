import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, ScrollView, Modal, TextInput, Button, Animated, Vibration, Platform, Pressable, Alert, AppState, BackHandler } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AntDesign, Ionicons, SimpleLineIcons } from '@expo/vector-icons';
import ManualRunsModal from './manualRunsModal';
import UndoModal from './undoModal';
import ReplaceBatsmanModal from './replaceBatsmanModal';
import {SOCKET_URL, deleteLastBallData, fetchPlayingeleven, getInningsDetails, saveBallData, getBowlerStats, updateMatchPlayers, saveMatchScore, getMatchScore, updatePointsTable, saveSuperOverScore, getSuperOverMatchScore, saveSecondSuperOverScore, getSecondSuperOverMatchScore, getallbowlersstats, MatchStats, DeleteFullballdata, matchCompleteStatus, fetchBallByBallData, updateMatchDetails, updateEndmatchDetail, saveMatchState, getMatchState , getScoreCardScoreBoardData, getCurrentUser, getRetiredPlayerData , initiateSocket, getDlsParScore, getBallByBallDataId, storeDls, fetchMatchTeamAandTeamB, updateWalkoverMatch} from '@/app/services/service';
import SwapStrikerModal from './swapStrikerModal';
import ReplaceBowlerModal from './replaceBowlerModal';
import OutTypeModal from './outTypeModal';
import DismissalDetailsModal from './dismissalDetailModal';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import CustomToast from '../common/toaster';
import WideballModal from './wideBallModal';
import NoBallModal from './noBallModal';
import ByeRunsModal from './byeRunsModal';
import LegByeRunsModal from './legByeRunsModal';
import io from "socket.io-client";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Socket } from 'dgram';
import BowlerReplacementModal from './bowlerReplacementModal';
import { ASSESTS_URL } from '@/app/services/service';
import { queueManager } from './QueueManager';
import { ActivityIndicator } from 'react-native';
import NetworkChecker from '../common/networkChecker';
import DLSMethodModal from './DLSMethodModal';
import PenaltyRunsModal from './penaultyRunModal';
import Toast from 'react-native-toast-message';
import LayoutLoader from './layoutLoader';
import { useSafeAreaFrame } from 'react-native-safe-area-context';


// interface DLSMethodModalProps {
//   visible: boolean;
//   onClose: () => void;
//   onApplyDLS: (appliedOvers: number, dlsTarget: number, remainingOvers: number) => Promise<void>;
//   onApplyVJD: (appliedOvers: number, vjdTarget: number, remainingOvers: number) => void;
//   score: number;
//   overs: number;
//   matchid: string;
// }


interface ToastProps {
  visible: boolean;
  message: string;
  duration?: number;
  onHide?: () => void;
}

interface LastClickTimes {
  [key: string]: number;
}


interface User {
  id: string | number; 
  name: string;
}

interface DismissalDetails {
  strikerOrNonstriker: string;
  runsMade: number;
  batsmenCrossed: boolean;
  fielder?: {
    id: string;
    name: string;
  };
  directHit: boolean;
  throwingEnd?: string;
}


interface MatchOutcome {
  WinningTeamScore: any;
  LosingTeamScore: any;
  winningTeamId: any;
  losingTeamId: any;
  winningTeamRunrate: any;
  losingTeamRunrate: any;
  WinningTeamOversFaced: any;
  LosingTeamOversFaced: any;
  teamAID: any;
  teamBID: any;
  isSuperOver: any;
  SecondSuperOver: any;
  eachTwoPoints: any;
}

interface BallData {
  match_id: string | string[];
  ball_number: any;
  valid_ball_count: any ;
  is_one: number;
  is_two: number;
  is_three: number;
  is_four: number;
  is_five: number;
  is_six: number;
  other_runs: string | number | null;
  bye_runs : any ;
  fielder_id: number | null; 
  over_number: number;
  total_runs: number;
  is_over_completed: number;
  extra_type: string | null;
  is_wicket: any;
  wicket_type: string | null;
  batter_is_out: any ;
  total_runs_ball_by_ball: any;
  ball_faced_player_id : any ;
  RunOUtbatsmen_runscored: any;
  RunoutBatsmanId: any ;
  dimissalDetail : any,
  batsmanHitBall : boolean,
  dismissedPlayer : any,
}

const { width, height } = Dimensions.get('window');

export default function ScoreCard({
  teamName = '',
  initialScore = '0/0',
  initialOvers = '0.0/0',
  initialCrr = '0.00',
  initialProjectedScore = '0(at 0.00 RPO)',
  initialStriker = { name: 'Select Striker', score: '0(0)' , length : 0, id: null},
  initialNonStriker = { name: 'Select Non-Striker', score: '0(0)' , length : 0, id: null },
  initialBowler = { id:'',name: 'Select Bowler', figures: '0.0-0-0-0' ,economyRate:'0.00',extrasBowled:0,wideBalls:0,noBalls:0 , length : 0 , oversBowled : '' , MaxOvers : '' }
}) {
  const router = useRouter();
  const [players , Setplayers] = useState([]);
  const [score, setScore] = useState(initialScore);
  const [overs, setOvers] = useState(initialOvers);
  const [oversfull, setFullOvers] = useState('');
  const [crr, setCrr] = useState(initialCrr);
  const [MaxOvers , setMaxOvers] = useState('');
  const [disabledBowlersAll , setDisabledBowlers]= useState([]);

  const [OversBowledByallBowler , setOversBowledByallBowler] = useState([]);
  const [projectedScore, setProjectedScore] = useState(initialProjectedScore);
  const [striker, setStriker] = useState(initialStriker);
  const [nonStriker, setNonStriker] = useState(initialNonStriker);  
  const [bowler, setBowler] = useState(initialBowler);
  const [bowlers, setBowlers] = useState(initialBowler);
  const [currentRuns, setCurrentRuns] = useState([]);

  const [strikerOnStrike, setStrikerOnStrike] = useState(true);


  const [manualRunsModalVisible, setmanualRunsModalVisible] = useState(false);
  const [inputManualRun, setInputManulaRun] = useState('0');
  const [inputByeRun, setInputByeRun] = useState('0');
  const [Undo,setUndo] = useState(false);
  const [replaceBatsmanModalVisible, setReplaceBatsmanModalVisible] = useState(false);
  const [replaceBowlerModalVisible, setReplaceBowlerModalVisible] = useState(false);
  const [replacingStriker, setReplacingStriker] = useState(true);
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [outTypeModalVisible, setOutTypeModalVisible] = useState(false);
  const [dismissalDetailsModalVisible, setDismissalDetailsModalVisible] = useState(false);
  const [selectedOutType, setSelectedOutType] = useState('');
  const [currentPlayerType, setCurrentPlayerType] = useState<string>(''); 
  const [getBowlerTrue , setBowlerTrue] = useState<string>('');
  const [toastVisible, setToastVisible] = useState(false)
  const [synchToastVisible, setSynchToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');  
  const { id }:any = useLocalSearchParams(); 
  // const [id, setMatchId] = useState('');
  const [dismissalDetails, setDismissalDetails] = useState<DismissalDetails | null>(null);
  const [ballData, setBallData] = useState<BallData[]>([]);
  const [battingPlayers, setBattingPlayers] = useState([]);
  const [battingTeam, setBattingTeam] = useState('');
  const [bowlingTeam, setBowlingTeam] = useState('');
  const [bowlingPlayers, setBowlingPlayers] = useState([]);
  const [TwooversBowledPlayers, setTwooversBowledPlayers] = useState([]);
  const [battingTeamID, setBattingTeamID] = useState(Number);
  const [bowlingTeamID, setBowlingTeamID] = useState(Number);
  const [details , setDetails] = useState([]);
  const [wideballModalVisible, setWideballModalVisible] = useState(false);
  const [noBallModalVisible, setNoBallModalVisible] = useState(false);
  const [ByeRunsModalVisible, setByeRunsModalVisible] = useState(false);
  const [LegByeRunsModalVisible, setLegByeRunsModalVisible] = useState(false);
  const [oversBowled, setOversBowled] = useState(0);
  const [newBallData, setNewBallData] = useState(null); 
  const [OverComplete , SetOverComplete] = useState('');
  const [InningsComplete , setInningsComplete] = useState('');
  const [isOverCompletedModalVisible, setIsOverCompletedModalVisible] = useState(false);

  console.log("bowlingPlayersFulll" , bowlingPlayers);
  // console.log();
  const [isInnnigsCompleteModalVisible, setIsInningsCompletedModalVisible] = useState(false);
  const [tempOversBowled, setTempOversBowled] = useState(0);
  const [historyStack, setHistoryStack] = useState<any>([]);
  console.log("newBallDatanewBallData" , historyStack)

  const [isUndoing, setIsUndoing] = useState(false); 
  const [ballHistory, setBallHistory] = useState<BallData[]>([]);
  const [exstriker , SetExStriker] =useState([]);
  const [exnonstriker , SetExNonStriker] = useState([]);
  const [inningsBalls, SetInningsBalls] = useState(0); 
  const [Wickets , setWicket] = useState(0);
  const [Extras , SetExtras] = useState('');
  const [isSecondInnings, setIsSecondInnings] = useState(false);
  const [isSuperOver, setIsSuperOver] = useState(false);
  const [isSecondInningsSuperOver, SetSecondInningsSuperOver] = useState(false);
  const [winningTeam, setWinningTeam] = useState('');
  const [winningTeamId, setWinningTeamId] = useState<string | number | null>(); 
  const [matchDetails, setMatchDetails] = useState('');
  const [firstInningScore, setFirstInningScore] = useState(0); 
  const [secondInningScore, setSecondInningScore] = useState(0); 
  const [isSuperOverInningsCompletedModalVisible, setIsSuperOverInningsCompletedModalVisible] = useState(false);
  const [isSecondSuperOverInningsCompletedModalVisible, setIsSecondSuperOverInningsCompletedModalVisible] = useState(false);
  const [superOverCompleteModal, setSuperOverCompleteModal] = useState('');
  const [SecondsuperOverCompleteModal, setSecondSuperOverCompleteModal] = useState('');
  const [superOverScore, setSuperOverScore] = useState('');
  const [winningTeamSuperOver, setWinningTeamSuperOver] = useState('');
  const [superOverDetails, setSuperOverDetails] = useState('');
  const [MatchScoreId , setMatchScoreId] = useState(0);
  const [socket, setSocket] = useState<Socket | any>(null);


  const [secondInning, setSecondInning] = useState(0); 
  const [SuperOver , setSuperOver] = useState(false);
  const [SecondSuperOver , SetSecondSuperOver] = useState(false);
  const [SecondSuperOverSecondInnings , SetSecondSuperOverSecondInnings] = useState(false);
  const [totalFours, setTotalFours] = useState(0);
  const [totalSixes, setTotalSixes] = useState(0);
  const [totalBoundariesByTeamA , setTeamABoundaries] = useState(0);
  const [totalBoundariesByTeamB , setTeamBBoundaries] = useState(0);
  const [matchOutComeDetails, setMatchOutCome] = useState<MatchOutcome | null>(null);

  const [totalBoundariesByTeamASuperOver , setTeamABoundariesSuperOver] = useState(0);
  const [totalBoundariesByTeamBSuperOver , setTeamBBoundariesSuperOver] = useState(0);

  const [totalBoundariesByTeamASecondSuperOver , setTeamABoundariesSecondSuperOver] = useState(0);
  const [totalBoundariesByTeamBSecondSuperOver , setTeamBBoundariesSecondSuperOver] = useState(0);

  const [eachTwoPoints, setEachTwoPoints] = useState(false);
  const [TotalOverBalls , SetTotalOverBalls] = useState(0);
  const [changingOvers , setChangedOvers] = useState('')
  
  
  const inningsDataModel = {
    team_id: '' , team: '', score: 0,wickets: 0,total_runs : 0 , total_wickets: 0,
    teamName : '' , run_rate : '' ,overs_faced : '', is_winning : '' , is_tied : '' ,
  };
  const firstSuperDataOverModel = {
      team_id: '' , team: '',runs_scored: 0, wickets: 0,total_runs : 0 ,// total_wickets: 0,
      teamName : '', run_rate : '' , overs_bowled : '', is_winning : '' ,is_tied : '' ,s_first_inning_super_over : '' ,
  };
  const secondSuperDataOverModel = {
      team_id: '' , runs_scored: 0, wickets_lost: 0, total_runs : 0 , // total_wickets: 0,
      teamName : '',run_rate : '' ,overs_bowled : '',is_winning : '' , is_tied : '' ,is_second_inning_super_over : '' ,
  };
  const [FirstInningsData, setFirstInningsData] = useState({...inningsDataModel});

  const [SecondInningsData, setSecondInningsData] = useState({...inningsDataModel});

    const [FirstInningsSuperOverData, setFirstInningsSuperOverData] = useState({...firstSuperDataOverModel});

    const [SecondInningsSuperOverData, setSecondInningsSuperOverData] = useState({...secondSuperDataOverModel});

    const [FirstInningsSecondSuperOverData, setFirstInningsSecondSuperOverData] = useState({...firstSuperDataOverModel});

    const [SecondInningsSecondSuperOverData, setSecondInningsSecondSuperOverData] = useState({...secondSuperDataOverModel});
    const [currentInnings, setCurrentInnings] = useState(0);

    const [displayRunsHistory, setDisplayRunsHistory] = useState([]); 
    const [displayRunVal, setDisplayrun] = useState<string | number | null>(null); 
    const [matchdata, setMatchData] = useState<any | number | null>([]); 
    const [isinjuryVisible,  setisinjuryVisible] = useState(false);

    const [WicketData, setWicketData] = useState<any | number | null>([]);
    const [ExtraRuns, setExtraRuns] = useState('');
    const [Fulldetails, SetFullDetails] = useState<DismissalDetails | null>(null);
    const [FirstInningsScore, setFirstInningsScore] = useState(0);
    const [SuperOverFirstInningsScore , setSuperOverFirstInningsScore] = useState(0);
    const [SecondSuperOverFirstInningsScore , setSecondSuperOverFirstInningsScore] = useState(0);
    const [SecondInningsScore, setSecondInningsScore] = useState(0);
    const [isSwapped , setSwapped] = useState(false);
    const [lastSavedBallData, setLastSavedBallData] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [scoreboardModalVisible, setScoreboardModalVisible] = useState(false);
    const [endMatchModalVisible, setEndMatchModalVisible] = useState(false);
    const [confirmEndMatch, setConfirmEndMatch] = useState(false);

    const [undoBallByBallData, setUndoBallByBallData] = useState<string>('');
    const [isUndoPossible, setIsUndoPossible] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState(false);
    const [dismissedPlayers, setDismissedPlayers] = useState<string[]>([]);
    const [isInjuryModalVisible, setIsInjuryModalVisible] = useState(false);
    const [selectedWinner,setSelectedWinner] = useState('');
    const [reason,setReason] = useState('');
    const [getTeamA , SetTeamA] = useState('');
    const [getTeamB , SetTeamB] = useState('');
    const [bowlerOverTracker, setBowlerOverTracker] = useState<{[playerId: string]: {oversBowled: number; isDisabled: boolean;}}>({});
    const [IsContinuematch, SetContinuematch] = useState(false);
    const [updatecontinuematch , SetUpdatedContinuematch] = useState(false);
    const [setswitchinnings , switchinnings] = useState(false);
    const [isMatchStateFetched, setIsMatchStateFetched] = useState(false);
    const [dataAddrun, setDataAddrun] = useState(false);
    const [slowDowntoastVisible, setSlowDownToastVisible] = useState(false);
    const [isBowlerStatsLoading, setIsBowlerStatsLoading] = useState(false);
    const [UserId, setUserId] = useState('');
    const [retiredPlayer , setRetiredPlayers] = useState<string[]>([]);
    const [retiredPlayerData, setRetiredPlayerData] = useState<any>(null);
    const [runsNeeded, setRunsNeeded] = useState<any | number | string | null>(''); 
    const [dlsTarget , setDlstarget] = useState<any | number | string | null>(''); 
    const [oversLeft , setOversLeft] = useState<any | number | string | null>('');
    const lastClickTimesRef = useRef<LastClickTimes>({});
    const [isSaving, setIsSaving] = useState(false);
    const [DLSMethodModalVisible, setDLSMethodModalVisible] = useState(false);
    const [apllyingovers , setAppliedOvers] = useState<any | number | string | null>('');
    const [isDls , setIsDls] = useState(false);
    const [isDlsVisible , setIsDlsVisible] = useState(false);
    const [isInningModelClosed, setIsInningModelClosed] = useState(false);
    const [showAllBattingTeamPlayers,setShowAllBattingTeamPlayers] = useState<any[]>([]);
    const [showAllBowlingTeamPlayers,setShowAllBowlingTeamPlayers] = useState<any[]>([]);
    const [openPenaultyModal, setOpenPenaultyModal] = useState(false)
    const [ballnumberforundo, setBallnumberforundo] = useState(0);
    const [isStartedFromContinueMatch, setIsStartedFromContinueMatch] = useState(false);
    const [teamAFullDetails , setTeamAFullDetails] = useState([]);
    const [teamBFullDetails , setTeamBFullDetails] = useState([]);
    const [selectedOption, setSelectedOption] = useState('');
    const [ballByBallId, setBallByBallId] = useState<any>(0);
    const [maxWickets, setMaxWickets] = useState(10); 


    const DEBOUNCE_TIME = 1000; 

    const stateData = {
      battingTeam,
      bowlingTeam,
      // isSecondInnings,
      // isSuperOver,
      // isSecondInningsSuperOver,
      // secondInning,
      // SuperOver,
      // SecondSuperOver,
      // SecondSuperOverSecondInnings,
      // totalFours,
      // totalSixes,
      totalBoundariesByTeamA,
      totalBoundariesByTeamB,
      totalBoundariesByTeamASuperOver,
      totalBoundariesByTeamBSuperOver,
      totalBoundariesByTeamASecondSuperOver,
      totalBoundariesByTeamBSecondSuperOver,
      // FirstInningsData,
      // SecondInningsData,
      // FirstInningsSuperOverData,
      // SecondInningsSuperOverData,
      // FirstInningsSecondSuperOverData,
      // SecondInningsSecondSuperOverData,
      // currentInnings,
      historyStack,
      displayRunVal,
      MaxOvers,
      OversBowledByallBowler,
      battingPlayers,
      bowlingPlayers,
      battingTeamID,
      bowlingTeamID,
      oversBowled,
      newBallData,
      OverComplete,
      InningsComplete,
      isInnnigsCompleteModalVisible,
      isUndoing,
      winningTeam,
      matchDetails,
      isSuperOverInningsCompletedModalVisible,
      isSecondSuperOverInningsCompletedModalVisible,
      superOverCompleteModal,
      SecondsuperOverCompleteModal,
      eachTwoPoints,
      TotalOverBalls,
      FirstInningsScore,
      SuperOverFirstInningsScore,
      SecondSuperOverFirstInningsScore,
      isSwapped,
      lastSavedBallData,
      dismissedPlayers,
      IsContinuematch,
      displayRunsHistory,
      retiredPlayerData,
      runsNeeded,
      oversLeft,
      isDls,
      isInningModelClosed,
      MatchScoreId,
      ballnumberforundo,
      FirstInningsData,
      SecondInningsData,
      FirstInningsSuperOverData,
      SecondInningsSuperOverData,
      FirstInningsSecondSuperOverData,
      SecondInningsSecondSuperOverData,
      showAllBattingTeamPlayers,
      showAllBowlingTeamPlayers,
      dlsTarget,
      maxWickets,
    };
    

      // const handleSaveMatchState = async () => {
      //   try {
      //     const updatedStateData = {
      //       ...stateData,
      //       continuematch: true,
      //       inningsdata: '',
      //       // innings,
      //       // secondInnings : secondInning ,
      //     };
      
      //     // console.log("innings" , updatedStateData.innings);
      //     // console.log("secondInnings" , updatedStateData.secondInnings);
      //     const response = await saveMatchState(id, updatedStateData);
      
      //     if (response.success) {
      //       console.log('State saved successfully:', response.data);
      //     } else {
      //       console.error('Failed to save state:', response.message || 'Unknown error');
      //     }
      //   } catch (error) {
      //     console.error('Error in handleSaveMatchState:', error);
      //   }
      // };

      useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await getCurrentUser();
                if (user) {
                    setUserId(user.id);
                }
            } catch (error) {
                console.error('Error fetching user name:', error);
            }
        }
        fetchUser();
    }, []);


    useEffect(() =>{
      const fetchTwoTeams = async()=>{
          const Teams = await fetchMatchTeamAandTeamB(id);
          setTeamAFullDetails(Teams.teamADetails);
          setTeamBFullDetails(Teams.teamBdetails);
      }

      if(endMatchModalVisible){
        fetchTwoTeams();
      }

    },[endMatchModalVisible])
      
      const handleSaveMatchState = async (ballData:any = null, undoBallNumber: any = null, isDls: any = null) => {
        if (isSaving) return; // Prevent re-entry
        setIsSaving(true);
        let isDlsThere = isDls && Object.keys(isDls);
        try {
          type StateDataType = Record<string, any>;
      
          const cleanStateData = Object.entries({ ...stateData })
            .reduce<StateDataType>((acc: StateDataType, [key, value]) => {
              if(key.toLowerCase() == 'historystack' && !isUndoing && ballData) {
                  const inningsCompletedIndex = historyStack.findIndex((e: any) => {
                    if(e.inningsCompleted && e.inningsCompleted !== '') return true;
                    return false;
                  });
                  if(inningsCompletedIndex !== -1) {
                    value = value.slice(inningsCompletedIndex + 1);
                  }
                  value = [...value, ballData]
              }
              if(key.toLowerCase() === 'ballnumberforundo' && undoBallNumber !== null) {
                value = undoBallNumber;
              }else if(key.toLowerCase() === 'ballnumberforundo' && undoBallNumber === null) {
                value += 1;
              }
              if(isDlsThere && isDls[key]) {
                value = isDls[key];
              }
              if (value != null) {
                acc[key] = value;
              }
              return acc;
            }, {} as StateDataType);
      
          const updatedStateData = {
            ...cleanStateData,
            continuematch: true,
            inningsdata: ''
          };
      
          console.log("updatedStateData filtered data", updatedStateData);
      
          const seen = new WeakSet();
          const sanitizedStateData = JSON.stringify(updatedStateData, (key, value) => {
            if (typeof value === 'object' && value !== null) {
              if (seen.has(value)) {
                return undefined;
              }
              seen.add(value);
            }
            return value;
          });
      
          const response = await saveMatchState(id, JSON.parse(sanitizedStateData));
      
          if (response.success) {
            console.log('State saved successfully:', response.data);
            console.warn('data => ', JSON.parse(response.data.state_data));
          } else {
            console.error('Failed to save state:', response.message || 'Unknown error');
          }
        } catch (error) {
          console.error('Error in handleSaveMatchState:', error);
        } finally {
          setIsSaving(false);
        }
      };
      // useEffect(() => {
      //   if (isUndoing || dataAddrun ) {
      //     handleSaveMatchState();
      //   }

      // }, [isUndoing , dataAddrun ]);

   
      useEffect(() => {
        const fetchMatchState = async () => {
          SetContinuematch(true);
          try {
            const response = await getMatchState(id);
            if (response.success) {
              console.log('Fetched state successfully:', response.state_data);

              if(setswitchinnings) return;
              

              if(response?.state_data?.innings){
                let {innings: {historyStack}} = response.state_data;
                if(!historyStack || !historyStack.length){
                  console.warn("There's no data in historyStack");
                  return;
                }
                console.warn('fetch historyStack => ', historyStack);
                const lastHistoryStack = historyStack.pop();
                console.warn('lastHistoryStack => ', lastHistoryStack);
                setHistoryStack(historyStack); 
                const {innings: data} = response.state_data;
             // Removed duplicates and ensured consistent casing in setter calls
                // setLastBallData(lastHistoryStack);
                setOvers(lastHistoryStack.overs );
                setScore(lastHistoryStack.score);
                setStriker(lastHistoryStack.striker || []);
                setNonStriker(lastHistoryStack.nonStriker || []);
                setBowler(lastHistoryStack.bowler || []);
                setStrikerOnStrike(lastHistoryStack.strikerOnStrike);
                setCrr(lastHistoryStack.crr);
                setProjectedScore(lastHistoryStack.projectedScore);
                setTotalFours(lastHistoryStack.totalFours);
                setTotalSixes(lastHistoryStack.totalSixes);
                SetInningsBalls(lastHistoryStack.inningsBalls);
                setWicket(lastHistoryStack.Wickets || 0);
                setCurrentRuns(lastHistoryStack.currentRuns || []);
                setInningsComplete(lastHistoryStack.inningsCompleted);
                setBattingTeam(lastHistoryStack.battingTeam);
                setBowlingTeam(lastHistoryStack.bowlingTeam);
                setMaxOvers(lastHistoryStack.MaxOvers);
                setIsSecondInnings(lastHistoryStack.isSecondInnings);
                setIsSuperOver(lastHistoryStack.isSuperOver);
                SetSecondInningsSuperOver(lastHistoryStack.isSecondInningsSuperOver);
                setSuperOver(lastHistoryStack.SuperOver);
                SetSecondSuperOver(lastHistoryStack.SecondSuperOver);
                SetSecondSuperOverSecondInnings(lastHistoryStack.SecondSuperOverSecondInnings);
                setSecondInning(lastHistoryStack.secondInning);
                setCurrentInnings(lastHistoryStack.currentInnings);
                setFirstInningsData(data.FirstInningsData);
                setSecondInningsData(data.setSecondInningsData);
                setFirstInningsSuperOverData(data.FirstInningsSuperOverData);
                setSecondInningsSuperOverData(data.SecondInningsSuperOverData);
                setFirstInningsSecondSuperOverData(data.FirstInningsSecondSuperOverData);
                setSecondInningsSecondSuperOverData(data.SecondInningsSecondSuperOverData);
                if(!isSecondInnings){
                  setRunsNeeded(lastHistoryStack.runsNeeded);
                  setOversLeft(lastHistoryStack.oversLeft);
                }
                setBattingTeamID(lastHistoryStack.battingTeamID);
                setBowlingTeamID(lastHistoryStack.bowlingTeamID);
                setDisplayrun(response?.state_data.innings?.displayRunVal || []);
                setTeamABoundaries(response.state_data.innings.totalBoundariesByTeamA);
                setTeamBBoundaries(response.state_data.innings.totalBoundariesByTeamB);
                setTeamABoundariesSuperOver(response.state_data.innings.totalBoundariesByTeamASuperOver);
                setTeamBBoundariesSuperOver(response.state_data.innings.totalBoundariesByTeamBSuperOver);
                setTeamABoundariesSecondSuperOver(response.state_data.innings.totalBoundariesByTeamASecondSuperOver);
                setTeamBBoundariesSecondSuperOver(response.state_data.innings.totalBoundariesByTeamBSecondSuperOver);
                setOversBowledByallBowler(response.state_data.innings.OversBowledByallBowler);
                // setmanualRunsModalVisible(response.state_data.innings.manualRunsModalVisible);
                // setInputManulaRun(response.state_data.innings.inputManualRun);
                // setInputByeRun(response.state_data.innings.inputByeRun);
                // setUndo(response.state_data.innings.Undo);
                // setReplaceBatsmanModalVisible(response.state_data.innings.replaceBatsmanModalVisible);
                // setReplaceBowlerModalVisible(response.state_data.innings.replaceBowlerModalVisible);
                // setReplacingStriker(response.state_data.innings.replacingStriker);
                // setSwapModalVisible(response.state_data.innings.swapModalVisible);
                // setOutTypeModalVisible(response.state_data.innings.outTypeModalVisible);
                // setDismissalDetailsModalVisible(response.state_data.innings.dismissalDetailsModalVisible);
                // setSelectedOutType(response.state_data.innings.selectedOutType);
                // setCurrentPlayerType(response.state_data.innings.currentPlayerType);
                // setBowlerTrue(response.state_data.innings.getBowlerTrue);
                // setToastVisible(response.state_data.innings.toastVisible);
                // setToastMessage(response.state_data.innings.toastMessage);
                // setDismissalDetails(response.state_data.innings.dismissalDetails);
                // setBallData(response.state_data.innings.ballData);
                setBattingPlayers(response.state_data.innings.battingPlayers);
                setBowlingPlayers(response.state_data.innings.bowlingPlayers);
                // setTwooversBowledPlayers(response.state_data.innings.TwooversBowledPlayers);
                // setDetails(response.state_data.innings.details);
                // setWideballModalVisible(response.state_data.innings.wideballModalVisible);
                // setNoBallModalVisible(response.state_data.innings.noBallModalVisible);
                // setByeRunsModalVisible(response.state_data.innings.ByeRunsModalVisible);
                setOversBowled(response.state_data.innings.oversBowled);
                // setNewBallData(response.state_data.innings.newBallData);
                SetOverComplete(response.state_data.innings.OverComplete);
                // setInningsComplete(response.state_data.innings.InningsComplete);
                // setIsOverCompletedModalVisible(response.state_data.innings.isOverCompletedModalVisible);
                setIsInningsCompletedModalVisible(response.state_data.innings.isInnnigsCompleteModalVisible);
                // setTempOversBowled(response.state_data.innings.tempOversBowled);
                setIsUndoing(response.state_data.innings.isUndoing);
                setBallHistory(response.state_data.innings.ballHistory);
                // SetExtras(response.state_data.innings.Extras);
                setWinningTeam(response.state_data.innings.winningTeam);
                setMatchDetails(response.state_data.innings.matchDetails || '');
                setFirstInningScore(response.state_data.innings.FirstInningsScore);
                setSecondInningScore(response.state_data.innings.SecondInningsScore);
                setIsSuperOverInningsCompletedModalVisible(response.state_data.innings.isSuperOverInningsCompletedModalVisible);
                setIsSecondSuperOverInningsCompletedModalVisible(response.state_data.innings.isSecondSuperOverInningsCompletedModalVisible);
                setSuperOverCompleteModal(response.state_data.innings.superOverCompleteModal);
                setSecondSuperOverCompleteModal(response.state_data.innings.SecondsuperOverCompleteModal);
                setSuperOverScore(response.state_data.innings.superOverScore);
                setWinningTeamSuperOver(response.state_data.innings.winningTeamSuperOver);
                setSuperOverDetails(response.state_data.innings.superOverDetails);
                setMatchScoreId(response.state_data.innings.MatchScoreId);
                // setSocket(response.state_data.innings.socket);
                SetContinuematch(response.state_data.innings.continuematch);
                SetUpdatedContinuematch(response.state_data.innings.continuematch);
                setIsMatchStateFetched(true);
                setDisplayRunsHistory(response.state_data.innings.displayRunsHistory);
                setDismissedPlayers(response.state_data.innings.dismissedPlayers || []);
                // setBowlerOverTracker(response.state_data.innings.bowlerOverTracker || {});
                // setExistingPlayer(response.state_data.innings.existingPlayer);
                setRetiredPlayerData(response.state_data.innings.retiredPlayerData);
                setIsDls(response.state_data.innings.isDls);
                const undoBallNumber = response.state_data.innings.ballnumberforundo;
                // setBallnumberforundo(undoBallNumber <= 0 ? undoBallNumber : (undoBallNumber - 1));
                setBallnumberforundo(undoBallNumber);
                // setIsInningModelClosed(response.state_data.innings.isInningModelClosed);
                setIsStartedFromContinueMatch(response.state_data.innings.continuematch);
                setShowAllBattingTeamPlayers(response.state_data.innings.showAllBattingTeamPlayers);
                setShowAllBowlingTeamPlayers(response.state_data.innings.showAllBowlingTeamPlayers);
                setDlstarget(response.state_data.innings.dlsTarget)
                setMaxWickets(response.state_data.innings.maxWickets || 10);
            }

            } else {
              console.error('Failed to fetch state:', response.message || 'Unknown error');
                SetContinuematch(false);
            }
          } catch (error) {
            console.error('Error in fetchMatchState:', error);
          }finally{
            SetContinuematch(false);
          }
        };
      
        fetchMatchState();
      }, [id, isSecondInnings, isSuperOver, isSecondInningsSuperOver, SecondSuperOver, SecondSuperOverSecondInnings]);
      
    
      
     // Handle App Background/Close Events
      // useEffect(() => {
      //   const handleAppStateChange = async (nextAppState: string) => {
      //     if (nextAppState === 'background') {
      //       await handleSaveMatchState();
      //     }
      //   };

      //   const subscription = AppState.addEventListener('change', handleAppStateChange);

      //   return () => {
      //     subscription.remove();
      //   };
      // }, []);

      // // Handle Navigation Events
      // useFocusEffect(
      //   React.useCallback(() => {
      //     return () => {
      //       handleSaveMatchState();
      //     };
      //   }, [])
      // );

      // // Save Periodically with Intervals
      // useEffect(() => {
      //   const interval = setInterval(() => {
      //     handleSaveMatchState();
      //   }, 5000); // Save every 30 seconds

      //   return () => clearInterval(interval);
      // }, []);

      // // Detect App Exit on Android (Back Button)
      // useEffect(() => {
      //   const backAction = async () => {
      //     await handleSaveMatchState();
      //     BackHandler.exitApp();
      //     return true; // Prevent default behavior
      //   };

      //   const subscription = BackHandler.addEventListener('hardwareBackPress', backAction);

      //   return () => subscription.remove();
      // }, []);

      // // Handle App Unmount
      // useEffect(() => {
      //   return () => {
      //     handleSaveMatchState();
      //   };
      // }, []);

  
    //   const convertToOversAndBalls = (decimalOvers: number) => {
    //     const overs = Math.floor(decimalOvers);
    //     const balls = Math.round((decimalOvers - overs) * 6); 
        
    //     return `${overs}.${balls}`;
    //   };

    
      const handleApplyDLS = async (appliedovers: string, target: string, remainingOvers: any, changedOvers: any , isSecondInnings : any) => {
    
        try {
          setIsDlsVisible(true);
          if (isSecondInnings){
            console.warn('secodninnings?')
            setIsDls(true);
            const totalBalls = overs.split('/')[0];
            setOvers(`${totalBalls}/${appliedovers}`);
            setRunsNeeded(parseInt(target));
            setOversLeft(remainingOvers);
            setAppliedOvers(parseInt(appliedovers));
            console.log("appliedovers" , appliedovers);
            const totalBall = Math.floor(Number(appliedovers) * 6);
            console.warn("totalBallfrom" , totalBall)
            SetTotalOverBalls(totalBall);
            setDlstarget(target);

            const body =  {
              matchId: id,
              dls: JSON.stringify({neededRuns: target, remainingOvers: remainingOvers, battingPrevOvers: totalBalls}),
            }
            const res = await storeDls(body);
            res.statusCode != 200 ? console.error(res.msg) : '';
            const currBallData = { score, overs, striker: { ...striker }, nonStriker: { ...nonStriker }, bowler: { ...bowler }, currentRuns: [...currentRuns], ballData: [...ballData], crr, projectedScore, strikerOnStrike, inningsBalls, Wickets , totalFours , totalSixes, inningsCompleted: 'firstinningsdone',
              OverComplete ,
              isInnnigsCompleteModalVisible,
              isOverCompletedModalVisible,
              runsNeeded, battingTeam, bowlingTeam, MaxOvers, oversLeft,
              isSecondInnings,
              isSuperOver,
              isSecondInningsSuperOver,
              SuperOver,
              SecondSuperOver,
              SecondSuperOverSecondInnings,
              secondInning,
              currentInnings,
              battingTeamID,bowlingTeamID,
            };
            const dls = {
              isDls: true,
              dlsTarget: target,
              runsNeeded: target,
              TotalOverBalls: totalBall,
            }
            await handleSaveMatchState(currBallData, ballnumberforundo, dls);
          } else{
            console.warn("firstinnings");
            const totalBalls = overs.split('/')[0];
            setOvers(`${totalBalls}/${changedOvers}`);
            const totalBalltobeadded = Math.floor(changedOvers * 6);
            SetTotalOverBalls(totalBalltobeadded);
            setChangedOvers(changedOvers);
          }

        } catch (error) {
          console.log("Error", error);
        }
      };
    
      // useEffect(() => {
      //     if (changingOvers || oversLeft) {
      //       handleApplyDLS(apllyingovers, runsNeeded, oversLeft, changingOvers);
      //     }
      //  }, [apllyingovers, changingOvers]);
      
  
    const secondInningAction = () => {
          let winning = '', winDetails = '';
          const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
          const secondInningTeamName = battingTeam;
          const secondInningTeamID = battingTeamID;
          const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);

        if (secondInningsScore > 0 && secondInningsScore > FirstInningsData.total_runs && Wickets != maxWickets ) {
            winning = secondInningTeamName;
            const oversParts = overs.toString().split('/')[0].split('.');
            const fullOvers = parseInt(oversParts[0], 10); 
            const balls = parseInt(oversParts[1], 10);     
            const WinningTeamoversFaced = fullOvers + (balls / 6);

            const matchOutcome = {
              WinningTeamScore: secondInningsScore,
              LosingTeamScore: FirstInningsData.total_runs,
              winningTeamId: secondInningTeamID,
              losingTeamId: FirstInningsData.team_id,
              winningTeamRunrate: crr,
              losingTeamRunrate: FirstInningsData.run_rate,
              WinningTeamOversFaced: WinningTeamoversFaced,
              LosingTeamOversFaced: FirstInningsData.overs_faced,
              teamAID: ''  ,
              teamBID : '' ,
              isSuperOver : '' ,
              SecondSuperOver : '' ,
              eachTwoPoints : '' ,
          };

            const wicketsRemaining = maxWickets - secondInningsWickets;
            winDetails = `Won by ${wicketsRemaining} wickets`;
            const matchDetails = `${winning} won by ${wicketsRemaining} wickets`;

            setWinningTeam(winning);
            setMatchDetails(winDetails);

            updateEndmatchDetail(id , matchDetails);
            setIsInningsCompletedModalVisible(true);
            setInningsComplete('matchcompleted');
            setMatchOutCome(matchOutcome);
            saveSecondInningsDetails('secondinning' , matchOutcome);

        } else if ((secondInningsScore === FirstInningsData.total_runs && !isSuperOver) || (secondInningsScore === FirstInningsData.total_runs &&  Wickets === 10 && !isSuperOver)) {
            
          const isTied = true;
          const isSuperOver = true;
          const matchOutcome = {
              WinningTeamScore: '',
              LosingTeamScore: '',
              winningTeamId: null,
              losingTeamId: null,
              winningTeamRunrate: '',
              losingTeamRunrate: '',
              WinningTeamOversFaced: '',
              LosingTeamOversFaced: '',
              isTied: isTied,
              teamAID: FirstInningsData.team_id  ,
              teamBID : secondInningTeamID ,
              isSuperOver : '' ,
              SecondSuperOver : '' ,
              eachTwoPoints : '' ,
          }; 
      
          winDetails = 'Match Tied';
          setMatchDetails(winDetails);
      
          updateEndmatchDetail(id , winDetails);
          setInningsComplete('matchcompleted');
          setIsInningsCompletedModalVisible(true);
          setReplaceBatsmanModalVisible(false);
      
          setMatchOutCome(matchOutcome);
          saveSecondInningsDetails('secondinning' , matchOutcome);
      } else if (!isSuperOver && FirstInningsData.total_runs > secondInningsScore || Wickets === 10 && secondInningsScore > 0 && FirstInningsData.total_runs > secondInningsScore ) {
        // if 1st inning team won
          console.warn('1st Inning won');
          const oversParts = overs.toString().split('/')[0].split('.');
          const fullOvers = parseInt(oversParts[0], 10);
          const balls = parseInt(oversParts[1], 10);
          const LosingTeamOversFaced = fullOvers + (balls / 6);
      
          const matchOutcome = {
              WinningTeamScore: FirstInningsData.total_runs,
              LosingTeamScore: secondInningsScore,
              winningTeamId: FirstInningsData.team_id,
              losingTeamId: secondInningTeamID,
              winningTeamRunrate: FirstInningsData.run_rate,
              losingTeamRunrate: crr,
              WinningTeamOversFaced: FirstInningsData.overs_faced,
              LosingTeamOversFaced: LosingTeamOversFaced,
              teamAID: ''  ,
              teamBID : '' ,
              isSuperOver : '' ,
              SecondSuperOver : '' ,
              eachTwoPoints : '' ,
          };
          winning = FirstInningsData.teamName;
          const runsToWin = FirstInningsData.total_runs - secondInningsScore;
          winDetails = `Won by ${runsToWin} runs`;
      

          const matchDetails = `${winning} won by ${runsToWin} runs`;

          setWinningTeam(winning);
          setMatchDetails(winDetails);

          updateEndmatchDetail(id , matchDetails);
          setInningsComplete('matchcompleted');
          setIsInningsCompletedModalVisible(true);
          setReplaceBatsmanModalVisible(false);
          
          setMatchOutCome(matchOutcome);
          saveSecondInningsDetails('secondinning' , matchOutcome);
      } 
    }
  
      const handleApplyVJD = () => {
        console.log('Applying VJD method');
      };

      const superOverSecondInningAction = () => {
        let winning = '', winDetails = '';
        const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
        const secondInningTeamName = battingTeam;
        const secondInningTeamID = battingTeamID;
        const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);

        if (secondInningsScore > FirstInningsSuperOverData.runs_scored && Wickets != 2 && isSecondInningsSuperOver) {
          winning = secondInningTeamName;
          const oversParts = overs.toString().split('/')[0].split('.');
          const fullOvers = parseInt(oversParts[0], 10); 
          const balls = parseInt(oversParts[1], 10);     
          const WinningTeamoversFaced = fullOvers + (balls / 6);

          const matchOutcome = {
            WinningTeamScore: secondInningsScore,
            LosingTeamScore: FirstInningsSuperOverData.runs_scored,
            winningTeamId: secondInningTeamID,
            losingTeamId: FirstInningsSuperOverData.team_id,
            winningTeamRunrate: crr,
            losingTeamRunrate: FirstInningsSuperOverData.run_rate,
            WinningTeamOversFaced: WinningTeamoversFaced,
            LosingTeamOversFaced: FirstInningsSuperOverData.overs_bowled,
            teamAID: ''  ,
            teamBID : '' ,
            isSuperOver : isSuperOver ,
            SecondSuperOver : '' ,
            eachTwoPoints : '' ,
        };

          const wicketsRemaining = maxWickets  - secondInningsWickets;
          winDetails = `Won by ${wicketsRemaining} wickets`;
          const matchDetails = `${winning} won by ${wicketsRemaining} wickets`;

          setWinningTeam(winning);
          setMatchDetails(matchDetails);

          updateEndmatchDetail(id , matchDetails);

          setIsSuperOverInningsCompletedModalVisible(true);
          setSuperOverCompleteModal('matchcompleted');
          setMatchOutCome(matchOutcome);
          saveSecondInningSuperOver('secondinning' , matchOutcome);

      } else if ((secondInningsScore === FirstInningsSuperOverData.runs_scored  && isSecondInningsSuperOver) || (secondInningsScore === FirstInningsSuperOverData.runs_scored &&  Wickets === 2 && isSecondInningsSuperOver)) {
              const isTied = true;
              const isSuperOver = true;
              const matchOutcome = {
                  WinningTeamScore: '',
                  LosingTeamScore: '',
                  winningTeamId: null,
                  losingTeamId: null,
                  winningTeamRunrate: '',
                  losingTeamRunrate: '',
                  WinningTeamOversFaced: '',
                  LosingTeamOversFaced: '',
                  isTied: isTied,
                  teamAID: FirstInningsData.team_id  ,
                  teamBID : secondInningTeamID ,
                  isSuperOver : isSuperOver ,
                  SecondSuperOver : '' ,
                  eachTwoPoints : '' ,
              }; 
          
              winDetails = 'Match Tied (Super Over)';
              setMatchDetails(winDetails);
          
              // updateEndmatchDetail(id , matchDetails);
              setSuperOverCompleteModal('matchcompleted');
              setIsSuperOverInningsCompletedModalVisible(true);
              setReplaceBatsmanModalVisible(false);
          
              setMatchOutCome(matchOutcome);
              saveSecondInningSuperOver('secondinning' , matchOutcome);
    
    }   else if (isSecondInningsSuperOver  && FirstInningsSuperOverData.runs_scored > secondInningsScore || Wickets === 2 &&  FirstInningsSuperOverData.runs_scored > secondInningsScore && isSecondInningsSuperOver ) {
              const oversParts = overs.toString().split('/')[0].split('.');
              const fullOvers = parseInt(oversParts[0], 10);
              const balls = parseInt(oversParts[1], 10);
              const LosingTeamOversFaced = fullOvers + (balls / 6);
          
              const matchOutcome = {
                  WinningTeamScore: FirstInningsSuperOverData.runs_scored,
                  LosingTeamScore: secondInningsScore,
                  winningTeamId: FirstInningsSuperOverData.team_id,
                  losingTeamId: secondInningTeamID,
                  winningTeamRunrate: FirstInningsSuperOverData.run_rate,
                  losingTeamRunrate: crr,
                  WinningTeamOversFaced: FirstInningsSuperOverData.overs_bowled,
                  LosingTeamOversFaced: LosingTeamOversFaced,
                  teamAID: ''  ,
                  teamBID : '' ,
                  isSuperOver : isSuperOver ,
                  SecondSuperOver : '' ,
                  eachTwoPoints : '' ,
              };
              winning = FirstInningsSuperOverData.teamName;
              const runsToWin = FirstInningsSuperOverData.runs_scored - secondInningsScore;
              winDetails = `Won by ${runsToWin} runs`;
    
              const matchDetails = `${winning} won by ${runsToWin} runs`;

              setWinningTeam(winning);
              setMatchDetails(matchDetails);

              updateEndmatchDetail(id , matchDetails);
              setSuperOverCompleteModal('matchcompleted');
              setIsSuperOverInningsCompletedModalVisible(true);
              setReplaceBatsmanModalVisible(false);
              
              setMatchOutCome(matchOutcome);
              saveSecondInningSuperOver('secondinning' , matchOutcome);
          } 

      }
      const handleEndInning = async () => {
        console.warn('currentInning => ', currentInnings);
        let alertTxt = 'Current Inning Ended...';
        setIsInningModelClosed(false);
        switch(Number(currentInnings)) {
          default:
            setIsInningModelClosed(true);
            alertTxt = "Can't end inning, Instead do end match.";
            console.warn(alertTxt);
            alertOk()
            break;
          case 0:
            saveFirstInningsDetails('firstinning');
            setIsInningsCompletedModalVisible(true);
            setReplaceBatsmanModalVisible(false);
            setInningsComplete('firstinningsdone');
            alertOk()
            // startSecondInnings();
            break;
          case 1:
            secondInningAction();
            alertOk()
            // startSuperOver();
            break;
          case 2:
            saveFirstInningSuperOver('firstinningSuperOver');
            setIsSuperOverInningsCompletedModalVisible(true);
            setReplaceBatsmanModalVisible(false);
            setSuperOverCompleteModal('firstinningsdone');
            alertOk()
            // handleStartNextSuperOver();
            break;
          case 3:
            superOverSecondInningAction();
            alertOk()
            // startSecondInningsSuperOver();
            break;
          case 4:
            saveFirstInningSecondSuperOver('firstinningSuperOver');
            setIsSecondSuperOverInningsCompletedModalVisible(true);
            setReplaceBatsmanModalVisible(false);
            setSecondSuperOverCompleteModal('firstinningsdone');
            alertOk()
            // startSecondInningsSecondSuperOver();
          break;
        }
        if(alertTxt.includes('Ended')) {
          const currBallData = { score, overs, striker: { ...striker }, nonStriker: { ...nonStriker }, bowler: { ...bowler }, currentRuns: [...currentRuns], ballData: [...ballData], crr, projectedScore, strikerOnStrike, inningsBalls, Wickets , totalFours , totalSixes, inningsCompleted: 'firstinningsdone',
            OverComplete ,
            isInnnigsCompleteModalVisible,
            isOverCompletedModalVisible,
            runsNeeded, battingTeam, bowlingTeam, MaxOvers, oversLeft,
            isSecondInnings,
            isSuperOver,
            isSecondInningsSuperOver,
            SuperOver,
            SecondSuperOver,
            SecondSuperOverSecondInnings,
            secondInning,
            currentInnings,
            battingTeamID,bowlingTeamID,
          };
          await handleSaveMatchState(currBallData, ballnumberforundo);
        }
        function alertOk() {
          Alert.alert(alertTxt, '',[
            {
              text: 'Ok',
              onPress: () => {
                setIsInningModelClosed(true);
              },
              style: 'default' 
            }
          ]);
        }
      }
      const endInningAlert = () =>
        Alert.alert(
          'End Current Inning',
          "You're about to end/stop the current inning.",
          [
            {
              text: 'Cancel',
              onPress: () => {},
              style: 'cancel',
            },
            { 
              text: 'Ok',
              onPress: async () => await handleEndInning(),
              style: 'default',
            },
          ],
          {
            cancelable: true,
            // onDismiss:() => Alert.alert('Canceled End Inning'),
          },
        );

    const handleOption = (action: string) => {
      setModalVisible(false);
      if (action === 'scoreboard') {
        setScoreboardModalVisible(true);
      } else if (action === 'endMatch') {

        setEndMatchModalVisible(true);
      } else if(action === 'DLS') {
        setDLSMethodModalVisible(true);
      }else if (action === 'endInning') {
        endInningAlert();
        // handleEndInning();
      }else if (action === 'penaultyRuns') {
        setOpenPenaultyModal(true);
      }
    };

    async function onHandleSaveData() {
      const currBallData = { score, overs, striker: { ...striker }, nonStriker: { ...nonStriker }, bowler: { ...bowler }, currentRuns: [...currentRuns], ballData: [...ballData], crr, projectedScore, strikerOnStrike, inningsBalls, Wickets , totalFours , totalSixes, inningsCompleted: 'firstinningsdone',
        OverComplete ,
        isInnnigsCompleteModalVisible,
        isOverCompletedModalVisible,
        runsNeeded, battingTeam, bowlingTeam, MaxOvers, oversLeft,
        isSecondInnings,
        isSuperOver,
        isSecondInningsSuperOver,
        SuperOver,
        SecondSuperOver,
        SecondSuperOverSecondInnings,
        secondInning,
        currentInnings,
        battingTeamID,bowlingTeamID,
      };
      await handleSaveMatchState(currBallData, ballnumberforundo);
    }
    const handlePenaultyRunsSubmit = async (team: { id: string, name: string }, runs: number, reason: string) => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        console.log('Penalty Runs Submitted:', {
          team,
          runs,
          reason
        });
        Toast.show({
          type: 'success',
          text1: 'success',
          text2: 'Penaulty Runs Added!',
        });
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to add penalty runs',
        });
      } finally {
        setIsLoading(false);
        setOpenPenaultyModal(false);
      }
    };

    const handleEndMatch = async (type : any) => {
      try {
        setIsLoading(true);
        
        if(type == 'walkover'){
          const WinnerId = selectedWinner ?? '';
          const response = await updateWalkoverMatch(id, WinnerId);
          setEndMatchModalVisible(false);
          router.push('/matches'); 
      
        } else {
          const response = await matchCompleteStatus(id, 'Canceled' , reason , '');

          if (response.message === 'Match status updated successfully') {
            setEndMatchModalVisible(false);
            router.push('/matches'); 
          }
        }
        setHistoryStack([]);

      } catch (error) {
        console.log("error",error);
      } finally {
        setIsLoading(false);
      }
    };


    console.log('historystack' , historyStack);
    

  interface BallData {
    match_id: string | string[];
    ball_number: any;
    valid_ball_count: any ;
    is_one: number;
    is_two: number;
    is_three: number;
    is_four: number;
    is_five: number;
    is_six: number;
    other_runs: string | number | null;
    bye_runs : any ;
    fielder_id: number | null; 
    over_number: number;
    total_runs: number;
    is_over_completed: number;
    extra_type: string | null;
    is_wicket: any;
    wicket_type: string | null;
    batter_is_out: any ;
    total_runs_ball_by_ball: any;
    ball_faced_player_id : any ;
    RunOUtbatsmen_runscored: any;
    RunoutBatsmanId: any ;
    dimissalDetail : any,
    batsmanHitBall : boolean;
    throwingEndId : any;
    newWickets : any;
    dismissedPlayer : any;
    totalScore : any;
    retiredoutplayer : any;
    runOutPlayer : any;
    strikerOrNonstriker : any;
    Dismissedplayeroutype :any;
  }

     useEffect(() => {
       if(isSuperOver || isSecondInningsSuperOver || SecondSuperOver || SecondSuperOverSecondInnings){
        const overs = (`${initialOvers.split('/')[0]}/1`);
        setOvers(overs);
       }
     }, [isSuperOver , isSecondInningsSuperOver , SecondSuperOver , SecondSuperOverSecondInnings , IsContinuematch]);
    
        useEffect((): any => {
          const loadHistoryStack = async () => {
            try {
              const savedHistoryStack = await AsyncStorage.getItem('historyStack');
              if (savedHistoryStack) {
                setHistoryStack(JSON.parse(savedHistoryStack));
              }
            } catch (error) {
              console.error("Failed to load historyStack:", error);
            }
          };
          
          // loadHistoryStack();

          return async () => {
            await AsyncStorage.removeItem('historyStack');
          }
        }, []);
        
        useEffect(() => {
          const saveHistoryStack = async () => {
            try {
              await AsyncStorage.setItem('historyStack', JSON.stringify(historyStack));
            } catch (error) {
              console.error("Failed to save historyStack:", error);
            }
          };
        
          // if (historyStack.length > 0) saveHistoryStack(); 
        }, [historyStack , IsContinuematch]);


        
      const handleMatchCompletion = async (matchOutcome: {isSuperOver: any;teamBID: any;teamAID: any; WinningTeamScore: any; LosingTeamScore: any; winningTeamId: any; losingTeamId: any; winningTeamRunrate: any; losingTeamRunrate: any; WinningTeamOversFaced: any; LosingTeamOversFaced: any; isTied?: any; SecondSuperOver : any, eachTwoPoints : any , }) => {
        try {
            const matchId = id;

            const matchDetails = {
                matchId: matchId,
                winningTeamId: matchOutcome.winningTeamId,
                losingTeamId: matchOutcome.losingTeamId,
                isTied: matchOutcome.isTied,
                winningTeamRunrate: matchOutcome.winningTeamRunrate,
                losingTeamRunrate: matchOutcome.losingTeamRunrate,
                WinningTeamScore: matchOutcome.WinningTeamScore,
                LosingTeamScore: matchOutcome.LosingTeamScore,
                WinningTeamOversFaced: matchOutcome.WinningTeamOversFaced,
                LosingTeamOversFaced: matchOutcome.LosingTeamOversFaced,
                teamAID : matchOutcome.teamAID,
                teamBID : matchOutcome.teamBID ,
                isSuperOver : matchOutcome.isSuperOver ,
                SecondSuperOver : matchOutcome.SecondSuperOver,
                eachTwoPoints : matchOutcome.eachTwoPoints ,
            };

            await updatePointsTable(matchDetails);
        } catch (error) {
            console.error('Error completing the match:', error);
        }
    };

    useEffect(() => {
      const fetchBowlerFullStats = async () => {
        try {
          const data = await getallbowlersstats(id);
          const allBowlerStats = data.data.stats;
          if(isSuperOver){
            const superOverStats = allBowlerStats.filter((stat: { innings: number; }) => stat.innings == 2);
            setOversBowledByallBowler(superOverStats);
          }else{
            setOversBowledByallBowler(data.data.stats)
          }
        } catch (error) {
          console.error('Failed to fetch bowler stats', error);
        }
      };
  
      if(id || IsContinuematch){
        fetchBowlerFullStats();
      }
    }, [id , IsContinuematch , isSuperOver]);

      // useEffect(() => {
      //   const fetchBowlerStats = async () => {
      //     try {
      //       const BowlerId = bowler.id; 
      //       if (!BowlerId) return;
      
      //       setIsBowlerStatsLoading(true);
      //       const data = await getBowlerStats(id, BowlerId , isSuperOver , isSecondInningsSuperOver);
    
      //       if (data?.data) { 
      //         const stats = data.data.stats;
              
      //         const oversBowled = stats.overs_bowled ? parseFloat(stats.overs_bowled).toFixed(1) : '0.0';
      //         const runsConceded = stats.runs_conceded || 0;
      //         const maidenOvers = stats.maiden_overs || 0;
      //         const wicketsTaken = stats.wickets_taken || 0;
      
      //         const figures = `${oversBowled}-${maidenOvers}-${runsConceded}-${wicketsTaken}`;
      //         setBowler({
      //           id: BowlerId,
      //           name: data.data.player_name || 'Unknown Bowler',
      //           figures: figures,
      //           economyRate: stats.economy_rate || '0.00',
      //           extrasBowled: stats.extras_bowled || 0,
      //           wideBalls: stats.wide_balls || 0,
      //           noBalls: stats.no_balls || 0,
      //           length: data.data.player_name.length, 
      //           oversBowled : oversBowled,
      //           MaxOvers : MaxOvers ,
      //         });
      //         setIsBowlerStatsLoading(false);
      //       }
      //     } catch (error) {
      //       console.error('Failed to fetch bowler stats', error);
      //     }finally {
      //       setIsBowlerStatsLoading(false);
      //     }
      //   };
      
      //   if (bowler.id || IsContinuematch) { 
      //     fetchBowlerStats();
      //   }
      // }, [id, bowler.id , IsContinuematch]);

      const updateDlsTargetruns = () => {

          let TotalScore = dlsTarget ? parseInt(dlsTarget) : 0;
            // if(isSecondInnings && !isSuperOver){
            //   TotalScore = FirstInningsScore ? FirstInningsScore + 1 : 0;
            // }else if(isSecondInnings && isSuperOver && isSecondInningsSuperOver){
            //   TotalScore = SuperOverFirstInningsScore ? SuperOverFirstInningsScore + 1 : 0;
            // }else if(isSecondInnings && isSecondInningsSuperOver && SecondSuperOverSecondInnings){
            //   TotalScore = SecondSuperOverFirstInningsScore ? SecondSuperOverFirstInningsScore + 1 : 0;
            // }
            
            const CurrentRuns = parseInt(score.split('/')[0], 10) || 0; 
            const RunsNeeded = TotalScore - CurrentRuns;

            const [bowledOvers, totalOvers] = overs.split('/').map(oversPart => parseFloat(oversPart));
            const totalBallsBowled = Math.floor(bowledOvers) * 6 + Math.round((bowledOvers % 1) * 10); // Convert overs to balls
            const totalBalls = totalOvers * 6;
            const ballsLeft = totalBalls - totalBallsBowled;

            if (ballsLeft <= 0) {
                console.log('All overs completed');
                return;
            }

            const oversLeft = Math.floor(ballsLeft / 6);
            const remainingBalls = ballsLeft % 6;
            const formattedOversLeft = parseFloat(`${oversLeft}.${remainingBalls.toFixed(0)}`);
            setRunsNeeded(RunsNeeded);
            setOversLeft(`${formattedOversLeft}`);
      }

      useEffect(() => {
        const fetchRunsNeeded = async () => {
          try {
           
            let TotalScore = 0;

            if(isSecondInnings && !isSuperOver){
              TotalScore = FirstInningsScore ? FirstInningsScore + 1 : 0;
            }else if(isSecondInnings && isSuperOver && isSecondInningsSuperOver){
              TotalScore = SuperOverFirstInningsScore ? SuperOverFirstInningsScore + 1 : 0;
            }else if(isSecondInnings && isSecondInningsSuperOver && SecondSuperOverSecondInnings){
              TotalScore = SecondSuperOverFirstInningsScore ? SecondSuperOverFirstInningsScore + 1 : 0;
            }
            
            const CurrentRuns = parseInt(score.split('/')[0], 10) || 0; 
            const RunsNeeded = TotalScore - CurrentRuns;

            const [bowledOvers, totalOvers] = overs.split('/').map(oversPart => parseFloat(oversPart));
            const totalBallsBowled = Math.floor(bowledOvers) * 6 + Math.round((bowledOvers % 1) * 10); // Convert overs to balls
            const totalBalls = totalOvers * 6;
            const ballsLeft = totalBalls - totalBallsBowled;

            if (ballsLeft < 0) {
                console.log('All overs completed');

                return;
            }

            const oversLeft = Math.floor(ballsLeft / 6);
            const remainingBalls = ballsLeft % 6;
            const formattedOversLeft = parseFloat(`${oversLeft}.${remainingBalls.toFixed(0)}`);

              if(!isDls){
                // alert("here>?")
                setRunsNeeded(RunsNeeded);
              }else{
                // alert("here1234>")
                // setRunsNeeded(dlsTarget);
                updateDlsTargetruns()
              }
              setOversLeft(`${formattedOversLeft}`);
          } catch (error) {
            console.error('Failed to calculate runs needed:', error);
          }
        };
    
        if (score || overs ) {
          fetchRunsNeeded();
        }
      }, [id, score, IsContinuematch, overs, FirstInningsScore , SuperOverFirstInningsScore]);
      

      useEffect(() => {
        const fetchBowlerStats = async () => {
          try {
            const BowlerId = bowler.id;
            if (!BowlerId) return;
      
            setIsBowlerStatsLoading(true);
            const data = await getBowlerStats(id, BowlerId, isSuperOver, isSecondInningsSuperOver);
      
            if (data?.data) {
              const stats = isSuperOver ? data.data.superOverStats : data.data.stats; // Use Super Over stats if applicable

              if (!stats) {
                console.warn('No stats available for the bowler.');
                setIsBowlerStatsLoading(false);
                return;
              }
      
              const oversBowled = stats.overs_bowled ? parseFloat(stats.overs_bowled).toFixed(1) : '0.0';
              const runsConceded = stats.runs_conceded || 0;
              const maidenOvers = stats.maiden_overs || 0;
              const wicketsTaken = stats.wickets_taken || 0;
      
              const figures = `${oversBowled}-${maidenOvers}-${runsConceded}-${wicketsTaken}`;
              setBowler({
                id: BowlerId,
                name: data.data.player_name || 'Unknown Bowler',
                figures: figures,
                economyRate: stats.economy_rate || '0.00',
                extrasBowled: stats.extras_bowled || 0,
                wideBalls: stats.wide_balls || 0,
                noBalls: stats.no_balls || 0,
                length: data.data.player_name.length,
                oversBowled: oversBowled,
                MaxOvers: MaxOvers,
              });
              setIsBowlerStatsLoading(false);
            }
          } catch (error) {
            console.error('Failed to fetch bowler stats', error);
          } finally {
            setIsBowlerStatsLoading(false);
          }
        };
      
        if (bowler.id || IsContinuematch) {
          fetchBowlerStats();
        }
      }, [id, bowler?.id, IsContinuematch, isSuperOver]);
      
      
      

      useEffect(() => {
        if(socket) {
          socket.emit('innings-completed', {matchId: id, inning: currentInnings + 1});
          console.warn('innings socket emitted');
        }else {
          console.warn('socket not to be found');
        }
        if(!isMatchStateFetched && !IsContinuematch && !updatecontinuematch){
          // return;
        const fetchDetails = async (isSecondInnings: boolean , isSuperOver : boolean , isSecondInningsSuperOver : boolean , SecondSuperOver : boolean , SecondSuperOverSecondInnings : boolean) => {
          try {

            const data = await getInningsDetails(id, isSecondInnings , isSuperOver , isSecondInningsSuperOver , SecondSuperOver , SecondSuperOverSecondInnings);
            const battingPlayers = data.battingPlayers.filter(
              (player: any) => !data.BattingTeamTwelfthMan.some(
                (twelfthMan: any) => twelfthMan.id === player.id
              )
            );
            
    
            const battingTwelfthMan = data.BattingTeamTwelfthMan.filter(
              (twelfthMan: any) => data.battingPlayers.some(
                (player: any) => player.id === twelfthMan.id
              )
            );
    
            const bowlingPlayers = data.TwooversBowledPlayers
              .filter((playerInfo: any) => !playerInfo.twelfthMan)
              .map((playerInfo: any) => playerInfo.player);
    
            const bowlingTwelfthMan = data.TwooversBowledPlayers
              .filter((playerInfo: any) => playerInfo.twelfthMan)
              .map((playerInfo: any) => playerInfo.player);
    
            console.log("battingPlayers", battingPlayers);
            console.log("battingTwelfthMan", battingTwelfthMan);
            console.log("bowlingPlayers", bowlingPlayers);
            console.log("bowlingTwelfthMan", bowlingTwelfthMan);
    
            const allBattingTeamPlayers = [...battingPlayers, ...battingTwelfthMan];
            const allBowlingTeamPlayers = [...bowlingPlayers, ...bowlingTwelfthMan];

            console.log("allBattingTeamPlayers",allBattingTeamPlayers);
            console.log("allBowlingTeamPlayers",allBowlingTeamPlayers);

              SetTeamA(data.battingTeam.name);
              SetTeamB(data.bowlingTeam.name);
              if (data || data.matchDetails && data.matchDetails.ball_type) {
                const totalOvers = data.matchDetails.overs || 10;
                const totalOversBowled = data.totaloversBowled || '0.0' ;
                const ballType = data.matchDetails.ball_type;
                if (ballType === 'Green Tennis') {
                  setMaxWickets(5);
                } else {
                  setMaxWickets(10);
                }
                

                if(isSuperOver || isSecondInningsSuperOver || SecondSuperOver || SecondSuperOverSecondInnings){
                  const initialOvers = '0.0/1';
                  setOvers(initialOvers);
                }
                else{
                  // if(!IsContinuematch){
                    const initialOvers = `${totalOversBowled}/0`;
                    const overs = `${initialOvers.split('/')[0]}/${totalOvers}`;
                    setOvers(overs);
                  // }
                }
               
                const totalBalls = totalOvers * 6;
                if(isSuperOver || isSecondInningsSuperOver || SecondSuperOver || SecondSuperOverSecondInnings){
                  SetTotalOverBalls(6);
                }else{
                  SetTotalOverBalls(totalBalls);
                }                
                setMaxOvers(data.matchDetails.overs_per_bowler);
                setBattingPlayers(battingPlayers);
                setBowlingPlayers(bowlingPlayers);
                setShowAllBowlingTeamPlayers(data.bowlingPlayers);
                setShowAllBattingTeamPlayers(data.battingPlayers);
                setBattingTeam(data.battingTeam.name);
                setBowlingTeam(data.bowlingTeam.name);
                setBattingTeamID(data.battingTeam.id);
                setBowlingTeamID(data.bowlingTeam.id);
              }
            if (isSecondInnings && !isSuperOver && !isSecondInningsSuperOver) {
              // For second innings, switch the teams
              setToastMessage("SecondInnings Started.");
              setCurrentInnings(1);
              setToastVisible(true);
            } else {
              // For first innings, set as usual
              setCurrentInnings(0);
            }
            if(isSuperOver && isSecondInnings && !isSecondInningsSuperOver){
              // console.log('superover started');
                setToastMessage("superover started.");
                setToastVisible(true);
                setCurrentInnings(2);
                const initialOvers = '0.0/1';
                setOvers(initialOvers);

            }else if(isSuperOver && isSecondInnings && isSecondInningsSuperOver && !SecondSuperOver){
                setToastMessage("SecondInnings SuperOver Started.");
                setToastVisible(true);
                setCurrentInnings(3);
                const initialOvers = '0.0/1';
                setOvers(initialOvers);
                
            } else if(isSuperOver && isSecondInnings && isSecondInningsSuperOver && SecondSuperOver && !SecondSuperOverSecondInnings){
                setToastMessage("SuperOver 2 Started.");
                setToastVisible(true);
                setCurrentInnings(4);
                const initialOvers = '0.0/1';
                setOvers(initialOvers);
            }else if(isSuperOver && isSecondInnings && isSecondInningsSuperOver && SecondSuperOver && SecondSuperOverSecondInnings){
                setToastMessage("SecondInnings SuperOver 2 Started.");
                setToastVisible(true);
                setCurrentInnings(5);
                const initialOvers = '0.0/1';
                setOvers(initialOvers);

            }
            //  else { }

            setTwooversBowledPlayers(data.TwooversBowledPlayers);

            if (isSecondInnings === true) {
              resetScorecard();
              setIsInningsCompletedModalVisible(false);
            }
          } catch (error) {
            console.error('Failed to fetch match details', error);
          }
        };
      
        // if(!updatecontinuematch){
          fetchDetails(isSecondInnings , isSuperOver , isSecondInningsSuperOver , SecondSuperOver , SecondSuperOverSecondInnings);
        // }
        // if(!isMatchStatsFetched) {
        //   setIsMatchStatsFetched(true);
        // }
      }
      }, [id, isSecondInnings , isSuperOver , isSecondInningsSuperOver , SecondSuperOver , SecondSuperOverSecondInnings , updatecontinuematch , IsContinuematch]);
      
        // const fetchBowlerPlayers = async (isSecondInnings: boolean , isSuperOver : boolean , isSecondInningsSuperOver : boolean , SecondSuperOver : boolean , SecondSuperOverSecondInnings : boolean) => {
        //   try {
        //     const data = await getInningsDetails(id, isSecondInnings , isSuperOver , isSecondInningsSuperOver , SecondSuperOver , SecondSuperOverSecondInnings);
        //     setTwooversBowledPlayers(data.TwooversBowledPlayers);
  
        //   } catch (error) {
        //     console.error('Failed to fetch match details', error);
        //   }
        // };
      
  
      const startSecondInnings = () => {
        setIsSecondInnings(true); 
        resetScorecard();
        switchinnings(true);
        SetUpdatedContinuematch(false);
        setIsMatchStateFetched(false);
     };

      const startSuperOver = () =>{
        setIsSuperOver(true);
        setSuperOver(true);
        resetScorecard();
        switchinnings(true);
        SetUpdatedContinuematch(false);
        setIsMatchStateFetched(false);
        SetContinuematch(false)
        setSuperOverCompleteModal('')
      };

      const startSecondInningsSuperOver  =() => {
        SetSecondInningsSuperOver(true);
        resetScorecard();
        switchinnings(true);
        SetUpdatedContinuematch(false);
        setIsMatchStateFetched(false);
        SetContinuematch(false)
        setSecondSuperOverCompleteModal('')
      }


      const handleStartNextSuperOver = () => {
          SetSecondSuperOver(true);
          resetScorecard();
          switchinnings(true);
          SetUpdatedContinuematch(false);
          setIsMatchStateFetched(false);
          SetContinuematch(false)
      };
      
      const startSecondInningsSecondSuperOver = () =>{
        SetSecondSuperOverSecondInnings(true);
        resetScorecard();
        switchinnings(true);
        SetUpdatedContinuematch(false);
        setIsMatchStateFetched(false);
        SetContinuematch(false)
      }
      
        const truncateName = (name: string, maxLength = 15) => {
          return name?.length > maxLength ? name?.substring(0, maxLength - 3) + '...' : name;
        };

      const fetchMatchScore = async () => {
        try {
            const matchScores = await getMatchScore(id);  
            matchScores.forEach((inningdata: any) => {
                if (inningdata.match_score.is_first_inning === 1) {
                    setFirstInningsData({
                        ...inningdata.match_score,
                        teamName: inningdata.team_name 
                    });
                    setFirstInningsScore(inningdata.match_score.total_runs); 

                } else if (inningdata.match_score.is_second_inning === 1) {
                    setSecondInningsData({
                        ...inningdata.match_score,
                        teamName: inningdata.team_name 
                    });

                    setSecondInningsScore(inningdata.match_score.total_runs); 
                }
            });

        } catch (error) {
            console.error('Error fetching match score:', error);
        }
    };
      
        const saveFirstInningsDetails = async (firstinning: string) => {
          const firstInningsScore = parseInt(score.toString().split('/')[0], 10);
          const firstInningsWickets = parseInt(score.toString().split('/')[1], 10);
          const firstInningTeamName = battingTeam;
          const teamId = battingTeamID;
      
          const oversParts = overs.toString().split('/')[0].split('.');
          const fullOvers = parseInt(oversParts[0], 10);
          const balls = parseInt(oversParts[1], 10);
      
          const oversFaced = fullOvers + (balls / 6);
      
          const extras = Extras;
          const runRate = parseFloat(crr);
          const projectedScore = firstInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);
       
          const firstInningsData = {
              matchId: id,
              team: firstInningTeamName,
              score: firstInningsScore,
              wickets: firstInningsWickets,
              oversFaced, 
              teamId,
              runRate,
              extras,
              projectedScore,
              total_fours: totalFours, 
              total_sixes: totalSixes, 
              firstinning: firstinning ? 1 : 0,
              secondInnin: 0,
          };
      
          try {
              const response = await saveMatchScore(firstInningsData);

              setSecondInning(response.data.is_first_inning);
              setMatchScoreId(response.data.match_score_id);
              setTeamABoundaries(response.data.total_boundaries);

              await fetchMatchScore();

              return response;


          } catch (error: any) {
              console.error('Error saving match score:', error);
              if(error.code === 'ERR_BAD_REQUEST') {
                const timeout = setTimeout(async () => {
                  const response = await saveMatchScore(firstInningsData);
                  setSecondInning(response.data.is_first_inning);
                  setMatchScoreId(response.data.match_score_id);
                  setTeamABoundaries(response.data.total_boundaries);

                  await fetchMatchScore();

                  clearTimeout(timeout);
                  return response;
                }, 30000);
              }
          }
      };
    
      
        const saveSecondInningsDetails = async (secondInning: string , matchOutcome : any) => {

          const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
          const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);
          const secondInningTeamName = battingTeam;
          const teamId = battingTeamID;
          
          const oversParts = overs.toString().split('/')[0].split('.');
          const fullOvers = parseInt(oversParts[0], 10); 
          const balls = parseInt(oversParts[1], 10);     
          
          const oversFaced = fullOvers + (balls / 6);
      
          const extras = Extras;
          const runRate = parseFloat(crr);
          const projectedScore = secondInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);

          const TotalFours = '';
          const TotalSixes = '' ;
      
          const secondInningsData = {
              matchId: id,
              team: secondInningTeamName,
              score: secondInningsScore,
              wickets: secondInningsWickets,
              oversFaced, 
              teamId,
              runRate,
              extras,
              projectedScore,
              total_fours: totalFours, 
              total_sixes: totalSixes, 
              secondInning : secondInning ? 1 : 0 ,
              firstinning : 0 ,
              isWinning : matchOutcome.winningTeamId ,
              isTied : matchOutcome.isTied ,
          };
      
          try {
              const response =  await saveMatchScore(secondInningsData);
              // console.log("matchresponse2" , response);
              setMatchScoreId(response.data.match_score_id);
              setTeamBBoundaries(response.data.total_boundaries);

              await fetchMatchScore();

              return response;
          }catch(error: any){
            console.error('Error saving match score:', error);
            if(error.code === 'ERR_BAD_REQUEST') {
              const timeout = setTimeout(async () => {
                const response = await saveMatchScore(secondInningsData);
                setMatchScoreId(response.data.match_score_id);
                setTeamBBoundaries(response.data.total_boundaries);

                await fetchMatchScore();

                clearTimeout(timeout);
                return response;
              }, 30000);
            }
          }
        };



        const  saveFirstInningSuperOver = async (firstinningSuperOver: string) => {
          const firstInningsScore = parseInt(score.toString().split('/')[0], 10);
          const firstInningsWickets = parseInt(score.toString().split('/')[1], 10);
          const firstInningTeamName = battingTeam;
          const teamId = battingTeamID;
          
          const oversParts = overs.toString().split('/')[0].split('.');
          const fullOvers = parseInt(oversParts[0], 10); 
          const balls = parseInt(oversParts[1], 10);     
          
          const oversFaced = fullOvers + (balls / 6);
      
          const extras = Extras;
          const runRate = parseFloat(crr);
          const projectedScore = firstInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);
      
          const firstInningsSuperOverData = {
              matchId: id,
              matchScoreId : MatchScoreId,
              team: firstInningTeamName,
              score: firstInningsScore,
              wickets: firstInningsWickets,
              oversFaced, 
              teamId,
              runRate,
              extras,
              projectedScore,
              total_fours: totalFours, 
              total_sixes: totalSixes, 
              firstinning : firstinningSuperOver ? 1 : 0,
              secondInning : 0 ,
          };
      
            const response = await saveSuperOverScore(firstInningsSuperOverData);
            setTeamABoundariesSuperOver(response.data.total_boundaries);

            setMatchScoreId(response.data.match_score_id);

            await fetchSuperOverMatchScore();

            return response;

      };

      const saveSecondInningSuperOver = async (secondInning: string , matchOutcome : any) => {

        const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
        const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);
        const secondInningTeamName = battingTeam;
        const teamId = battingTeamID;
        
        const oversParts = overs.toString().split('/')[0].split('.');
        const fullOvers = parseInt(oversParts[0], 10); 
        const balls = parseInt(oversParts[1], 10);     
        
        const oversFaced = fullOvers + (balls / 6);
    
        const extras = Extras;
        const runRate = parseFloat(crr);
        const projectedScore = secondInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);
    
        const secondInningsData = {
            matchId: id,
            matchScoreId : MatchScoreId,
            team: secondInningTeamName,
            score: secondInningsScore,
            wickets: secondInningsWickets,
            oversFaced, 
            teamId,
            runRate,
            extras,
            projectedScore,
            total_fours: totalFours, 
            total_sixes: totalSixes, 
            secondInning : secondInning ? 1 : 0 ,
            firstinning : 0 ,
            isWinning : matchOutcome.winningTeamId ,
            isTied : matchOutcome.isTied ,
        };
    
         const response = await saveSuperOverScore(secondInningsData);

         setTeamBBoundariesSuperOver(response?.data?.total_boundaries);

         setMatchScoreId(response.data.match_score_id);
          
         await fetchSuperOverMatchScore();
         return response;
         
      };


      const  saveFirstInningSecondSuperOver = async (firstinningSuperOver: string) => {
        const firstInningsScore = parseInt(score.toString().split('/')[0], 10);
        const firstInningsWickets = parseInt(score.toString().split('/')[1], 10);
        const firstInningTeamName = battingTeam;
        const teamId = battingTeamID;
        
        const oversParts = overs.toString().split('/')[0].split('.');
        const fullOvers = parseInt(oversParts[0], 10); 
        const balls = parseInt(oversParts[1], 10);     
        
        const oversFaced = fullOvers + (balls / 6);
    
        const extras = Extras;
        const runRate = parseFloat(crr);
        const projectedScore = firstInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);
    
        const firstInningsSuperOverData = {
            matchId: id,
            matchScoreId : MatchScoreId,
            team: firstInningTeamName,
            score: firstInningsScore,
            wickets: firstInningsWickets,
            oversFaced, 
            teamId,
            runRate,
            extras,
            projectedScore,
            total_fours: totalFours, 
            total_sixes: totalSixes, 
            firstinning : firstinningSuperOver ? 1 : 0,
            secondInning : 0 ,
        };
    
          const response = await saveSecondSuperOverScore(firstInningsSuperOverData);
          setTeamABoundariesSecondSuperOver(response.data.total_boundaries);

          setMatchScoreId(response.data.match_score_id);

          await fetchSecondSuperOverMatchScore();

          return response;

    };

    const saveSecondInningSecondSuperOver = async (secondInning: string , matchOutcome : any) => {

      const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
      const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);
      const secondInningTeamName = battingTeam;
      const teamId = battingTeamID;
      
      const oversParts = overs.toString().split('/')[0].split('.');
      const fullOvers = parseInt(oversParts[0], 10); 
      const balls = parseInt(oversParts[1], 10);     
      
      const oversFaced = fullOvers + (balls / 6);
  
      const extras = Extras;
      const runRate = parseFloat(crr);
      const projectedScore = secondInningsScore + (oversFaced < 20 ? (runRate * (20 - oversFaced)) : 0);
  
      const secondInningsData = {
          matchId: id,
          matchScoreId : MatchScoreId,
          team: secondInningTeamName,
          score: secondInningsScore,
          wickets: secondInningsWickets,
          oversFaced, 
          teamId,
          runRate,
          extras,
          projectedScore,
          total_fours: totalFours, 
          total_sixes: totalSixes, 
          secondInning : secondInning ? 1 : 0 ,
          firstinning : 0 ,
          isWinning : matchOutcome.winningTeamId ,
          isTied : matchOutcome.isTied ,
      };
  
       const response = await saveSecondSuperOverScore(secondInningsData);

       setTeamBBoundariesSecondSuperOver(response.data.total_boundaries);

       setMatchScoreId(response.data.match_score_id);
        
       await fetchSecondSuperOverMatchScore();

       return response;
       
    };

    const fetchSecondSuperOverMatchScore = async () => {
      try {
          const matchScores = await getSecondSuperOverMatchScore(id); 
          matchScores.forEach((inningdata: any) => {
            console.log('inningdata' , inningdata);
              if (inningdata.match_score.is_first_inning_super_over === 1) {
                  setFirstInningsSecondSuperOverData({
                      ...inningdata.match_score,
                      teamName: inningdata.team_name 
                  });
                  setSecondSuperOverFirstInningsScore(inningdata.match_score.runs_scored); 
              } else if (inningdata.match_score.is_second_inning_super_over === 1) {
                  setSecondInningsSecondSuperOverData({
                      ...inningdata.match_score,
                      teamName: inningdata.team_name 
                  });
              }
          });

      } catch (error) {
          console.error('Error fetching match score:', error);
      }
  };

      
    

      useEffect(() => {
        fetchMatchScore();
        fetchSecondSuperOverMatchScore();
        fetchSuperOverMatchScore();
      }, []);

      // useEffect(() => {
      //   if(striker.id && nonStriker.id && bowler.id) {
      //     const data =  {
      //       matchId: id,
      //       strikerId: striker.id,
      //       nonStrikerId: nonStriker.id,
      //       bowlerId: bowler.id,
      //       currentInnings: currentInnings,
      //     }
      //     updateMatchPlayers(data).then((res: any) => {
      //       console.warn('updateMatchPlayers data => ', res)
      //     });
      //   }
      // }, [strikerOnStrike])
      const fetchSuperOverMatchScore = async () => {
        try {
            const matchScores = await getSuperOverMatchScore(id); 
            matchScores.forEach((inningdata: any) => {
              console.log('inningdata2' , inningdata);
                if (inningdata.match_score.is_first_inning_super_over === 1) {
                    setFirstInningsSuperOverData({
                        ...inningdata.match_score,
                        teamName: inningdata.team_name 
                    });
                    setSuperOverFirstInningsScore(inningdata.match_score.runs_scored); 
                } else if (inningdata.match_score.is_second_inning_super_over === 1) {
                    setSecondInningsSuperOverData({
                        ...inningdata.match_score,
                        teamName: inningdata.team_name 
                    });
                }
            });

        } catch (error) {
            console.error('Error fetching match score:', error);
        }
    };

    const undoAction = async (lastState:any, backendBallNumber:any = NaN) => {
      setScore(lastState.score);
      setOvers(lastState.overs);
      setStriker(lastState.striker);
      setNonStriker(lastState.nonStriker);
      setBowler(lastState.bowler);
      setCurrentRuns(lastState.currentRuns);
      setCrr(lastState.crr);
      setProjectedScore(lastState.projectedScore);
      setStrikerOnStrike(lastState.strikerOnStrike);
      SetInningsBalls(lastState.inningsBalls);
      setWicket(lastState.Wickets);
      setTotalFours(lastState.totalFours);
      setTotalSixes(lastState.totalSixes);
      setIsUndoing(true);
      setInningsComplete('');
      setIsInningsCompletedModalVisible(false);
      SetOverComplete('');
      if(Number.isInteger(backendBallNumber)){
        backendBallNumber -= 1;
        setBallnumberforundo(backendBallNumber);
      }
      setBattingTeam(lastState?.battingTeam);
      setBowlingTeam(lastState?.bowlingTeam);
      setMaxOvers(lastState?.MaxOvers);
      setIsSecondInnings(lastState?.isSecondInnings);
      setIsSuperOver(lastState?.isSuperOver);
      SetSecondInningsSuperOver(lastState?.isSecondInningsSuperOver);
      setSuperOver(lastState?.SuperOver);
      SetSecondSuperOver(lastState?.SecondSuperOver);
      SetSecondSuperOverSecondInnings(lastState?.SecondSuperOverSecondInnings);
      setSecondInning(lastState?.secondInning);
      setCurrentInnings(lastState?.currentInnings);
      setRunsNeeded(lastState?.runsNeeded && lastState?.runsNeeded < 0 ? null : lastState?.runsNeeded);
      setOversLeft(lastState?.oversLeft);
      setBattingTeamID(lastState?.battingTeamID);
      setBowlingTeamID(lastState?.bowlingTeamID);
      if (lastState.inningsBalls !== 6) {
        setIsOverCompletedModalVisible(false);
      }
    }
    const confirmUndo = async () => {
      if (historyStack.length === 0 || isNaN(parseInt(score.split('/')[0]))) {
        setToastMessage('No undo!!');
        setSynchToastVisible(true);

        setTimeout(() => {
          setToastMessage('');
          setSynchToastVisible(false);
        }, 700);
        return;
      }
      try {
        const lastState = historyStack[historyStack.length - 1];
        const ballByBallData = await getBallByBallDataId(id);
        
        setToastMessage('Please wait!!');
        setSynchToastVisible(true);

        const backendMatchId = ballByBallData?.match_id;  
        let backendBallNumber = ballByBallData?.ball_number_for_undo;

        console.log("ballByBallData", ballByBallData);
        console.log("backendMatchId", backendMatchId);
        console.log("backendBallNumber", backendBallNumber);
        console.log("ballnumberforundo", ballnumberforundo);

        if (backendMatchId.toString() !== id.toString() || backendBallNumber !== ballnumberforundo) {
          alert("Undo operation not allowed: match_id mismatch or ball number mismatch");
          setToastMessage('');
          setSynchToastVisible(false);
          return;
        }
        await queueManager.addUndoReq(
          id,
          socket ? 
            (event: any, matchId: any) => socket?.emit(event, matchId) : 
            (event: any, matchId: any) => {const socket = initiateSocket(); socket?.emit(event, matchId)},
          async (msg: any = '') => {
            const matchId = id;
            await undoAction(lastState, backendBallNumber);
            try{
              await handleSaveMatchState(null, backendBallNumber);
            }catch(err: any) {
              if(err.code === 'ERR_BAD_REQUEST') {
                  // setTimeout(async () => {
                  //   try{
                  //     await handleSaveMatchState(null, backendBallNumber)
                  //   }catch(err) {
                  //     console.warn('Again handleSaveMatch failed')
                  //   }
                  // }, 10000);
              }
            }
            if(msg) {
              setToastMessage(msg);
              setSynchToastVisible(true);
            }
            const playersData =  {
              matchId,
              battingTeamId: lastState?.battingTeamID,
              bowlingTeamId: lastState?.bowlingTeamID,
              strikerId: lastState?.striker?.id,
              nonStrikerId: lastState?.nonStriker?.id,
              bowlerId: lastState?.bowler?.id,
              currentInnings: lastState?.currentInnings,
            }
            let socketDup = socket;
            if(!socketDup) {
              socketDup = initiateSocket();
              setSocket(socketDup);
            }
              setBallData(prev => {
                let poped:any =  prev.pop();
                let is_wicket = poped ? poped.is_wicket : false;
                let isFirstBallOfOverUndo = poped?.is_over_completed;
                if(!is_wicket || !isFirstBallOfOverUndo) {
                  if(striker.id && nonStriker.id) {
                    updateMatchPlayers(playersData).then((res: any) => {
                      if(socketDup){
                        socketDup?.emit(`undo-last-data`, matchId);
                        console.warn('undo emitted 1');
                      }else {
                        console.warn('socket not to be found 1');
                      }
                    });
                  }
                }else {
                  if(socketDup){
                    socketDup?.emit(`undo-last-data`, matchId);
                    console.warn('undo emitted 2');
                  }else {
                    console.warn('socket not to be found 2');
                  }
                }
                return prev;
              }); 
              //NOTE: For modals
                SetOverComplete('');
                setInningsComplete('');
                setSuperOverCompleteModal('');
                setSecondSuperOverCompleteModal('');        

                setIsUndoing(false);
                setNewBallData(null);
                setLastSavedBallData(null);
                setHistoryStack((prev:any) => prev.slice(0, -1));
                setSlowDownToastVisible(false)
                setTimeout(() => {
                  setSynchToastVisible(false);
                  setToastMessage('');
                }, 700);

          },
          () => {

          },
          (msg: string = '', visible: boolean) => {
            if(!visible) {
              setSynchToastVisible(visible);
              setToastMessage('');
              return;
            }
          }
        );
      } catch (error: any) {
        console.error('Error during undo:', error);
          setToastMessage("Can't do undo right now, try after some time!!");
          setSynchToastVisible(true);
          setTimeout(() => {
            setSynchToastVisible(false);
            setToastMessage('');
          }, 500);
      } finally {
      }
    
      // Remove the last entry from the history stack
    };
    
    

      
    const removeLastBallData = async () => {
        // if (ballData.length === 0 || matchdata.length === 0) return;
    
          const matchId = id; 
          const playersData =  {
            matchId: id,
            battingTeamId: battingTeamID,
            bowlingTeamId: bowlingTeamID,
            strikerId: striker.id,
            nonStrikerId: nonStriker.id,
            bowlerId: bowler.id,
            currentInnings: currentInnings,
          }
          const req = () => {
            updateMatchPlayers(playersData).then((res: any) => {
              if(socket){
                socket?.emit(`undo-last-data`, matchId);
                console.warn('undo emitted 1');
              }else {
                console.warn('socket not to be found 1');
              }
            });
          }
          setBallData(prev => {
            let poped:any =  prev.pop();
            let is_wicket = poped ? poped.is_wicket : false;
            let isFirstBallOfOverUndo = poped?.is_over_completed;
            if(!is_wicket || !isFirstBallOfOverUndo) {
              if(striker.id && nonStriker.id) req();
            }else {
              if(socket){
                socket?.emit(`undo-last-data`, matchId);
                console.warn('undo emitted 2');
              }else {
                console.warn('socket not to be found 2');
              }
            }
            return prev;
          }); 
            
            
          // if (response && response.synced) {
          //   setToastMessage(response.synced);
          // }
            setSynchToastVisible(true);
            setSlowDownToastVisible(false)
            setTimeout(() => {
              setToastMessage('');
              setSynchToastVisible(false);
            }, 1000);

            // console.log("result.message" , result.message); 
    };

  
      const IncrementBalls = (newinningsBalls: number) => {
        SetInningsBalls((prevBalls) => prevBalls + 1);
      };

      // useEffect(() => {
      //   const fetchBallByBallData = async () => {
      //     try {
      //       console.log("123456789", id);
      //       const ballByBallId = await getBallByBallDataId(id);
      //       // console.log
      //       // setBallByBallDataId(ballByBallId.)
      //       console.log("ballByBallId", ballByBallId);
      //     } catch (error) {
      //       console.log("123456789", id);
      //       console.error('Error fetching ball by ball data:', error);
      //     }
      //   };
      //   fetchBallByBallData();
      // }, [id , IsContinuematch , isUndoing , score]);

     
      const addRun = useCallback(async (type: string, run: string | number | null, extraRuns: any , OutType : any , batsmanHitBall : boolean , dismissedPlayer : any) => {

        if(isInningModelClosed) {
         setIsInningsCompletedModalVisible(true);
         return;
        }
        // console.log('addrun executing....')
        // console.log('type of addrun' , type)
        // console.log('type of run' , run)
        // console.log('type of extraRuns' , extraRuns)
        // console.log('type of OutType' , OutType)
        // console.log('type of batsmanHitBall' , batsmanHitBall)
        // console.log('type of dismissedPlayer' , dismissedPlayer)


        if (striker.length <= 0) {
          setToastMessage("Please select the striker.");
          setToastVisible(true);
          return;
        } else if (nonStriker.length <= 0) {
          setToastMessage("Please select the Non Striker.");
          setToastVisible(true);
          return;
        } else if (bowler.length <= 0) {
          setToastMessage("Please select the Bowler.");
          setToastVisible(true);
          return;
        }

        const previousState = {
          id,
          score,
          overs,
          striker: { ...striker },
          nonStriker: { ...nonStriker },
          bowler: { ...bowler },
          currentRuns: [...currentRuns],
          ballData: [...ballData],
          crr, 
          projectedScore, 
          strikerOnStrike,
          inningsBalls,
          Wickets , 
          totalFours ,
          totalSixes,
          ballnumberforundo,
          InningsComplete,
          OverComplete ,
          isInnnigsCompleteModalVisible,
          isOverCompletedModalVisible,
          runsNeeded, battingTeam, bowlingTeam, MaxOvers, oversLeft,
          isSecondInnings,
          isSuperOver,
          isSecondInningsSuperOver,
          SuperOver,
          SecondSuperOver,
          SecondSuperOverSecondInnings,
          secondInning,
          currentInnings,
          battingTeamID,
          bowlingTeamID,
          ballByBallId,
        };
        setHistoryStack((prev: any) => [...prev, previousState]);

        console.warn("previousState" , previousState.ballnumberforundo)
        

        // Parse current score and overs
        const [runs, wickets] = score.split('/').map(Number);
        const [currentOver, totalOvers] = overs.split('/');
        const [fullOvers, balls] = currentOver.split('.').map(Number);
        const [totaldeliveries, totalballs] = currentOver.split('.').map(Number);


        // Initialize new values
        let newRuns = runs;
        let newBalls = balls;
        let totaldeliveryballs = totalballs;
        let newinningsBalls = balls;
        let newFullOvers = fullOvers;
        let newWickets = wickets;
        let extraType = null;
        let isWicket = false;
        let isOverCompleted = false;
        // let totalDeliveries = newBalls;
        let Inningsballs = newinningsBalls;
        let totalDelivery = totaldeliveryballs;


        let totalDeliveries = (fullOvers * 6) + balls;

        let displayRuns: string | number | null = null;
        // Update runs and wickets based on the type of delivery
        if (type === 'OUT') {
          isWicket = true;
          newWickets += 1;
          totalDeliveries += 0;
          totalDelivery += 1;
          Inningsballs +=1;  
          displayRuns = 'W';
          // OutType.runsScored = 0;
          
        }else if(type === 'RunOUT'){
          extraType = type;
          newRuns += OutType.runsMade;
          totalDeliveries += 0;
          totalDelivery += 1;
          Inningsballs +=1;  
          isWicket = true;
          newWickets += 1;

          
        
          displayRuns = 'W';
        }  else if(type === 'Run Out (Mankaded)'){
          totalDeliveries += 0;
          totalDelivery += 0;
          isWicket = true;
          newWickets += 1;
          Inningsballs +=0;  
          displayRuns = 'W';
          
        } else if(type === 'RetiredOut'){
          totalDeliveries += 0;
          totalDelivery += 0;
          Inningsballs += 0;  
          isWicket = true;
          newWickets += 1;
          displayRuns = 'RO+W';
    
        } else if(type === 'RetiredHurt'){
          totalDeliveries += 0;
          totalDelivery += 0;
          Inningsballs += 0;  
          isWicket = true;
          // let isRetirdHurt = true;
          displayRuns = 'RH';
          
        } else if (!isNaN(run) && !extraRuns) {
            newRuns += Number(run);
            // totalDeliveries += 1; 
            totalDelivery += 0;
            Inningsballs +=1;  
            displayRuns = run;
        }else if(type === 'BYE'){
            extraType = type;
            newRuns += Number(run);
            totalDeliveries += 0; 
            totalDelivery += 1;
            Inningsballs +=1;  
            displayRuns = extraRuns ? extraRuns : 'BYE';
        } else if(type === 'LB'){
            extraType = type;
            newRuns += Number(run);
            totalDeliveries += 0; 
            totalDelivery += 1;
            Inningsballs +=1;  
            displayRuns = extraRuns ? extraRuns : 'LB';
        } else if (type === 'WD' && extraRuns !== 'WD+W') {
            extraType = type;
            newRuns += 1 + (Number(extraRuns.split('+')[1]));
            totalDeliveries += 0;  
            totalDelivery += 0;
            Inningsballs +=1;  
            displayRuns = extraRuns ? extraRuns : 'WD';
        } else if (type === 'NB' && extraRuns !== 'NB+W') {
            extraType = type;
            newRuns += 1 + (Number(extraRuns.split('+')[1]));
            totalDeliveries += 0;  
            totalDelivery += 0;
            Inningsballs +=1;  
            displayRuns = extraRuns ? extraRuns : 'WD';
        } else if(type === 'B+W' && OutType.dismissalType === 'Run Out'){
          extraType = type;
          newRuns += OutType.runsScored;
          totalDeliveries += 0;  
          totalDelivery += 1;
          isWicket = true;
          newWickets += 1;
          Inningsballs +=1;  
          
          displayRuns = 'B+W';
       } else if(type === 'BYE+W' && OutType.dismissalType === "Stumped" || type === 'BYE+W' &&  OutType.dismissalType === "Hit Wicket"){
        extraType = type;
        newRuns += OutType.runsScored;
        totalDeliveries += 0; 
        totalDelivery += 1;
        isWicket = true;
        newWickets += 1;
        Inningsballs +=1;  
       
        displayRuns = 'B+W';
     } else if(type === 'LB+W' && OutType.dismissalType === "Run Out"){
        extraType = type;
        newRuns += OutType.runsScored;
        totalDeliveries += 0; 
        totalDelivery += 1;
        isWicket = true;
        newWickets += 1;
        Inningsballs +=1;  
       
        displayRuns = 'LB+W';
     } 
        else if(type === 'NB+W' && extraRuns === 'NB+W'){
            extraType = type;
            newRuns += 1+ OutType.runsScored;
            totalDeliveries += 0;  
            totalDelivery += 0;
            // Inningsballs +=1;  
            isWicket = true;
            newWickets += 1;
           
            displayRuns = 'NB+W';
      } else if( type === 'WD+W'  && extraRuns === 'WD+W' && OutType.dismissalType === 'Run Out'){
            extraType = type;
            newRuns += 1+ OutType.runsScored ;
            totalDeliveries += 0;  
            totalDelivery += 0;
            // Inningsballs +=1;  
            isWicket = true;
            newWickets += 1;
           
            displayRuns = 'WD+W';
          }  else if(type === 'WD+W' && extraRuns === 'WD+W' && OutType.dismissalType === "Stumped" || type === 'WD+W' && extraRuns === 'WD+W' && OutType.dismissalType.trim() === "Hit Wicket") {
            extraType = type;
            // newRuns += 1+ OutType.runsScored;
            totalDeliveries += 0;
            totalDelivery += 0;
            // Inningsballs +=1;    
            newWickets += 1;
            isWicket = true;
              
            displayRuns = 'WD+W';
        } 
      
        if (displayRuns !== null) {
          setCurrentRuns(prev => Array.isArray(prev) ? [...prev, displayRuns] : [displayRuns]);
          setDisplayRunsHistory(prev => Array.isArray(prev) ? [...prev, displayRuns] : [displayRuns]);
          setDisplayrun(displayRuns);
        }
    

      // Update ball count (except for wides and no-balls)
      if (type !== 'WD' && type !== 'NB' && type !== 'WD+W' && type !== 'NB+W' && type !== 'Run Out (Mankaded)' && type !== 'RetiredOut' && type !== 'RetiredHurt' ) {
        newBalls += 1;  
        newinningsBalls += 1;
        totalDeliveries += 1; // Increment total deliveries for valid balls
        IncrementBalls(newinningsBalls)
      }

      // to display the innings modal on a ball count change here
    
        let curr_ball = 0;


        // console.log("inningsBalls" , inningsBalls)
        // console.log("TotalOverBalls" , TotalOverBalls)
      //  we have to change here too on a ball count

      console.warn("inningsBalls" , inningsBalls);
      console.warn("TotalOverBalls" , TotalOverBalls);
 
      // console.log("isuperover" , isSuperOver);
      // console.log("isSecondInningsSuperOver" , isSecondInningsSuperOver)
      // console.log("SecondSuperOver" , SecondSuperOver)
      // console.log("SecondSuperOver" , SecondSuperOver)
      // console.log("SecondSuperOverSecondInnings" , SecondSuperOverSecondInnings);

        if(newBalls === 6 ){
          newBalls = 0;
          curr_ball = 6;
          isOverCompleted = true;
          newFullOvers += 1;
          if(inningsBalls !== TotalOverBalls - 1){
            if(!isSuperOver && !isSecondInningsSuperOver && !SecondSuperOver && !SecondSuperOverSecondInnings){
              setIsOverCompletedModalVisible(true);
            }
            setTempOversBowled(prev => prev + 1);
            if ([1, 3, 5, 7].includes(Number(run))) {
              setStrikerOnStrike(prev => !prev);
            }else{
              setStrikerOnStrike(prev => !prev);
            }
              // console.warn('before overComplete')
              SetOverComplete('overcomplete')
          }     
        }

        // Update score and overs
        const newScore = `${newRuns}/${newWickets}`;
        const extractedRuns = newScore.split('/')[0];
        
        const newOvers = `${newFullOvers}.${newBalls}/${totalOvers}`;
        setScore(newScore);
        setOvers(newOvers);

        // Calculate current run rate and projected score
        const totalBalls = newFullOvers * 6 + newBalls;
        const newCrr = totalDeliveries > 0 ? (newRuns / totalDeliveries * 6).toFixed(2) : "0.00";
       const newProjectedScore = totalDeliveries > 0 
        ? `${Math.round(newRuns / totalDeliveries * TotalOverBalls)} (at ${newCrr} RPO)` 
        : "0.00";
        setCrr(newCrr);
        setProjectedScore(newProjectedScore);

        const isvalidrun = [1, 3, 5, 7].includes(Number(OutType.runsScored));


        if (
          // Existing conditions
          (['1', '3', '5', '7'].includes(String(run)) && !(type === 'NB' && ['NB+0', 'NB+2', 'NB+4', 'NB+6', 'NB+8'].includes(extraRuns)) && !(type === 'WD' && ['WD+0', 'WD+2', 'WD+4', 'WD+6', 'WD+8'].includes(extraRuns))) ||
          (type === 'WD' && extraRuns % 2 !== 0 && !['WD+0', 'WD+2', 'WD+4', 'WD+6', 'WD+8', 'WD+W'].includes(extraRuns)) ||
          (type === 'NB' && extraRuns % 2 !== 0 && !['NB+0', 'NB+2', 'NB+4', 'NB+6', 'NB+8' , 'NB+W'].includes(extraRuns) && !OutType.runsScored) ||
          (type === 'BYE' && extraRuns % 2 !== 0 && !['B+0', 'B+2', 'B+4', 'B+6', 'B+8' , 'B+W'].includes(extraRuns)) ||
          (type === 'LB' && extraRuns % 2 !== 0 && !['LB+0', 'LB+2', 'LB+4', 'LB+6', 'LB+8' , 'LB+W'].includes(extraRuns)) ||
          // New conditions
          (OutType.runsScored === 1 || OutType.runsScored === 3 || OutType.runsScored === 5 || OutType.runsScored === 7 ||OutType.runsScored === 9 || (OutType.runsMade % 2 !== 0 && OutType.runsMade !== undefined) || (OutType.runsMade % 2 !== 0 && OutType.runsMade !== undefined))
          // (type === 'NB' && extraRuns === 'NB+W')
        ) {
          setStrikerOnStrike(prev => !prev);
        }
    

         const updateBattingStats = (player: { name?: string; score: any; length?: number; id?: null; }, runsScored: number, isBye: boolean, incrementBalls: boolean, isOutUpdate: boolean = false) => {
          let [currentRuns, currentBalls] = player.score.split('(');
          currentRuns = Number.isNaN(currentRuns) ? 0 : currentRuns;
          runsScored = Number.isNaN(runsScored) ? 0 : runsScored;

          const newRuns = isBye ? Number(currentRuns) : Number(currentRuns) + Number(runsScored); 
          const newBalls = (!isOutUpdate && incrementBalls) ? Number(currentBalls.slice(0, -1)) + 1 : Number(currentBalls.slice(0, -1));
          
          const newStrikeRate = newBalls > 0 ? ((newRuns / newBalls) * 100).toFixed(2) : 0.00;
          
          return {
            ...player,
            score: `${newRuns}(${newBalls})`,
            ballsFaced: newBalls,
            strikeRate: newStrikeRate,
            oddScore: newRuns,
          };
        };
        
          let playerId = ''; // Declare at the top
       
         // handle normal run out separately
          if (type === 'RunOUT' && OutType) {
            const { runsMade, strikerOrNonstriker, batsmenCrossed, newBatsman } = OutType;

            let runsToAdd = runsMade ? runsMade : 0 || 0;
            let updatedStriker = { ...striker };
            let updatedNonStriker = { ...nonStriker };

            // Update score for the striker or nonstriker based on who was on strike
            if (strikerOnStrike) {
                updatedStriker = {
                    ...striker,
                    score: `${parseInt(striker.score.split('(')[0]) + runsToAdd}(${parseInt(striker.score.split('(')[1].replace(')', '')) + 1})`,
                };
            } else {
                updatedNonStriker = {
                    ...nonStriker,
                    score: `${parseInt(nonStriker.score.split('(')[0]) + runsToAdd}(${parseInt(nonStriker.score.split('(')[1].replace(')', '')) + 1})`,
                };
            }

            // Assign the new batsman to either striker or nonstriker
            if (strikerOrNonstriker === 'Striker' && newBatsman.id) {              
                const retiredData = await getRetiredPlayerData(newBatsman.id , id);

                if(retiredData?.success && retiredData?.data){
                  const hisprevscore = parseInt(retiredData?.data.score) || 0;
                  const hisprevballs = parseInt(retiredData?.data.balls_faced, 10) || 0;

                  updatedStriker = { ...newBatsman, score: `${hisprevscore}(${hisprevballs})`, ballsFaced: hisprevballs };
                } else{
                  updatedStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
                }

            } else if(strikerOrNonstriker !== 'Striker' && newBatsman.id) {
                const retiredData = await getRetiredPlayerData(newBatsman.id , id);

                if( retiredData?.success && retiredData?.data){
                  const hisprevscore = parseInt(retiredData?.data.score) || 0;
                  const hisprevballs = parseInt(retiredData?.data.balls_faced, 10) || 0;
                  updatedNonStriker = { ...newBatsman, score: `${hisprevscore}(${hisprevballs})`, ballsFaced: hisprevballs };
                } else{
                  updatedNonStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
                }
            }

            setStriker(updatedStriker);
            setNonStriker(updatedNonStriker);

            // Handle switching the striker based on runs and crossing
            if (batsmenCrossed && runsToAdd % 2 !== 0) { // valid
              // console.warn("batsmenCrossed" , batsmenCrossed)
              // console.warn("runsToAdd % 2 != " , runsToAdd)
                // Odd runs with crossing: striker remains same, nonstriker becomes new batsman
                if (totalDeliveries % 6 === 0) {
                    setStrikerOnStrike(prev => !prev);
                } else {
                    setStrikerOnStrike(prev => !prev); // Striker and nonstriker switch
                }
            } else if (batsmenCrossed && runsToAdd % 2 === 0) { // valid
              // console.warn("batsmenCrossed" , batsmenCrossed)
              // console.warn("runsToAdd % 2 = " , runsToAdd)
                if (totalDeliveries % 6 === 0) {
                    // setStrikerOnStrike(prev => prev); 
                    setStrikerOnStrike(prev => !prev); 
                } else {
                    setStrikerOnStrike(prev => !prev); 
                }
            } else if(!batsmenCrossed && runsToAdd % 2 !== 0){ //valid
              // console.warn("batsmenCrossed !=" , batsmenCrossed)
              // console.warn("runsToAdd % 2 " , runsToAdd)
              // console.warn("totalDeliveriesrunstoaddd" , totalDeliveries)
                  // if (totalDeliveries % 6 === 0) {
                    setStrikerOnStrike(prev => prev);
                // } else {
                  //  setStrikerOnStrike(prev => prev);
                // }

            }else if(!batsmenCrossed && runsToAdd % 2 === 0){
              // console.warn("batsmenCrossed !" , batsmenCrossed)
              // console.warn("runsToAdd % 2 == " , runsToAdd)
                if (totalDeliveries % 6 === 0) {
                  setStrikerOnStrike(prev => prev); 
                  // setStrikerOnStrike(prev => !prev); 
              } else {
                  setStrikerOnStrike(prev => prev); 
              }
            }
          }
          


         // Handle wide ball and no ball and by ball run out separetly

         if (
          (type === 'WD+W' || type === 'NB+W' || type === 'B+W' || type === "LB+W") && 
          !(OutType.dismissalType === "Stumped" || OutType.dismissalType === "Hit Wicket")
        ) {
          const runsToAdd = OutType.runsScored || 0;
          const strikerOrNonStrikerFromOutType = OutType.strikerOrNonstriker;
          const batsmenCrossedFromOutType = OutType.batsmenCrossed;
          const newBatsman = OutType.newBatsman;
          const batsmanHitBall = OutType.batsmanHitBall; // Ensure this is passed in OutType.
        
          let updatedStriker = { ...striker };
          let updatedNonStriker = { ...nonStriker };
        
          if (type === 'NB+W' && batsmanHitBall) {
            // Add runs and ball count only if the batsman hit the ball.
            if (strikerOnStrike) {
              updatedStriker = {
                ...striker,
                score: `${parseInt(striker.score.split('(')[0]) + runsToAdd}(${parseInt(striker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            } else {
              updatedNonStriker = {
                ...nonStriker,
                score: `${parseInt(nonStriker.score.split('(')[0]) + runsToAdd}(${parseInt(nonStriker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            }
          } 
          else if (type === 'B+W') {
            // Only add balls for B+W, not runs.
            if (strikerOnStrike) {
              updatedStriker = {
                ...striker,
                score: `${parseInt(striker.score.split('(')[0])}(${parseInt(striker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            } else {
              updatedNonStriker = {
                ...nonStriker,
                score: `${parseInt(nonStriker.score.split('(')[0])}(${parseInt(nonStriker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            }
          }
          else if (type === 'LB+W') {
            // Only add balls for LB+W
            if (strikerOnStrike) {
              updatedStriker = {
                ...striker,
                score: `${parseInt(striker.score.split('(')[0])}(${parseInt(striker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            } else {
              updatedNonStriker = {
                ...nonStriker,
                score: `${parseInt(nonStriker.score.split('(')[0])}(${parseInt(nonStriker.score.split('(')[1].replace(')', '')) + 1})`,
              };
            }
          }
        
          // Handle WD+W case separately: No runs or balls are added to the batsman.
          if (type === 'WD+W') {
            updatedStriker = { ...striker };
            updatedNonStriker = { ...nonStriker };
          }
        
          console.log("FULLOUTTYPE", OutType);
        
          // Handle new batsman logic
          if (strikerOrNonStrikerFromOutType === 'Striker') {
            // updatedStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
            const retiredData = await getRetiredPlayerData(newBatsman.id , id);
              if( retiredData?.success && retiredData?.data ){
                const hisprevscore = parseInt(retiredData?.data.score) || 0;
                const hisprevballs = parseInt(retiredData?.data.balls_faced, 10) || 0;

                updatedStriker = { ...newBatsman, score: `${hisprevscore}(${hisprevballs})`, ballsFaced: hisprevballs };
              } else{
                updatedStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
              }

          } else if(strikerOrNonStrikerFromOutType !== 'Striker') {
            // updatedNonStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
            const retiredData = await getRetiredPlayerData(newBatsman.id , id);

              if( retiredData?.success && retiredData?.data ){
                const hisprevscore = parseInt(retiredData?.data.score) || 0;
                const hisprevballs = parseInt(retiredData?.data.balls_faced, 10) || 0;
                updatedNonStriker = { ...newBatsman, score: `${hisprevscore}(${hisprevballs})`, ballsFaced: hisprevballs };
              } else{
                updatedNonStriker = { ...newBatsman, score: '0(0)', ballsFaced: 0 };
              }
          }
        
          setStriker(updatedStriker);
          setNonStriker(updatedNonStriker);
        
            // Handle switching the striker based on runs and crossing
            if (batsmenCrossedFromOutType && runsToAdd % 2 !== 0) {
                // Odd runs with crossing: striker remains same, nonstriker becomes new batsman
                if (totalDeliveries % 6 === 0) {
                    setStrikerOnStrike(prev => !prev);
                } else {
                    setStrikerOnStrike(prev => !prev); // Striker and nonstriker switch
                }
            } else if (batsmenCrossedFromOutType && runsToAdd % 2 === 0) {
                if (totalDeliveries % 6 === 0) {
                    setStrikerOnStrike(prev => !prev); 
                } else {
                    setStrikerOnStrike(prev => !prev); 
                }
            } else if(!batsmenCrossedFromOutType && runsToAdd % 2 !== 0){
                  // if (totalDeliveries % 6 === 0) {
                    setStrikerOnStrike(prev => prev);
                // } else {
                  setStrikerOnStrike(prev => !prev);
                // }

            }else if(!batsmenCrossedFromOutType && runsToAdd % 2 === 0){
                if (totalDeliveries % 6 === 0) {
                  setStrikerOnStrike(prev => prev); 
              } else {
                  setStrikerOnStrike(prev => prev); 
              }
            }
        }
        
        

         // handle run and ball to be added to a batsman

         if (!['WD', 'RetiredHurt', 'RetiredOut' , 'RunOUT' , 'Run Out (Mankaded)' , 'WD+W' , 'NB+W' , 'B+W'].includes(type)) {
            let runsToAdd = 0;
            let incrementBalls = true; // Default to true for handling 'BYE'
            let isOutUpdate: boolean = false;

            // Check if extraRuns is not 'NB+W'
            if ( (extraRuns === 'NB+W' && OutType.batsmanHitBall === true )  ) {
              runsToAdd = OutType.runsScored;
            } 
            else if ( ['NB' , 'NB+W'].includes(type) &&
              batsmanHitBall === false &&
              ['NB+1', 'NB+2', 'NB+3', 'NB+4', 'NB+5', 'NB+6', 'NB+7', 'NB+8', 'NB+0'].includes(extraRuns)
            ) {
              runsToAdd = 0;
              incrementBalls = true; //added true can change to false
            } else if (type !== 'BYE') { 
              runsToAdd = Number(run);
            }

            // Handle non-bowled runs (No-ball scenarios)
            
            if (
              typeof extraRuns === 'string' && 
              extraRuns.startsWith('NB') && 
              extraRuns !== 'NB+W' && ['NB+1' , 'NB+2' , 'NB+3' , 'NB+4' , 'NB+5' , 'NB+6' , 'NB+8' , 'NB+7'].includes(extraRuns) &&
              batsmanHitBall === true
            ) {
              const nbRuns = Number(extraRuns.split('+')[1]);
              runsToAdd = nbRuns;
              incrementBalls = true; // Increment balls on no-ball for batsman
            }

            // Update stats for the 'OUT' scenario
            if (type === 'OUT' && isNaN(run)) {
              incrementBalls = true;
              isOutUpdate = true
            }
           
            // Special case for extra runs 'NB+W' or 'WD+W'
            if (extraRuns === 'NB+W' || extraRuns === 'WD+W') {
              incrementBalls = false; // Do not increment balls
              isOutUpdate = false;
            }

            // Avoid updating if extraRuns is 'NB+0'
            // if (extraRuns !== 'NB+0') {
              const playerId = strikerOnStrike ? striker?.id : nonStriker?.id;
              const targetPlayer = strikerOnStrike ? setStriker : setNonStriker;

              // **BYE case: increment balls but don't update runs**
              if (type === 'BYE') {
                incrementBalls = true;
                runsToAdd = 0; // Do not add runs for 'BYE'
              }

              // **Leg Bye case: increment balls but don't update runs**
              if (type === 'LB') {
                incrementBalls = true;
                runsToAdd = 0; // Do not add runs for 'LB'
              }

              if(type === 'LB+W') {
                incrementBalls = false;
                runsToAdd = 0; // Do not add runs for 'LB'
              }

              // Update batting stats with the computed runsToAdd
              targetPlayer(prev => updateBattingStats(prev, runsToAdd, false, incrementBalls, isOutUpdate));
       }


        // // Update bowler's stats
        
        // setBowler(prev => {
        //   const [bowlerOvers, maidens, runsGiven, wickets] = prev.figures.split('-').map(Number);
        
        //   // Calculate valid balls: only count if not a wide or no-ball.
        //   const isValidBall = (type !== 'WD' && type !== 'NB' &&  type !== 'NB+W' && type !== 'WD+W' && type !== 'Run Out (Mankaded)' && type !== 'RetiredOut' && type !== 'RetiredHurt' ) ? 1 : 0;
        
        //   // Update wide ball count separately.
        //   let wideBallCount = prev.wideBalls || 0;
        //   if (type === 'WD' || type === 'NB') {
        //     wideBallCount += 1;
        //   }
        
        //   // Calculate valid balls delivered and update overs
        //   let bowlerBalls = (bowlerOvers % 1) * 10 + isValidBall; // fractional part of overs
        //   let newBowlerOvers = bowlerOvers;
        
        //   if (bowlerBalls >= 6) {
        //     newBowlerOvers = Math.floor(bowlerOvers) + 1;
        //     bowlerBalls = 0; // reset valid ball count for the next over
        //   } else {
        //     newBowlerOvers = Math.floor(bowlerOvers) + (bowlerBalls / 10);
        //   }
        
        //   // Calculate total balls bowled (including extras)
        //   const totalBallsBowled = (Math.floor(bowlerOvers) * 6) + bowlerBalls + wideBallCount; 
        
        //   // Calculate new runs given
        //   let newRunsGiven = runsGiven;
        //   let runsInCurrentOver = 0; // Track runs in the current over

        //   console.log("thebyetyoe" , type)
        
        //   if (type !== 'OUT' && type !== 'Run Out (Mankaded)' && type !== 'RetiredOut' && type !== 'RetiredHurt' && type !== 'BYE' && type !== 'BYE+W') {
        //     if (type === 'WD') {
        //       const extraRunsValue = Number(extraRuns.split('+')[1]) || 0;
        //       newRunsGiven += 1 + extraRunsValue;
        //       runsInCurrentOver += 1 + extraRunsValue;
        //     } else if (type === 'RunOUT') {
        //       newRunsGiven += OutType.runsMade;
        //       runsInCurrentOver += OutType.runsMade;
        //     } else if (type === 'NB' && extraRuns !== 'NB+W') {
        //       const extraRunsValue = Number(extraRuns.split('+')[1]) || 0;
        //       newRunsGiven += 1 + extraRunsValue;
        //       runsInCurrentOver += 1 + extraRunsValue;
        //     } else if (type === 'NB+W' && extraRuns === 'NB+W') {
        //       newRunsGiven += 1 + OutType.runsScored;
        //       runsInCurrentOver += 1 + OutType.runsScored;
        //     } else if (type === 'WD+W') {
        //       newRunsGiven += 1 + OutType.runsScored;
        //       runsInCurrentOver += 1 + OutType.runsScored;
        //     }else {
        //       newRunsGiven += Number(run);
        //       runsInCurrentOver += Number(run);
        //     }
        //   }
        
        //   // Update wickets
        //   const newWickets = wickets + (type === 'OUT' ? 1 : 0) + 
        //     ((OutType.dismissalType === 'Stumped' || OutType.dismissalType === 'Hit Wicket') ? 1 : 0);
        
        //   // Economy rate
        //   const totalOversBowled = totalBallsBowled > 0 ? totalBallsBowled / 6 : 0;
        //   const newEconomyRate = totalOversBowled > 0 ? (newRunsGiven / totalOversBowled).toFixed(2) : "0.00";
        //   const validBallCount = curr_ball == 0 ? newBalls : curr_ball + (oversBowled * 6);

        //   // Check if it's a maiden over (no runs in the current over)
        //   let newMaidenOvers = maidens;
        //   if (validBallCount === 6 && runsInCurrentOver === 0 && isValidBall) {
        //     newMaidenOvers += 1; // Increment maiden overs
        //   } 


        //   return {
        //     ...prev,
        //     figures: `${newBowlerOvers.toFixed(1)}-${newMaidenOvers}-${newRunsGiven}-${newWickets}`,
        //     economyRate: newEconomyRate,
        //     noBalls: type === 'NB' ? (prev.noBalls || 0) + 1 : (prev.noBalls || 0),
        //     wideBalls: type === 'WD' ? (prev.wideBalls || 0) + 1 : (prev.wideBalls || 0),
        //     extrasBowled: (type === 'WD' || type === 'NB') ? 
        //       ((prev.extrasBowled || 0) + 1 + (type === 'WD' ? (Number(extraRuns) || 0) : Number(run))) : 
        //       (prev.extrasBowled || 0),
        //     oversBowled: newBowlerOvers,
        //   };
        // });
        
        setBowler(prev => {
          const [bowlerOvers, maidens, runsGiven, wickets] = prev.figures.split('-').map(Number);
                
          // Calculate valid balls: only count if not a wide or no-ball
          const isValidBall = (type !== 'WD' && type !== 'NB' && type !== 'NB+W' && type !== 'WD+W' &&
                               type !== 'Run Out (Mankaded)' && type !== 'RetiredOut' && type !== 'RetiredHurt') ? 1 : 0;
        
          console.warn("type" , type);
          console.warn("isValidBall" , isValidBall);
          console.warn("batsmanHitBall" , batsmanHitBall);
          console.warn("fullouttype" , OutType)
          // Calculate balls in current over
          let bowlerBalls = (bowlerOvers % 1) * 10 + isValidBall;
          let newBowlerOvers = bowlerOvers;
        
          // Track runs in the current over
          let runsInCurrentOver = prev.currentOverRuns || 0;
        
          // Add runs to the current over based on delivery type
          if (type === 'WD' || type === 'WD+W') {
            // Wide ball: 1 run penalty + any additional runs
            const extraRunsValue = Number(extraRuns.split('+')[1]) || 0;
            runsInCurrentOver += 1 + extraRunsValue;
          } else if ((type === 'NB' && batsmanHitBall === true) || (type === 'NB+W' && OutType?.batsmanHitBall === true)) {
            // No ball: 1 run penalty + runs scored
            let extrarunsConceded = (type === 'NB' && batsmanHitBall === true) ? extraRuns : OutType?.runsScored ;
            if(type === 'NB' && batsmanHitBall === true){
              const extraRunsValue = Number(extrarunsConceded.split('+')[1]) || 0;
              runsInCurrentOver += 1 + extraRunsValue;
            }else{
              const extraRunsValue = Number(extrarunsConceded) || 0;
              runsInCurrentOver += 1 + extraRunsValue;
            }
           
          } else if((type === 'NB' && batsmanHitBall === false) || (type === 'NB+W' && OutType?.batsmanHitBall === false)){
            runsInCurrentOver += 1;
          }else if (type === 'RunOUT') {
            // Run out: Add any runs completed before the run out
            runsInCurrentOver += OutType.runsMade;
          } else if (type === 'BYE' || type === 'BYE+W') {
            // Byes count for maiden over calculation
            runsInCurrentOver += Number(run);
          } else if (type !== 'OUT' && type !== 'Run Out (Mankaded)' && 
                     type !== 'RetiredOut' && type !== 'RetiredHurt' && type !== 'NB' && type !== 'NB+W') {
            // Normal delivery with runs
            runsInCurrentOver += Number(run);
          }
        
          // Calculate if the over is complete
          let newMaidenOvers = maidens;
          const isOverComplete = bowlerBalls >= 6;
        
          if (isOverComplete) {
            // If over is complete, check if it's a maiden
            if (runsInCurrentOver === 0) {
              newMaidenOvers += 1;
            }
            // Reset for next over
            runsInCurrentOver = 0;
            newBowlerOvers = Math.floor(bowlerOvers) + 1;
            bowlerBalls = 0;
          } else {
            newBowlerOvers = Math.floor(bowlerOvers) + (bowlerBalls / 10);
          }
        
          // Calculate new total runs given
          let newRunsGiven = runsGiven;
          if (type === 'WD' || type === 'WD+W') {
            const extraRunsValue = Number(extraRuns.split('+')[1]) || 0;
            newRunsGiven += 1 + extraRunsValue;

          } else if ((type === 'NB' && batsmanHitBall === true) || (type === 'NB+W' && OutType?.batsmanHitBall === true)) {
          
            let extrarunsConceded = (type === 'NB' && batsmanHitBall === true) ? extraRuns : OutType?.runsScored ;

            if(type === 'NB' && batsmanHitBall === true){
              const extraRunsValue = Number(extrarunsConceded.split('+')[1]) || 0;
              newRunsGiven += 1 + extraRunsValue;
            }else{
              const extraRunsValue = Number(extrarunsConceded) || 0;
              newRunsGiven += 1 + extraRunsValue;
            }

          } else if((type === 'NB' && batsmanHitBall === false) || (type === 'NB+W' && OutType?.batsmanHitBall === false)){
            newRunsGiven += 1;
          } else if (type === 'RunOUT') {
            newRunsGiven += OutType.runsMade;
          } else if (type !== 'BYE' && type !== 'BYE+W' && 
                     type !== 'OUT' && type !== 'Run Out (Mankaded)' && 
                     type !== 'RetiredOut' && type !== 'RetiredHurt' && (type !== 'NB' && !batsmanHitBall ) && (type !== 'NB+W' && OutType?.batsmanHitBall !== false)) {
            newRunsGiven += Number(run);
          }
        
          // Calculate wickets
          const newWickets = wickets + (type === 'OUT' ? 1 : 0) +
            ((OutType.dismissalType === 'Stumped' || OutType.dismissalType === 'Hit Wicket') ? 1 : 0);
        
          // Calculate economy rate
          const totalBallsBowled = (Math.floor(bowlerOvers) * 6) + bowlerBalls + (prev.wideBalls || 0);
          const totalOversBowled = totalBallsBowled > 0 ? totalBallsBowled / 6 : 0;
          const newEconomyRate = totalOversBowled > 0 ? (newRunsGiven / totalOversBowled).toFixed(2) : "0.00";
        
          return {
            ...prev,
            figures: `${newBowlerOvers.toFixed(1)}-${newMaidenOvers}-${newRunsGiven}-${newWickets}`,
            economyRate: newEconomyRate,
            noBalls: type === 'NB' ? (prev.noBalls || 0) + 1 : (prev.noBalls || 0),
            wideBalls: type === 'WD' ? (prev.wideBalls || 0) + 1 : (prev.wideBalls || 0),
            extrasBowled: (type === 'WD' || type === 'NB') ?
              ((prev.extrasBowled || 0) + 1 + (type === 'WD' ? (Number(extraRuns) || 0) : Number(run))) :
              (prev.extrasBowled || 0),
            oversBowled: newBowlerOvers,
            currentOverRuns: runsInCurrentOver, // Track runs in current over
          };
        });
        

        const dismissaldetail = OutType.dismissalType ;
        const runscored = OutType.runsScored;
        const RunoutBatsmanId = OutType.selectedBatsmanId;
        
        
        // console.log('OutTypeteeeeeeeeeeeeee' ,  OutType);

        console.warn('oversBowled => ', oversBowled);
        console.warn('curr_ball => ', curr_ball);
        console.warn('newBalls => ', newBalls);
        const totalBallsBowled = (oversBowled * 6) +  curr_ball == 0 ? newBalls : curr_ball; 
        const validBallCount = curr_ball == 0 ? newBalls : curr_ball + (oversBowled * 6);
        const fielderId = OutType.fielder?.id || OutType.keeper?.id || WicketData?.selectedKeeperid || null;
        const throwingEndId =OutType.throwingEnd ? OutType.throwingEnd.id : null;
        const RetiredOrRunoutplayer = OutType?.runOutPlayer ? OutType.runOutPlayer.id : null;
        // const Runoutplayer = OutType?.runOutPlayer ? OutType?.runOutPlayer.id : null ;

          if(OutType.dismissalType){
            setSelectedOutType(OutType.dismissalType)
          }

          if (run === '4') {
            setTotalFours(prevTotalFours => prevTotalFours + 1); 
          } else if (run === '6') {
            setTotalSixes(prevTotalSixes => prevTotalSixes + 1); 
          }

        const newBallData: BallData = {
          match_id: id,
          over_number: newFullOvers || 0,  
          ball_number: totalBallsBowled || 0,  
          valid_ball_count: validBallCount || 0,  
          is_one: run === '1' ? 1 : 0,
          is_two: run === '2' ? 1 : 0,
          is_three: run === '3' ? 1 : 0,
          is_four: run === '4' ? 1 : 0,
          is_five: run === '5' ? 1 : 0,
          is_six: run === '6' ? 1 : 0,
          other_runs: type === 'MR' ? Number(run) : 0, 
          bye_runs: type === 'BYE' || type === 'LB' ? Number(run) : 0,  
          fielder_id: fielderId ?? null,  
          throwingEndId: throwingEndId ?? null ,
          total_runs: !isNaN(run) ? Number(run) : 0, 
          is_over_completed: isOverCompleted ? 1 : 0, 
          extra_type: extraRuns ? extraRuns : '',  
          is_wicket: isWicket ? 1 : 0 ?? null,  
          wicket_type: type ?? selectedOutType ?? null,
          batter_is_out: isWicket ? 1 : 0,  
          total_runs_ball_by_ball : !isNaN(run) ? Number(run) : 0, 
          ball_faced_player_id: playerId ? playerId : strikerOnStrike ? striker?.id : nonStriker?.id,  
          RunOUtbatsmen_runscored : OutType.runsScored  || OutType.runsMade || 0,
          RunoutBatsmanId : RunoutBatsmanId,
          // dimissalDetail : selectedOutType ?? OutType.dismissalType ?? null,
          dimissalDetail : selectedOutType ?? OutType.dismissalType ?? null,
          batsmanHitBall : batsmanHitBall ,
          newWickets : newWickets ,
          dismissedPlayer : dismissedPlayer ,
          totalScore : extractedRuns ,
          retiredoutplayer : RetiredOrRunoutplayer ,
          runOutPlayer : OutType?.runOutPlayer ?? [],
          strikerOrNonstriker : OutType.strikerOrNonstriker,
          Dismissedplayeroutype : OutType? OutType : null,
      };

        setNewBallData(newBallData ); 
        setBallData(prevData => [...prevData, newBallData]);

        console.warn('addRun completed');
        
      }, [score, overs, striker,striker.ballsFaced, nonStriker.ballsFaced, nonStriker, bowler, id, details?.fielder, oversBowled, battingTeamID, bowlingTeamID, selectedOutType ,strikerOnStrike , Wickets]);

      useEffect(() => {
        // const webSocket:any = io(SOCKET_URL, {
        //   withCredentials: true, // Include credentials if necessary
        //   transports: ['websocket'],
        // });
        const webSocket = initiateSocket();
        webSocket.on('connect', () => {
          console.warn('Socket connected from run score');
          setSocket(webSocket);
        });

        return () => {
          webSocket.disconnect();
        }
      }, []);

      // useEffect(() => {
      //   if(striker.id && nonStriker.id &&  bowler.id) {
      //     const playersData =  {
      //       matchId: id,
      //       battingTeamId: battingTeamID,
      //       bowlingTeamId: bowlingTeamID,
      //       strikerId: striker.id,
      //       nonStrikerId: nonStriker.id,
      //       bowlerId: bowler.id,
      //       currentInnings: currentInnings,
      //     }
      //     if(socket){
      //       updateMatchPlayers(playersData).then((res:any) => {
      //         socket?.emit(`update-players`,res);
      //       });
      //     }
      //   }
      // }, [striker.id, nonStriker.id, bowler.id]);

        const saveData = async (ignoreApi = false) => {
          console.warn('before saveData => ', newBallData, ' \n undoing => ', isUndoing, ' \n lastSavedBall => ', lastSavedBallData)
          if (
            newBallData && 
            !isUndoing 
            // &&
            // (
            //   !lastSavedBallData || 
            //   lastSavedBallData.ball_number !== newBallData.ball_number || 
            //   (newBallData.extra_type && 
            //    (newBallData.extra_type.startsWith('WD+') || newBallData.extra_type.startsWith('NB+'))  || newBallData.wicket_type == 'Run Out (Mankaded)' ||
            //    ['WD', 'NB'].includes(newBallData.type) || ['RetiredHurt' , 'RetiredOut'].includes(newBallData?.wicket_type)) 
            // )
          ) 
          {
            
            const ballFacedPlayerId = newBallData.ball_faced_player_id;
            const currentBatter = (ballFacedPlayerId === striker?.id) ? striker : nonStriker;
            const isOut = newBallData.is_wicket;
            const RunOutBatsmanScore = newBallData.RunOUtbatsmen_runscored;
            const RunOutBatsmanID = newBallData.RunoutBatsmanId;
            const DismissalDetailname = newBallData.dimissalDetail;
            const totalBallBowled = newBallData.ball_number + (bowler.wideBalls || 0) + (bowler.noBalls || 0);
            const retiredoutplayer = newBallData.retiredoutplayer ;

            const fielderId = newBallData.fielder_id || null;
            const throwingEndId = newBallData.throwingEndId || null; 
            const Wickets = newBallData.newWickets; 
            const TotalExtras = newBallData.extra_type;
            const secondInningsScore = parseInt(score.toString().split('/')[0], 10);
            const secondInningsWickets = parseInt(score.toString().split('/')[1], 10);
            const secondInningTeamName = battingTeam;
            const secondInningTeamID = battingTeamID;
            const TotalScores = newBallData.totalScore ;
            const currentOvers = overs.split('/')[0];

            setWicket(Wickets);
            SetExtras(TotalExtras);

            let totalballsundo = ballnumberforundo ;
            totalballsundo += 1 ;
            setBallnumberforundo(totalballsundo);

            // console.warn("ballnumberforundo" , totalballsundo);

            const updatedNewBallData = {
              ...newBallData,
              batting_team_id: battingTeamID || 0,
              bowling_team_id: bowlingTeamID || 0,
              bowler_id: bowler?.id || 0,
              striker_id: striker?.id ?? Fulldetails?.runOutPlayer?.id,
              non_striker_id: nonStriker?.id ?? Fulldetails?.runOutPlayer?.id,  
              // score: isNaN(currentBatter?.oddScore) ? RunOutBatsmanScore : currentBatter?.oddScore ?? 0,
              score: isNaN(currentBatter?.oddScore) || currentBatter?.oddScore === undefined ? 0  : currentBatter?.oddScore ??  0,
              strike_rate: isNaN(currentBatter?.strikeRate) ? 0 : currentBatter?.strikeRate,
              batter_balls_faced: currentBatter?.ballsFaced ?? 0,
              bowler_overs_bowled: bowler?.figures?.split('-')[0] || '0',
              bowler_maiden_overs: bowler?.figures?.split('-')[1] || '0',
              bowling_runs_conceded: bowler?.figures?.split('-')[2] || '0',
              bowling_wickets_taken: bowler?.figures?.split('-')[3] || '0',
              bowler_economy_rate: bowler?.economyRate ?? 0,
              no_balls: bowler?.noBalls || 0,
              bowler_wide_balls: bowler?.wideBalls || 0,
              extras_bowled: bowler?.extrasBowled || 0,
              dismissal_type: isOut === 1 && DismissalDetailname ? DismissalDetailname : selectedOutType ?? null,
              fielder_id: isOut === 1 ? fielderId : null,
              directHit: isOut === 1 && details?.directHit === true ? 1 : 0,
              bowled: isOut === 1 && selectedOutType === 'Bowled' ? bowler?.id : null,
              fielding_catches: isOut === 1 && selectedOutType === 'Caught' ? fielderId : null,
              fielding_caught_behind: isOut === 1 && selectedOutType === 'Caught Behind' ? fielderId : null,
              fielding_caught_and_bowled: isOut === 1 && selectedOutType === 'Caught & Bowled' ? bowler?.id : null,
              fielding_run_outs: isOut === 1 && selectedOutType === 'Run Out' ? fielderId : null,
              fielding_stumps: isOut === 1 && selectedOutType === 'Stumped' ? fielderId : null,
              retired_hurt: isOut === 1 && selectedOutType === 'Retired Hurt' ? currentBatter?.id : null,
              fielding_mankaded: isOut === 1 && selectedOutType === 'Run Out (Mankaded)' ? bowler?.id  : null,
              hit_wicket: isOut === 1 && selectedOutType === 'Hit Wicket' ? bowler?.id : null,
              retired_out: isOut === 1 && selectedOutType === 'Retired Out' ? currentBatter?.id : null,
              RunOutBatsmanScore: RunOutBatsmanScore?? 0,
              RunOutBatsmanID: RunOutBatsmanID,
              ProjectedScore: projectedScore,
              current_run_rate: crr,
              ball_number: totalBallBowled,
              throwingEndId :throwingEndId,
              current_innings: currentInnings,
              strikerOnStrike : strikerOnStrike ,
              displayRunVal : displayRunVal,
              totalscore : TotalScores, 
              currentovers : currentOvers ,
              retiredoutplayer : retiredoutplayer, 
              striker : striker ,
              nonstriker :nonStriker ,
              payload_size: JSON.stringify(newBallData).length , 
              ballnumberforundo: ballnumberforundo , 
            };
      

            if (
              isOut === 1 &&
              (selectedOutType === 'Caught' ||
                selectedOutType === 'Caught Behind' ||
                selectedOutType === 'Run Out' ||
                selectedOutType === 'Stumped' ||
                selectedOutType === 'Run Out (Mankaded)') &&
              updatedNewBallData.directHit === 0
            ) {
              updatedNewBallData.throwingEndId = isOut === 1 && throwingEndId || null;
            }
            const currBallData = { score, overs, striker: { ...striker }, nonStriker: { ...nonStriker }, bowler: { ...bowler }, currentRuns: [...currentRuns], ballData: [...ballData], crr, projectedScore, strikerOnStrike, inningsBalls, Wickets , totalFours , totalSixes, inningsCompleted: '',
              OverComplete ,
              isInnnigsCompleteModalVisible,
              isOverCompletedModalVisible,
              runsNeeded, battingTeam, bowlingTeam, MaxOvers, oversLeft,
              isSecondInnings,
              isSuperOver,
              isSecondInningsSuperOver,
              SuperOver,
              SecondSuperOver,
              SecondSuperOverSecondInnings,
              secondInning,
              currentInnings,
              battingTeamID,bowlingTeamID,
              ballByBallId,
            };
    
           
            
            let winning = '';
            let winDetails = '';
            let winningTeamId = null;
            let isTied = false;

            console.log('inningsBalls form add run' , inningsBalls);
            console.log('TotalOverBalls form add run' , TotalOverBalls);
            console.log("secondInningsScore" , secondInningsScore);
            console.log("dlsTarget" , dlsTarget);
            const drawTarget = parseInt(dlsTarget) - 1;
            console.log("drawTarget" , drawTarget)


            if ((!isSecondInnings && inningsBalls === TotalOverBalls)) {
                saveFirstInningsDetails('firstinning');
                setIsInningsCompletedModalVisible(true);
                setReplaceBatsmanModalVisible(false);
                setInningsComplete('firstinningsdone');
                currBallData.inningsCompleted = 'firstinningdone';
               

            } else if ((secondInning === 1 || isSecondInnings) && !isSuperOver && !SecondSuperOver) {
              const targetToCheck = isDls ? parseInt(dlsTarget) : FirstInningsData.total_runs + 1;
              console.warn("targetToCheck" , targetToCheck);
              const drawTarget = parseInt(dlsTarget) - 1;

                if (secondInningsScore > 0 && secondInningsScore >= targetToCheck) {
                    winning = secondInningTeamName;
                    const oversParts = overs.toString().split('/')[0].split('.');
                    const fullOvers = parseInt(oversParts[0], 10); 
                    const balls = parseInt(oversParts[1], 10);     
                    const WinningTeamoversFaced = fullOvers + (balls / 6);

                    const matchOutcome = {
                      WinningTeamScore: secondInningsScore,
                      LosingTeamScore: FirstInningsData.total_runs,
                      winningTeamId: secondInningTeamID,
                      losingTeamId: FirstInningsData.team_id,
                      winningTeamRunrate: crr,
                      losingTeamRunrate: FirstInningsData.run_rate,
                      WinningTeamOversFaced: WinningTeamoversFaced,
                      LosingTeamOversFaced: FirstInningsData.overs_faced,
                      teamAID: ''  ,
                      teamBID : '' ,
                      isSuperOver : '' ,
                      SecondSuperOver : '' ,
                      eachTwoPoints : '' ,
                  };

                    const wicketsRemaining = maxWickets  - secondInningsWickets;
                    winDetails = `Won by ${wicketsRemaining} wickets`;
                    let Dls = '';
                    if (isDlsVisible) {
                        Dls = 'In (DLS)';
                    } else {
                        Dls = '';
                    }
                    const matchDetails = `${winning} won by ${wicketsRemaining} wickets ${Dls}`;
                    setWinningTeam(winning);
                    setMatchDetails(matchDetails);

                    updateEndmatchDetail(id , matchDetails);
                    setIsInningsCompletedModalVisible(true);
                    setInningsComplete('matchcompleted');
                    currBallData.inningsCompleted = 'matchcompleted';
                    setMatchOutCome(matchOutcome);
                    saveSecondInningsDetails('secondinning' , matchOutcome);
                   

                }
                //  else if ((secondInningsScore === FirstInningsData.total_runs && inningsBalls === TotalOverBalls && !isSuperOver) || (secondInningsScore === FirstInningsData.total_runs &&  Wickets === 10 && !isSuperOver)) {
                  else if (
                    ((secondInningsScore === FirstInningsData.total_runs && inningsBalls === TotalOverBalls) ||
                    (secondInningsScore === FirstInningsData.total_runs && Wickets === maxWickets)) ||
                    (isDls && secondInningsScore === drawTarget && inningsBalls === TotalOverBalls)
                  ) {

                  const isTied = true;
                  const isSuperOver = true;
                  const matchOutcome = {
                      WinningTeamScore: '',
                      LosingTeamScore: '',
                      winningTeamId: null,
                      losingTeamId: null,
                      winningTeamRunrate: '',
                      losingTeamRunrate: '',
                      WinningTeamOversFaced: '',
                      LosingTeamOversFaced: '',
                      isTied: isTied,
                      teamAID: FirstInningsData.team_id  ,
                      teamBID : secondInningTeamID ,
                      isSuperOver : '' ,
                      SecondSuperOver : '' ,
                      eachTwoPoints : '' ,
                  }; 
              
                  winDetails = 'Match Tied';
              
                  const matchDetails = 'Match Tied';

                  setMatchDetails(matchDetails);

                  updateEndmatchDetail(id , winDetails);
                  setInningsComplete('matchcompleted');
                  currBallData.inningsCompleted = 'matchcompleted';
                  setIsInningsCompletedModalVisible(true);
                  setReplaceBatsmanModalVisible(false);
              
                  setMatchOutCome(matchOutcome);
                  // handleMatchCompletion(matchOutcome);  
                  saveSecondInningsDetails('secondinning' , matchOutcome);
                  // setHistoryStack([]);
                  // AsyncStorage.removeItem('historyStack');
                  // const inningscomple = 'matchcompleted' ;
                  // handleSaveMatchState(inningscomple);


              
              } 
              // else if (!isSuperOver && inningsBalls === TotalOverBalls && FirstInningsData.total_runs > secondInningsScore || Wickets === 10 && secondInningsScore > 0 && FirstInningsData.total_runs > secondInningsScore ) {
                // if 1st inning team won
                else if (
                  (!isSuperOver &&
                    ((inningsBalls === TotalOverBalls && FirstInningsData.total_runs > secondInningsScore) ||
                    (Wickets === (maxWickets) && secondInningsScore > 0 && FirstInningsData.total_runs > secondInningsScore))) ||
                  (isDls && secondInningsScore < parseInt(dlsTarget) && inningsBalls === TotalOverBalls)
                ) {

                  const oversParts = overs.toString().split('/')[0].split('.');
                  const fullOvers = parseInt(oversParts[0], 10);
                  const balls = parseInt(oversParts[1], 10);
                  const LosingTeamOversFaced = fullOvers + (balls / 6);
              
                  const matchOutcome = {
                      WinningTeamScore: FirstInningsData.total_runs,
                      LosingTeamScore: secondInningsScore,
                      winningTeamId: FirstInningsData.team_id,
                      losingTeamId: secondInningTeamID,
                      winningTeamRunrate: FirstInningsData.run_rate,
                      losingTeamRunrate: crr,
                      WinningTeamOversFaced: FirstInningsData.overs_faced,
                      LosingTeamOversFaced: LosingTeamOversFaced,
                      teamAID: ''  ,
                      teamBID : '' ,
                      isSuperOver : '' ,
                      SecondSuperOver : '' ,
                      eachTwoPoints : '' ,
                  };
                  winning = FirstInningsData.teamName;
                  const runsToWin = FirstInningsData.total_runs - secondInningsScore;
                  winDetails = `Won by ${runsToWin} runs`;
              
                  
                  const matchDetails = `${winning} won by ${runsToWin} runs`;

                  setWinningTeam(winning);
                  setMatchDetails(matchDetails);

                  updateEndmatchDetail(id , matchDetails);
                  setInningsComplete('matchcompleted');
                  currBallData.inningsCompleted = 'matchcompleted';
                  setIsInningsCompletedModalVisible(true);
                  setReplaceBatsmanModalVisible(false);
                  
                  setMatchOutCome(matchOutcome);
                  // handleMatchCompletion(matchOutcome);  
                  saveSecondInningsDetails('secondinning' , matchOutcome);
                  
              } 
              
            }

            if (isSecondInnings && isSuperOver && inningsBalls === 6  && !isSecondInningsSuperOver && !SecondSuperOver || isSecondInnings && isSuperOver && Wickets === 2 && !isSecondInningsSuperOver && !SecondSuperOver){
                saveFirstInningSuperOver('firstinningSuperOver');
                setIsSuperOverInningsCompletedModalVisible(true);
                setReplaceBatsmanModalVisible(false);
                setSuperOverCompleteModal('firstinningsdone');
                  currBallData.inningsCompleted = 'firstinningdone';
                
                      
            }
             else if(SuperOver === true && isSecondInningsSuperOver && !SecondSuperOver){
        
              if (secondInningsScore > FirstInningsSuperOverData.runs_scored && Wickets != 2 && isSecondInningsSuperOver) {
                winning = secondInningTeamName;
                const oversParts = overs.toString().split('/')[0].split('.');
                const fullOvers = parseInt(oversParts[0], 10); 
                const balls = parseInt(oversParts[1], 10);     
                const WinningTeamoversFaced = fullOvers + (balls / 6);

                const matchOutcome = {
                  WinningTeamScore: secondInningsScore,
                  LosingTeamScore: FirstInningsSuperOverData.runs_scored,
                  winningTeamId: secondInningTeamID,
                  losingTeamId: FirstInningsSuperOverData.team_id,
                  winningTeamRunrate: crr,
                  losingTeamRunrate: FirstInningsSuperOverData.run_rate,
                  WinningTeamOversFaced: WinningTeamoversFaced,
                  LosingTeamOversFaced: FirstInningsSuperOverData.overs_bowled,
                  teamAID: ''  ,
                  teamBID : '' ,
                  isSuperOver : isSuperOver ,
                  SecondSuperOver : '' ,
                  eachTwoPoints : '' ,
              };

                const wicketsRemaining = maxWickets - secondInningsWickets;
                winDetails = `Won by ${wicketsRemaining} wickets`;
                const matchDetails = `${winning} won by ${wicketsRemaining} wickets (Super Over)`;
                setWinningTeam(winning);
                setMatchDetails(matchDetails);

                // alert(matchDetails);
                updateEndmatchDetail(id , matchDetails);
                setIsSuperOverInningsCompletedModalVisible(true);
                setSuperOverCompleteModal('matchcompleted');
                currBallData.inningsCompleted = 'matchcompleted';
                setMatchOutCome(matchOutcome);
                // handleMatchCompletion(matchOutcome);  
                saveSecondInningSuperOver('secondinning' , matchOutcome);
               

            } else if ((secondInningsScore === FirstInningsSuperOverData.runs_scored && inningsBalls === 6 && isSecondInningsSuperOver) || (secondInningsScore === FirstInningsSuperOverData.runs_scored &&  Wickets === 2 && isSecondInningsSuperOver)) {
                    const isTied = true;
                    const isSuperOver = true;
                    const matchOutcome = {
                        WinningTeamScore: '',
                        LosingTeamScore: '',
                        winningTeamId: null,
                        losingTeamId: null,
                        winningTeamRunrate: '',
                        losingTeamRunrate: '',
                        WinningTeamOversFaced: '',
                        LosingTeamOversFaced: '',
                        isTied: isTied,
                        teamAID: FirstInningsData.team_id  ,
                        teamBID : secondInningTeamID ,
                        isSuperOver : isSuperOver ,
                        SecondSuperOver : '' ,
                        eachTwoPoints : '' ,
                    }; 
                
                    winDetails = 'Match Tied (Super Over)';
                    setMatchDetails(winDetails);
                
                    setSuperOverCompleteModal('matchcompleted');
                    currBallData.inningsCompleted = 'matchcompleted';
                    setIsSuperOverInningsCompletedModalVisible(true);
                    setReplaceBatsmanModalVisible(false);
                
                    setMatchOutCome(matchOutcome);
                    // handleMatchCompletion(matchOutcome);  
                    saveSecondInningSuperOver('secondinning' , matchOutcome);
                  
          
          }   else if (isSecondInningsSuperOver && inningsBalls === 6  && FirstInningsSuperOverData.runs_scored > secondInningsScore || Wickets === 2 &&  FirstInningsSuperOverData.runs_scored > secondInningsScore && isSecondInningsSuperOver ) {
                    const oversParts = overs.toString().split('/')[0].split('.');
                    const fullOvers = parseInt(oversParts[0], 10);
                    const balls = parseInt(oversParts[1], 10);
                    const LosingTeamOversFaced = fullOvers + (balls / 6);
                
                    const matchOutcome = {
                        WinningTeamScore: FirstInningsSuperOverData.runs_scored,
                        LosingTeamScore: secondInningsScore,
                        winningTeamId: FirstInningsSuperOverData.team_id,
                        losingTeamId: secondInningTeamID,
                        winningTeamRunrate: FirstInningsSuperOverData.run_rate,
                        losingTeamRunrate: crr,
                        WinningTeamOversFaced: FirstInningsSuperOverData.overs_bowled,
                        LosingTeamOversFaced: LosingTeamOversFaced,
                        teamAID: ''  ,
                        teamBID : '' ,
                        isSuperOver : isSuperOver ,
                        SecondSuperOver : '' ,
                        eachTwoPoints : '' ,
                    };
                    winning = FirstInningsSuperOverData.teamName;
                    const runsToWin = FirstInningsSuperOverData.runs_scored - secondInningsScore;
                    winDetails = `Won by ${runsToWin} runs`;
          
                    const matchDetails = `${winning} won by ${runsToWin} runs (Super Over)`;

                    setWinningTeam(winning);
                    setMatchDetails(matchDetails);

                    updateEndmatchDetail(id , matchDetails);
                    setSuperOverCompleteModal('matchcompleted');
                    currBallData.inningsCompleted = 'matchcompleted';
                    setIsSuperOverInningsCompletedModalVisible(true);
                    setReplaceBatsmanModalVisible(false);
                    
                    setMatchOutCome(matchOutcome);
                    // handleMatchCompletion(matchOutcome);  
                    saveSecondInningSuperOver('secondinning' , matchOutcome);
                   
             
               } 
            } 
            

          if ( SecondSuperOver === true && inningsBalls === 6  && !SecondSuperOverSecondInnings || SecondSuperOver === true && Wickets === 2 && !SecondSuperOverSecondInnings){
              saveFirstInningSecondSuperOver('firstinningSuperOver');
              setIsSecondSuperOverInningsCompletedModalVisible(true);
              setReplaceBatsmanModalVisible(false);
              setSecondSuperOverCompleteModal('firstinningsdone');
              currBallData.inningsCompleted = 'firstinningsdone';
             
              
          }
           else if(SecondSuperOver === true && SecondSuperOverSecondInnings === true){
      
            if (secondInningsScore > FirstInningsSecondSuperOverData.runs_scored && Wickets != 2 && SecondSuperOverSecondInnings) {
              winning = secondInningTeamName;
              const oversParts = overs.toString().split('/')[0].split('.');
              const fullOvers = parseInt(oversParts[0], 10); 
              const balls = parseInt(oversParts[1], 10);     
              const WinningTeamoversFaced = fullOvers + (balls / 6);

              const matchOutcome = {
                WinningTeamScore: secondInningsScore,
                LosingTeamScore: FirstInningsSecondSuperOverData.runs_scored,
                winningTeamId: secondInningTeamID,
                losingTeamId: FirstInningsSecondSuperOverData.team_id,
                winningTeamRunrate: crr,
                losingTeamRunrate: FirstInningsSecondSuperOverData.run_rate,
                WinningTeamOversFaced: WinningTeamoversFaced,
                LosingTeamOversFaced: FirstInningsSecondSuperOverData.overs_bowled,
                teamAID: ''  ,
                teamBID : '' ,
                isSuperOver : '' ,
                SecondSuperOver : SecondSuperOver ,
                eachTwoPoints : '' ,
            };

              const wicketsRemaining = maxWickets - secondInningsWickets;
              winDetails = `Won by ${wicketsRemaining} wickets`;
              
              const matchDetails = `${winning} won by ${wicketsRemaining} wickets (Super Over)`;
              setWinningTeam(winning);
              setMatchDetails(matchDetails);

              updateEndmatchDetail(id , matchDetails);

              setIsSecondSuperOverInningsCompletedModalVisible(true);
              setSecondSuperOverCompleteModal('matchcompleted');
              currBallData.inningsCompleted = 'matchcompleted';
              setMatchOutCome(matchOutcome);
              // handleMatchCompletion(matchOutcome);  
              saveSecondInningSecondSuperOver('secondinning' , matchOutcome);
              
             
          } else if ((secondInningsScore === FirstInningsSecondSuperOverData.runs_scored && inningsBalls === 6  && SecondSuperOverSecondInnings) || (secondInningsScore === FirstInningsSuperOverData.runs_scored &&  Wickets === 2 && SecondSuperOverSecondInnings )) {
                  const isTied = true;
                  const isSuperOver = true;
                  const matchOutcome = {
                      WinningTeamScore: '',
                      LosingTeamScore: '',
                      winningTeamId: null,
                      losingTeamId: null,
                      winningTeamRunrate: '',
                      losingTeamRunrate: '',
                      WinningTeamOversFaced: '',
                      LosingTeamOversFaced: '',
                      isTied: isTied,
                      teamAID: FirstInningsSecondSuperOverData.team_id  ,
                      teamBID : secondInningTeamID ,
                      isSuperOver : '' ,
                      SecondSuperOver : SecondSuperOver ,
                      eachTwoPoints : '' ,
                  }; 
              
                  winDetails = 'Match Tied (Super Over)';
              

                  // updateEndmatchDetail(id , winDetails);
                  await matchCompleteStatus(id,'Completed' ,winDetails, '');
                  setSecondSuperOverCompleteModal('matchcompleted');
                  currBallData.inningsCompleted = 'matchcompleted';
                  setIsSecondSuperOverInningsCompletedModalVisible(true);
                  setReplaceBatsmanModalVisible(false);
              
                  setMatchOutCome(matchOutcome);
                  // handleMatchCompletion(matchOutcome);  
                  saveSecondInningSecondSuperOver('secondinning' , matchOutcome);
                  
         
        }   else if (SecondSuperOverSecondInnings && inningsBalls === 6  && FirstInningsSecondSuperOverData.runs_scored > secondInningsScore || Wickets === 2 &&  FirstInningsSecondSuperOverData.runs_scored > secondInningsScore && SecondSuperOverSecondInnings ) {
                  const oversParts = overs.toString().split('/')[0].split('.');
                  const fullOvers = parseInt(oversParts[0], 10);
                  const balls = parseInt(oversParts[1], 10);
                  const LosingTeamOversFaced = fullOvers + (balls / 6);
              
                  const matchOutcome = {
                      WinningTeamScore: FirstInningsSecondSuperOverData.runs_scored,
                      LosingTeamScore: secondInningsScore,
                      winningTeamId: FirstInningsSecondSuperOverData.team_id,
                      losingTeamId: secondInningTeamID,
                      winningTeamRunrate: FirstInningsSecondSuperOverData.run_rate,
                      losingTeamRunrate: crr,
                      WinningTeamOversFaced: FirstInningsSecondSuperOverData.overs_bowled,
                      LosingTeamOversFaced: LosingTeamOversFaced,
                      teamAID: ''  ,
                      teamBID : '' ,
                      isSuperOver : '' ,
                      SecondSuperOver : SecondSuperOver ,
                      eachTwoPoints : '' ,
                  };
                  winning = FirstInningsSecondSuperOverData.teamName;
                  const runsToWin = FirstInningsSecondSuperOverData.runs_scored - secondInningsScore;
                  winDetails = `Won by ${runsToWin} runs`;

                  const matchDetails = `${winning} won by ${runsToWin} runs (Super Over)`;

                  setWinningTeam(winning);
                  setMatchDetails(matchDetails);

                  updateEndmatchDetail(id , matchDetails);
        
                  setSecondSuperOverCompleteModal('matchcompleted');
                  currBallData.inningsCompleted = 'matchcompleted';
                  setIsSecondSuperOverInningsCompletedModalVisible(true);
                  setReplaceBatsmanModalVisible(false);
                  
                  setMatchOutCome(matchOutcome);
                  // handleMatchCompletion(matchOutcome);  
                  saveSecondInningSecondSuperOver('secondinning' , matchOutcome);
                  
             } 
          } 

              setWinningTeam(winning);
              // setMatchDetails(matchDetails);
              // console.warn("matchDetailsfull" , matchDetails);
              setWinningTeamId(winningTeamId);
              
              console.warn('before queue');
              if(ignoreApi === false) {
                try {
                  setDataAddrun(true);

                  await queueManager.processBallData(
                    UserId,
                    updatedNewBallData,
                    // Success callback
                    async (response: any) => {
                      console.log("responsefullymessage" , updatedNewBallData);
                      setLastSavedBallData(newBallData);
                      setToastMessage(response.synced)
                      setSlowDownToastVisible(false)
                      setSynchToastVisible(true);
                      if(response.status === 200) {
                        setBallByBallId(response.ballByBallId);
                        const data = {...currBallData}
                        data.ballByBallId = response.ballByBallId;
                        handleSaveMatchState(data);
                      }
                      setTimeout(() => {
                        setToastMessage('');
                        setSynchToastVisible(false);
                      }, 1000);

                      if (striker.id && nonStriker.id && bowler.id) {
                        const data = {
                          matchId: id,
                          battingTeamId: battingTeamID,
                          bowlingTeamId: bowlingTeamID,
                          strikerId: strikerOnStrike ? striker.id : nonStriker.id,
                          nonStrikerId: strikerOnStrike ? nonStriker.id : striker.id,
                          bowlerId: bowler.id,
                          currentInnings: currentInnings,
                        };
                        await updateMatchPlayers(data);
                      }
                    },
                    // Error callback
                    (error: any, data: any = null) => {
                      if(data) {
                        setToastMessage(data);
                      }
                      console.error('Error saving ball data:', error);
                    },
                    (warnMsg: any = '', visible: any = false) => {
                      setToastMessage(warnMsg);
                      setSynchToastVisible(visible);
                    },
                    socket ? 
                      (event: any, matchId: any) => socket?.emit(event, matchId) : 
                      (event: any, matchId) => {const socket = initiateSocket(); socket?.emit(event, matchId)},
                  );
          
                } catch (error) {
                  console.error('Error in save data flow:', error);
                }
              }
              console.warn('after queue');
              // handleSaveMatchState(currBallData);
          }

        };

      useEffect(() => {
        if (!isUndoing) {
          saveData(); 
          }
      }, [newBallData]);

      
      const resetBowlerData = () => {
        setBowler({
          id: '',
          name: '',
          figures: '0.0-0-0-0',
          wideBalls: 0,
          noBalls: 0,
          economyRate: '0.00',
          extrasBowled: 0,
          length: 0,
          oversBowled : '',
          MaxOvers : '' ,
        });
      };
      
   
      const swapBatsmen = useCallback(() => {
       
        setStrikerOnStrike(prevStrikerOnStrike => !prevStrikerOnStrike);
        setSwapped(true);
      }, [setStrikerOnStrike]);

      
   
  
  const resetScorecard = useCallback(async () => {
    setScore(initialScore);
    // setOvers(initialOvers);
    if(isSecondInnings && !isSuperOver){
      const TotalOvers = (`0.0/${overs.split('/')[1]}`);
      setOvers(TotalOvers);
    }else if(isSecondInnings && isSuperOver || isSecondInningsSuperOver || SecondSuperOver || SecondSuperOverSecondInnings){
      setOvers('0.0/1')
    }
   
    setCrr(initialCrr);
    setProjectedScore(initialProjectedScore);
    setStriker(initialStriker);
    setNonStriker(initialNonStriker);
    setBowler(initialBowler);
    setCurrentRuns([]);
    setStrikerOnStrike(true);
    SetOverComplete('');
    setInningsComplete('');
    SetInningsBalls(0);
    setWicket(0);
    setTotalFours(0);
    setTotalSixes(0);
    setDisabledBowlers([]);
    setmanualRunsModalVisible(false)
    setByeRunsModalVisible(false)
    setUndo(false)
    setSwapModalVisible(false)
    setOutTypeModalVisible(false)
    setDismissalDetailsModalVisible(false)
    setWideballModalVisible(false)
    setNoBallModalVisible(false)
    setIsOverCompletedModalVisible(false)
    setReplaceBatsmanModalVisible(false)
    setIsInjuryModalVisible(false)
    setReplaceBowlerModalVisible(false)
    await AsyncStorage.removeItem('disabledBowlers');

  }, [initialScore, initialOvers, initialCrr, initialProjectedScore, initialStriker, initialNonStriker, initialBowler]);

    const DeleteScorecard = async () => {
      try {
          await DeleteFullballdata();
          setScore(initialScore);
          setOvers(initialOvers);
          setCrr(initialCrr);
          setProjectedScore(initialProjectedScore);
          setStriker(initialStriker);
          setNonStriker(initialNonStriker);
          setBowler(initialBowler);
          setCurrentRuns([]);
          setStrikerOnStrike(true);
          SetOverComplete('');
          setInningsComplete('');
          SetInningsBalls(0);
          setWicket(0);
          setTotalFours(0);
          setTotalSixes(0);
          setDisabledBowlers([]);
          await AsyncStorage.removeItem('disabledBowlers');
          // await AsyncStorage.removeItem('historyStack');

      } catch (error) {
          console.error("Error deleting scorecard:", error);
      }
  };
  // const handleUndo = async () => {
  //   const data = await fetchBallByBallData(id);
  //   let result = false;
  //   if (data && data.message === 'No ball-by-ball data found for this match.') {
  //     alert('No data found for this match')
  //     setUndoBallByBallData('No ball-by-ball data, cannot undo');
  //     setIsUndoPossible(false); 
  //     result = false;
  //   } else {
  //     setUndoBallByBallData('Undo is possible');
  //     setIsUndoPossible(true); 
  //     result = true;
  //   }
  //   return result;
  // };
   
  // useEffect(() => {
  //   handleUndo(); 
  // }, [id , IsContinuematch]);

  const CustomToastPopUp: React.FC<ToastProps> = ({
    visible,
    message,
    duration = 2000,
    onHide
  }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
      if (visible) {
        // Show toast
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.delay(duration),
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          })
        ]).start(() => {
          if (onHide) {
            onHide();
          }
        });
      }
    }, [visible]);
    if (!visible) return null;
    return (
      <Animated.View style={[
        styles.toastContainer,
        {
          opacity: fadeAnim,
          transform: [{
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-20, 0],
            }),
          }],
        }
      ]}>
        <View style={[styles.toast, { backgroundColor: 'rgba(255, 255, 255, 0.5)' }]}>
          <Text style={[styles.toastText, { color: '#000' }]}>{message}</Text>
        </View>
      </Animated.View>
    );
  };

  const showToast = () => {
    if (!slowDowntoastVisible) {
      setSlowDownToastVisible(true);
    }
  };


  const RunButton = ({ value, backgroundColor, textColor ,  disabled = false }:any) => {
    // handleUndo();
    const onPress = async () => {
      if(isInningModelClosed && value.toLowerCase() !== 'undo') {
        switch(Number(currentInnings)) {
          case 0:
          case 1:
            setIsInningsCompletedModalVisible(true);
            break;
          case 2:
          case 3:
            setIsSuperOverInningsCompletedModalVisible(true);
            break;
          case 4:
          case 5:
            setIsSecondSuperOverInningsCompletedModalVisible(true);
            break;
        }
        setIsInningModelClosed(true);
        return;
      }else {
        setIsInningsCompletedModalVisible(false);
        setIsSuperOverInningsCompletedModalVisible(false);
        setIsSecondSuperOverInningsCompletedModalVisible(false);
        setIsInningModelClosed(false);
      }
      const currentTime = Date.now();
      const lastClickTime = lastClickTimesRef.current[value] || 0;

      if (currentTime - lastClickTime < DEBOUNCE_TIME) {
        showToast();
        return;
      }

      lastClickTimesRef.current[value] = currentTime;

      Vibration.vibrate(30);
       
      if (value === 'UNDO' ) {
        const isPendingRequestThere = queueManager.pendingRequest.size;
        if(isPendingRequestThere) {
          setToastMessage(" Please wait, Can't do undo right now!!!");
          setSynchToastVisible(true);
          setTimeout(() => setSynchToastVisible(false), 3000);
        }else {
          setSynchToastVisible(true);
          setToastMessage('Undoing...');

          try {
            const UndoData = await fetchBallByBallData(id); 
            if (UndoData?.canUndo === false) { 
              setSynchToastVisible(true);
              setToastMessage('No undo!!');
              closeUndoModal();
            } else {
              setToastMessage('');
              openUndoModal();
            }
            setSynchToastVisible(false);
          } catch (error) {
            console.error('Error fetching undo data:', error);
            closeUndoModal(); 
          }
        }

      } else if(InningsComplete){
        setIsInningsCompletedModalVisible(true);
      }
      //  else if(superOverCompleteModal){
      //   setIsSuperOverInningsCompletedModalVisible(true);
      // } else if(SecondsuperOverCompleteModal){
      //   setIsSecondSuperOverInningsCompletedModalVisible(true);
      // } 
      else if(OverComplete){
        setIsOverCompletedModalVisible(true);
      }else if (value === 'OUT' && !OverComplete && !InningsComplete && Wickets < maxWickets) {
        openOutTypeModal();
      } else if (value === 'WD' && !OverComplete && !InningsComplete && Wickets < maxWickets) {
        openWideballModal();
      } else if(value === 'NB' && !OverComplete && !InningsComplete && Wickets < maxWickets){
        openNoballModal()
      }
      //  else if(RunsValue == 'BYES' && !OverComplete && !InningsComplete){
      //   openByeRunsModal()
      // } else if(value == 'MR' && !OverComplete && !InningsComplete){
      //   openModal();
      // } 
      else if (!InningsComplete && !OverComplete) {
        addRun("", value, '', '', false , '');
      }
    };

    return (
      <TouchableOpacity 
        style={[styles.runButton, { backgroundColor: backgroundColor }, disabled && { opacity: 0.5 }]}
        onPress={onPress}
        hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
         disabled={disabled}
      >
        <Text style={[styles.runButtonText, { color: textColor }]}>{value}</Text>
      </TouchableOpacity>
    );
  };


  const openModal = () => {
    if(!OverComplete && !InningsComplete  && Wickets < maxWickets){
      setmanualRunsModalVisible(true);
      setInputManulaRun('');
    }else if(OverComplete){
      setIsOverCompletedModalVisible(true);
    }else if (InningsComplete) {
      setIsInningsCompletedModalVisible(true);
    }
  };

  const closeModal = useCallback(() => {
    setmanualRunsModalVisible(false);
  }, []);

  const openByeRunsModal = () => {
    if (!OverComplete && !InningsComplete && Wickets < maxWickets) {
      setByeRunsModalVisible(true);
    } else if (OverComplete) {
      setIsOverCompletedModalVisible(true);
    } else if (InningsComplete) {
      setIsInningsCompletedModalVisible(true);
    }
  };

  const closeByeRunsModal = () => {
    setByeRunsModalVisible(false);
  };

  const openLegByeRunsModal = () => {
    if (!OverComplete && !InningsComplete && Wickets < maxWickets) {
      setLegByeRunsModalVisible(true);
    } else if (OverComplete) {
      setIsOverCompletedModalVisible(true);
    } else if (InningsComplete) {
      setIsInningsCompletedModalVisible(true);
    }
  };

  const closeLegByeRunsModal = () => {
    setLegByeRunsModalVisible(false);
  };


  const openUndoModal = useCallback(() => {
      setUndo(true);
  }, []);


  const closeUndoModal = useCallback(() => {
    setUndo(false);
  }, []);

  const openReplaceBatsmanModal = useCallback((isStriker: boolean, playerType: string) => {
    setReplacingStriker(isStriker);
    setCurrentPlayerType(playerType); 
    setReplaceBatsmanModalVisible(true);
  }, []);


  const closeReplaceBatsmanModal = useCallback((wickets: number) => {
    setReplaceBatsmanModalVisible(false);

}, [isSecondInnings, inningsBalls]);
  const [lastRunTimestamp, setLastRunTimestamp] = useState(0);

  const confirmBatsmanReplacement = useCallback(async (newPlayer: any, exStriker: any, exNonStriker: any , wickets : any , selectedOutType: any ,
     dismissalType : any , dismissedPlayer : any , NoballOrWideWicket : any , extraRuns :any , wicketData : any , FullDetails : any , dismissedPlayers : any) => {
    const currentTime = Date.now();

    console.log("dismissedPlayerIDS" , retiredPlayer);
    console.log("selectedOutType" , selectedOutType)
    console.log("newPlayerid" , newPlayer.id )

    // if (retiredPlayer.includes(newPlayer.id)) {
    //   try {
    //     const matchId = id; 
    //     const retiredData = await getRetiredPlayerData(newPlayer.id, matchId);
    //     console.log('Retired Player Data:', retiredData);
    //     setRetiredPlayerData(retiredData); 
    //   } catch (error) {
    //     console.error('Failed to fetch retired player data:', error);
    //   }
    // }

    if (replacingStriker) {
      if (retiredPlayer.includes(newPlayer.id)) {
        const matchId = id; 
        const retiredData = await getRetiredPlayerData(newPlayer.id, matchId);

        const runs = parseInt(retiredData?.data?.score) || 0;
        const balls = parseInt(retiredData?.data?.balls_faced, 10) || 0;
    
        setStriker(prevNonStriker => ({
            ...prevNonStriker,
            id: newPlayer.id,
            name: newPlayer.name,
            score: `${runs}(${balls})`, 
            length: newPlayer.name.length,
            oddScore: 0,
            outStatus: false
        }));
        setRetiredPlayerData(retiredData); 
  
    }else{
      setStriker(prevStriker => ({
        ...prevStriker,
        id: newPlayer.id,
        name: newPlayer.name,
        score: '0(0)',
        length: newPlayer.name.length,
        oddScore: 0,
        outStatus: false 
      }));

      if (dismissedPlayer && dismissedPlayer === prevStriker?.id) {
        prevStriker.outStatus = true;
      }
    }
      
    } else {
      if(retiredPlayer.includes(newPlayer.id)){
        const matchId = id; 
        const retiredData = await getRetiredPlayerData(newPlayer.id, matchId);

        const runs = parseInt(retiredData?.data?.score) || 0;
        const balls = parseInt(retiredData?.data?.balls_faced, 10) || 0;
  
          setNonStriker(prevNonStriker => ({
            ...prevNonStriker,
            id: newPlayer.id,
            name: newPlayer.name,
            score: `${runs}(${balls})`, 
            length: newPlayer.name.length,
            oddScore: 0,
            outStatus: false 
          }));
  
          setRetiredPlayerData(retiredData); 

        }else{
          setNonStriker(prevNonStriker => ({
            ...prevNonStriker,
            id: newPlayer.id,
            name: newPlayer.name,
            score: '0(0)',
            length: newPlayer.name.length,
            oddScore: 0,
            outStatus: false 
          }));
          if (dismissedPlayer && dismissedPlayer === prevNonStriker?.id) {
            prevNonStriker.outStatus = true;
          }
        } 
    }

      if(wicketData && wicketData?.NoballOrWideWicket){
        setSelectedOutType('');
      }

      console.log('Debug: selectedOutType', selectedOutType);
      console.log('Debug: wicketData', wicketData);
      console.log('Debug: NoballOrWideWicket', wicketData?.NoballOrWideWicket);

      if ((selectedOutType === 'Bowled' || selectedOutType === 'Caught' || selectedOutType === 'Caught Behind' || 
        selectedOutType === 'Caught & Bowled' || selectedOutType === 'Stumped' || selectedOutType === 'Hit Wicket' || 
        selectedOutType === 'Run Out (Mankaded)' || selectedOutType === 'LBW') && 
        (!wicketData?.NoballOrWideWicket)) {

          if (['Caught', 'Caught Behind', 'Stumped'].includes(selectedOutType)) {

            if(strikerOnStrike){
                const updatedFullDetails = {
                  ...FullDetails,
                  StrikerandNonstriker: {
                      Striker: striker,
                      dismissaltype : selectedOutType ,
                  },
              };
              addRun('OUT', 'OUT', '', updatedFullDetails, false, dismissedPlayer); 

            }else{
                const updatedFullDetails = {
                  ...FullDetails,
                  StrikerandNonstriker: {
                      Nonstriker: nonStriker,
                      dismissaltype : selectedOutType ,
                  },
              };
              addRun('OUT', 'OUT', '', updatedFullDetails, false, dismissedPlayer); 
            }
            
          }else if(selectedOutType === 'Run Out (Mankaded)'){
            setDataAddrun(true);
            if(strikerOnStrike){
              const updatedFullDetailstriker = {
                StrikerandNonstriker :{
                  nonstriker : nonStriker,
                  dismissaltype : 'Run Out (Mankaded)' ,
                }
            };
            addRun('Run Out (Mankaded)', 'OUT', '', updatedFullDetailstriker, false, dismissedPlayer); 
            }else{
              const updatedFullDetailstriker = {
                StrikerandNonstriker :{
                  nonstriker : striker,
                  dismissaltype : 'Run Out (Mankaded)' ,
                }
            };
             addRun('Run Out (Mankaded)', 'OUT', '', updatedFullDetailstriker, false, dismissedPlayer); 
            }
          } else {
            if(strikerOnStrike){
              const updatedFullDetails = {
                ...FullDetails,
                StrikerandNonstriker: {
                    Striker: striker,
                    dismissaltype : selectedOutType ,
                },
              };
              addRun('OUT', 'OUT', '', updatedFullDetails, false, dismissedPlayer); 
            }else{
                const updatedFullDetails = {
                  ...FullDetails,
                  StrikerandNonstriker: {
                      Nonstriker: nonStriker,
                      dismissaltype : selectedOutType ,
                  },
              };  
              addRun('OUT', 'OUT', '', updatedFullDetails, false, dismissedPlayer); 
            } 
         }

         setSelectedOutType('');
      } else  if (selectedOutType === 'Run Out' && FullDetails && !NoballOrWideWicket) {
        const updatedFullDetails = {
            ...FullDetails,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
    
        addRun( 'RunOUT', 'OUT', '',  updatedFullDetails, false, dismissedPlayer);
        setSelectedOutType('');
    }
      
      else if(selectedOutType === 'Retired Out' && !NoballOrWideWicket){

        if (currentTime - lastRunTimestamp > 300) {
        addRun('RetiredOut', 'OUT' , '' , FullDetails , false , dismissedPlayer);
        setLastRunTimestamp(currentTime);
        }

        setSelectedOutType('');
      } else if(selectedOutType === 'Retired Hurt' && !NoballOrWideWicket){

          const updatedFullDetails = {
            ...FullDetails,
            dismissaltype : selectedOutType ,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

          if (currentTime - lastRunTimestamp > 300) {
          addRun('RetiredHurt', '' , '' , updatedFullDetails , false , dismissedPlayer);
          setLastRunTimestamp(currentTime);
      }

      setSelectedOutType('');
      } else if(extraRuns === 'WD+W' && wicketData.NoballOrWideWicket === "NoballOrWideWicket" && wicketData.dismissalType === 'Run Out'){

          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

        console.log("updatedFullDetailsfromaextrarunssss" , updatedFullDetails);

        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });

         
      }else if(extraRuns === 'WD+W' && wicketData?.NoballOrWideWicket === "NoballOrWideWicket" &&  wicketData?.dismissalType === "Stumped" || wicketData?.dismissalType === "Hit Wicket"){


        if(strikerOnStrike){
          const updatedFullDetails = {
            ...wicketData,
            StrikerandNonstriker: {
              Striker: striker,
              // change the type from outype modal to send a database
              dismissaltype : selectedOutType ,
            },
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
        // console
        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });

        }else{
          const updatedFullDetails = {
            ...wicketData,
            StrikerandNonstriker: {
              Nonstriker: nonStriker,
              dismissaltype : selectedOutType ,
            },
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });
        }
                 
      }

      else if(extraRuns === 'NB+W' || extraRuns === 'NB' && wicketData.NoballOrWideWicket === "NoballOrWideWicket"){
          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
         addRun('NB+W', '', extraRuns, updatedFullDetails , false , '');
         setWicketData({ ...wicketData, NoballOrWideWicket: null });
      }
      else if(extraRuns === 'B+W' && wicketData.NoballOrWideWicket === "NoballOrWideWicket"){
          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

        addRun('B+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });
        // alert('inside replacement')
      }
      else if(extraRuns === 'LB+W' && wicketData.NoballOrWideWicket === "NoballOrWideWicket"){
          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

        addRun('LB+W', '', extraRuns, updatedFullDetails , true , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });
        // alert('inside LB+W replacement')
      }

    closeReplaceBatsmanModal(wickets);
  }, [replacingStriker , addRun]);
  

  const openSwapModal = useCallback(() => {
    setSwapModalVisible(true);
  }, []);

  const closeSwapModal = useCallback(() => {
    setSwapModalVisible(false);
  }, []);

  const confirmSwap = useCallback(() => {
    swapBatsmen();
    closeSwapModal();
  }, [swapBatsmen]);

  const openReplaceBowlerModal = useCallback((isStriker: boolean , Bowler : string) => {
    if(queueManager.queueSize > 0){
      setSynchToastVisible(true);
      setToastMessage('Please wait!!!');
      return;
    }
    setReplacingStriker(isStriker);
    setReplaceBowlerModalVisible(true);
    setBowlerTrue(Bowler);
  }, []);
  
  const closeReplaceBowlerModal = useCallback(() => {
    setReplaceBowlerModalVisible(false);
  }, []);
  
  const confirmBowlerReplacement = useCallback((newBowler:any , disabledBowlers : any , isInjuryModalVisible : any,    updatedBowlerOverTracker: {[playerId: string]: {oversBowled: number;isDisabled: boolean;}}) => {

    setBowler(prevBowler => ({
      ...prevBowler,
      id: newBowler.id,
      name: newBowler.name,
      length: newBowler.name.length,
      natestme: prevBowler.name,
      ...(isInjuryModalVisible ? {} : { figures: '0.0-0-0-0' })
    }));
    setBowlerOverTracker(updatedBowlerOverTracker);
    closeReplaceBowlerModal();
  }, []);

  const openOutTypeModal = useCallback(() => {
    setOutTypeModalVisible(true);
  }, []);

  const closeOutTypeModal = useCallback(() => {
    setOutTypeModalVisible(false);
  }, []);

  const handleOutTypeSelection = useCallback((outType: string) => {
    setSelectedOutType(outType);

    const isLastWicket = Wickets === (maxWickets - 1); 
    const dismissedBatsmanId = strikerOnStrike ? striker?.id : nonStriker?.id;

    if (isLastWicket) {
      setOutTypeModalVisible(false);
      if (['Caught', 'Caught Behind', 'Stumped' , 'Run Out'].includes(outType)) {
        setDismissalDetailsModalVisible(true);
      }else{
       
        addRun('OUT', 'OUT', '', outType, false, dismissedBatsmanId);
        setReplaceBatsmanModalVisible(false);
        setIsInningsCompletedModalVisible(true);
        setDetails([]);
        closeDismissalDetailsModal();
        return;
      }
    }

      if (['Caught', 'Caught Behind', 'Stumped' , 'Run Out' ,'Retired Out', 'Retired Hurt'].includes(outType)) {
        setOutTypeModalVisible(false);
        setDismissalDetailsModalVisible(true);
      }else if(outType === 'Run Out (Mankaded)'){
        setOutTypeModalVisible(false);     
        if(strikerOnStrike){
          openReplaceBatsmanModal(false, 'nonStriker'); 
          setDismissedPlayers(prev => [...prev, nonStriker.id]);
        }else{
          openReplaceBatsmanModal(true, 'Striker'); 
          setDismissedPlayers(prev => [...prev, nonStriker.id]);
        }
      } else {
        setOutTypeModalVisible(false);
        if(strikerOnStrike){
          openReplaceBatsmanModal(true, 'Striker'); 
          setDismissedPlayers(prev => [...prev, striker.id]);
        }else{
          openReplaceBatsmanModal(false, 'nonStriker'); 
          setDismissedPlayers(prev => [...prev, nonStriker.id]);

        }
      }
   
  },[addRun,striker, nonStriker, strikerOnStrike]);

  const closeDismissalDetailsModal = useCallback(() => {
    setDismissalDetailsModalVisible(false);
  }, []);

    const handleDismissalDetailsConfirm = useCallback((details: DismissalDetails, dismissalType: any) => {
      setSelectedOutType(dismissalType);
      SetFullDetails(details)

      const isLastWicket = Wickets === (maxWickets - 1); 
      const dismissedBatsmanId = strikerOnStrike ? striker?.id : nonStriker?.id;

      if (isLastWicket) {
        saveFirstInningsDetails('firstinning');
        handleLastWicket('' , '' , '' , Wickets , selectedOutType , dismissalType , '' , '' , ExtraRuns , WicketData , details );
        // addRun('OUT', 'OUT', '', dismissalType, false, dismissedBatsmanId);
        return;
      }

      if (dismissalType === 'Run Out') {
          if (details.strikerOrNonstriker === 'Striker') {
              openReplaceBatsmanModal(true, 'Striker');
          } else if(details.strikerOrNonstriker ==='Non-striker'){
              openReplaceBatsmanModal(false, 'Non-striker');
          }

      }  else if (dismissalType === 'Retired Out') {
        if (details.strikerOrNonstriker === 'Striker') {
                  openReplaceBatsmanModal(true, 'Striker');
              } else {
                  openReplaceBatsmanModal(false, 'Non-striker');
              }
    
              if (details.batsmenCrossed) {
                  setStrikerOnStrike(prev => !prev);
              }
      } else if (dismissalType === 'Retired Hurt') {
        if (details.strikerOrNonstriker === 'Striker') {
            openReplaceBatsmanModal(true, 'Striker');
            setRetiredPlayers(prev => [...prev, striker.id]);
              } else {
                  openReplaceBatsmanModal(false, 'Non-striker');
                  setRetiredPlayers(prev => [...prev, nonStriker.id]);
              }
    
              if (details.batsmenCrossed) {
                  setStrikerOnStrike(prev => !prev);
              }
      } else {
        if(strikerOnStrike){
            openReplaceBatsmanModal(true, 'Striker'); 
          }else{
            openReplaceBatsmanModal(false, 'nonStriker'); 
          }
      }

      setDetails([]);
      closeDismissalDetailsModal();
  }, [addRun]);

  const handleLastWicket = (newPlayer: any, exStriker: any, exNonStriker: any , wickets : any , selectedOutType: any ,
    dismissalType : any , dismissedPlayer : any , NoballOrWideWicket : any , extraRuns :any , wicketData : any , FullDetails : any) => {
    const currentTime = Date.now();


      if(wicketData && wicketData?.NoballOrWideWicket){
        setSelectedOutType('');
      }

      console.log('Debug: selectedOutType', selectedOutType);
      console.log('Debug: wicketData', wicketData);
      console.log('Debug: NoballOrWideWicket', wicketData?.NoballOrWideWicket);

      if ((selectedOutType === 'Bowled' || selectedOutType === 'Caught' || selectedOutType === 'Caught Behind' || 
        selectedOutType === 'Caught & Bowled' || selectedOutType === 'Stumped' || selectedOutType === 'Hit Wicket' || 
        selectedOutType === 'Run Out (Mankaded)') && 
        (!wicketData?.NoballOrWideWicket)) {

          if (['Caught', 'Caught Behind', 'Stumped'].includes(selectedOutType)) {

            if(strikerOnStrike){
              
                const updatedFullDetails = {
                  ...FullDetails,
                  StrikerandNonstriker: {
                      Striker: striker,
                      dismissaltype : selectedOutType ,
                  },
              };

              const dismissedPlayers = updatedFullDetails?.StrikerandNonstriker?.Striker;


              console.log("updatedFullDetails" , updatedFullDetails)
              console.log("dismissedPlayer" , dismissedPlayers)

              // return ;
              addRun('OUT', 'OUT', '', updatedFullDetails, false, ''); 

            }else{
                const updatedFullDetails = {
                  ...FullDetails,
                  StrikerandNonstriker: {
                      Nonstriker: nonStriker,
                      dismissaltype : selectedOutType ,
                  },
              };
              const dismissedPlayers = updatedFullDetails?.StrikerandNonstriker?.Nonstriker;

              addRun('OUT', 'OUT', '', updatedFullDetails, false, ''); 
            }
            
          }else if(selectedOutType === 'Run Out (Mankaded)'){
            setDataAddrun(true);
            if(strikerOnStrike){
              const updatedFullDetailstriker = {
                StrikerandNonstriker :{
                  nonstriker : nonStriker,
                  dismissaltype : 'Run Out (Mankaded)' ,
                }
            };

            const dismissedPlayers = updatedFullDetailstriker?.StrikerandNonstriker?.nonstriker;

            addRun('Run Out (Mankaded)', 'OUT', '', updatedFullDetailstriker, false, ''); 
            }else{
              const updatedFullDetailstriker = {
                StrikerandNonstriker :{
                  nonstriker : striker,
                  dismissaltype : 'Run Out (Mankaded)' ,
                }
            };

            const dismissedPlayers = updatedFullDetailstriker?.StrikerandNonstriker?.nonstriker ;

             addRun('Run Out (Mankaded)', 'OUT', '', updatedFullDetailstriker, false, ''); 
            }
          } else {
            if(strikerOnStrike){
              const updatedFullDetails = {
                ...FullDetails,
                StrikerandNonstriker: {
                    Striker: striker,
                    dismissaltype : selectedOutType ,
                },
            };

            const dismissedPlayers = updatedFullDetails?.StrikerandNonstriker?.Striker ;

            addRun('OUT', 'OUT', '', updatedFullDetails, false, ''); 

          }else{
              const updatedFullDetails = {
                ...FullDetails,
                StrikerandNonstriker: {
                    Nonstriker: nonStriker,
                    dismissaltype : selectedOutType ,
                },
            }; 
            
            const dismissedPlayers = updatedFullDetails?.StrikerandNonstriker?.Nonstriker ;

            addRun('OUT', 'OUT', '', updatedFullDetails, false, ''); 
           } 
         }

      } else  if (selectedOutType === 'Run Out' && FullDetails && !NoballOrWideWicket) {
        const updatedFullDetails = {
            ...FullDetails,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };


        console.log("updatedFullDetailsfromrunout" , updatedFullDetails);    
        addRun( 'RunOUT', 'OUT', '',  updatedFullDetails, false, '');
        setSelectedOutType('');
    }
      
      else if(selectedOutType === 'Retired Out' && !NoballOrWideWicket){

        if (currentTime - lastRunTimestamp > 300) {

        addRun('RetiredOut', 'OUT' , '' , FullDetails , false , '');
        setLastRunTimestamp(currentTime);
        }

      } else if(selectedOutType === 'Retired Hurt' && !NoballOrWideWicket){

          const updatedFullDetails = {
            ...FullDetails,
            dismissaltype : selectedOutType ,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };


          if (currentTime - lastRunTimestamp > 300) {
          addRun('RetiredHurt', '' , '' , updatedFullDetails , false , '');
          setLastRunTimestamp(currentTime);
      }

      } else if(extraRuns === 'WD+W' && wicketData.NoballOrWideWicket === "NoballOrWideWicket" && wicketData.dismissalType === 'Run Out'){

          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

        console.log("updatedFullDetailsfromaextrarunssss" , updatedFullDetails);

        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });

         
      }else if(extraRuns === 'WD+W' && wicketData?.NoballOrWideWicket === "NoballOrWideWicket" &&  wicketData?.dismissalType === "Stumped" || wicketData?.dismissalType === "Hit Wicket"){

        if(strikerOnStrike){
          const updatedFullDetails = {
            ...wicketData,
            StrikerandNonstriker: {
              Striker: striker,
              // change the type from outype modal to send a database
              dismissaltype : selectedOutType ,
            },
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });

        }else{
          const updatedFullDetails = {
            ...wicketData,
            StrikerandNonstriker: {
              Nonstriker: nonStriker,
              dismissaltype : selectedOutType = 'Stumped' ? 'Wide & Stumped' : 'Wide and Hit Wicket' ,
            },
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
        addRun('WD+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });
        }
                 
      }

      else if(extraRuns === 'NB+W' || extraRuns === 'NB' && wicketData.NoballOrWideWicket === "NoballOrWideWicket"){
          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };
         addRun('NB+W', '', extraRuns, updatedFullDetails , false , '');
         setWicketData({ ...wicketData, NoballOrWideWicket: null });
      }
      else if(extraRuns === 'B+W' && wicketData.NoballOrWideWicket === "NoballOrWideWicket"){
          const updatedFullDetails = {
            ...wicketData,
            newBatsman: {
                id: newPlayer.id,
                name: newPlayer.name,
                battingStyle: newPlayer.batting_style,
            },
        };

        addRun('B+W', '', extraRuns, updatedFullDetails , false , '');
        setWicketData({ ...wicketData, NoballOrWideWicket: null });
      }

        setReplaceBatsmanModalVisible(false);
        setIsInningsCompletedModalVisible(true);
        closeDismissalDetailsModal();
        return;
  }


  const openWideballModal = () => {
    setWideballModalVisible(true);
  };
  
  const closeWideballModal = () => {
    setWideballModalVisible(false);
  };
  
  const handleWideballRun = useCallback((extraRuns: any, wicketData:any , batsmanHitBall : boolean) => {

    let run = 1; // Default value for wide ball (1 run)
    let type = 'WD'; // Default type for wide
    
    setWicketData(wicketData);
    setExtraRuns(extraRuns);
    // Determine additional runs based on extraRuns value
    switch (extraRuns) {
      case 'WD+1': run = 2; break;
      case 'WD+2': run = 3; break;
      case 'WD+3': run = 4; break;
      case 'WD+4': run = 5; break;
      case 'WD+5': run = 6; break;
      case 'WD+6': run = 7; break;
      case 'WD+7': run = 8; break;
      case 'WD+8': run = 9; break;
      case 'WD+W': 
        type = 'WD+W';
        // Handle wicket case
        
        console.log("wicketDatawicketData" , wicketData)
        console.log("extraRunswicketData" , extraRuns)
        console.log("typewicketData" , type)
        console.log("strikerOnStrike" , strikerOnStrike)

        if(type === 'WD+W'  && extraRuns === 'WD+W' && wicketData.dismissalType === "Run Out"){

            if (wicketData.details.strikerOrNonstriker === 'Striker') {

              openReplaceBatsmanModal(false, 'nonStriker');

          } else if(wicketData.details.strikerOrNonstriker ==='Non-striker'){

              openReplaceBatsmanModal(true, 'Striker');

          }
          
        }else if(type === 'WD+W' && extraRuns === 'WD+W' && wicketData?.dismissalType === "Stumped" || wicketData?.dismissalType === "Hit Wicket"){
          if(strikerOnStrike){
            openReplaceBatsmanModal(true, 'Striker'); 
          }else{
            openReplaceBatsmanModal(false, 'nonStriker'); 
          }
        }
        return;
      default: run = 1; 
    }
  
    addRun(type, run, extraRuns, '' , false , ''); 
    closeWideballModal();
  }, [addRun, closeWideballModal]);
  
  

  const openNoballModal = () => {
    setNoBallModalVisible(true);
  };
  
  const closeNoballModal = () => {
    setNoBallModalVisible(false);
  };

  const handleNoballRun = useCallback((extraRuns: any,  wicketData:any , batsmanHitBall : boolean) => {
   

    let run = 1; // Default value for wide ball (1 run)   
    let type = 'NB'; // Default type for wide 
    // Determine additional runs based on extraRuns value

    setWicketData(wicketData);
    setExtraRuns(extraRuns);

    switch(extraRuns){
      case 'NB+1': run = 2; break;
      case 'NB+2': run = 3; break;
      case 'NB+3': run = 4; break;
      case 'NB+4': run = 5; break;
      case 'NB+5': run = 6; break;
      case 'NB+6': run = 7; break;
      case 'NB+7': run = 8; break;
      case 'NB+8': run = 9; break;
      case 'NB+W':
        type = 'NB';
         if(type === 'NB' && extraRuns === 'NB+W'){
            if(wicketData.strikerOrNonstriker === 'striker'){
              openReplaceBatsmanModal(true, 'Striker');
                if(wicketData.batsmenCrossed){
                  setStrikerOnStrike(prev => !prev);
                }
            }else{
              openReplaceBatsmanModal(false, 'nonStriker'); 
                if(wicketData.batsmenCrossed){
                  setStrikerOnStrike(prev => !prev);
                }
            }
           
         }
        // addRun('NB', '', extraRuns, wicketData , batsmanHitBall , '');
        return;
      default: run = 1; // Default for regular wide (1 run)
    };
    addRun(type ,run , extraRuns , '' , batsmanHitBall , '');

    closeNoballModal();
  }, [addRun]);


  const submitRun = useCallback(() => {
    const runValue = Number(inputManualRun);
    // if (!isNaN(runValue)) {
      addRun('MR', runValue , '' , '' , false , '');
      setmanualRunsModalVisible(false);
    // }
  }, [inputManualRun, addRun]);

  const handleSelectRun = useCallback((run: string,wicketData?: any) => {

    let runVal = 1; // Default value for wide ball (1 run)
    let type = 'BYE' ;
    


    setWicketData(wicketData);
    setExtraRuns(run);

    // Determine additional runs based on extraRuns value
    switch(run){
      case 'B+1':
      case 'LB+1':
         runVal = 1; break;
      case 'B+2':
      case 'LB+2':
         runVal = 2; break;
      case 'B+3':
      case 'LB+3':
         runVal = 3; break;
      case 'B+4':
      case 'LB+4':
         runVal = 4; break;
      case 'B+5':
      case 'LB+5':
         runVal = 5; break;
      case 'B+6':
      case 'LB+6':
         runVal = 6; break;
      case 'B+7':
      case 'LB+7':
         runVal = 7; break;
      case 'B+8':
      case 'LB+8':
         runVal = 8; break;
      case 'B+W':
      case 'LB+W':


        if (wicketData?.dismissalType === 'Run Out'){
          if(wicketData.strikerOrNonstriker === 'Striker'){
            openReplaceBatsmanModal(true, 'Striker');
              if(wicketData.batsmenCrossed){
                setStrikerOnStrike(prev => !prev);
              }
          }else{
            openReplaceBatsmanModal(false, 'nonStriker'); 
              if(wicketData.batsmenCrossed){
                setStrikerOnStrike(prev => !prev);
              }
          }
       } else if(wicketData?.dismissalType === "Stumped" || wicketData?.dismissalType === "Hit Wicket"){
          if(strikerOnStrike){
            openReplaceBatsmanModal(true, 'Striker'); 
          }else{
            openReplaceBatsmanModal(false, 'nonStriker'); 
          }
     } 
          break;
      default: runVal = 1; 
    };
 
    let runType = 'BYE';
    let batsmanHitBall = false;
    if(run.includes('LB')){
      runType = 'LB';
      batsmanHitBall = true;

      if(run === 'LB+W') {
        runType = 'LB+W';
      }
    }
    if(run === 'B+W') {
      runType = 'B+W';
    }

    
    if(!['B+W', 'LB+W'].includes(run)) {
      addRun(runType ,runVal , run , '' ,  batsmanHitBall , '');
    }
 
    setByeRunsModalVisible(false);
  }, [addRun]);


  const submitByeRuns = useCallback(() => {
    const runValue = Number(inputByeRun);
    if (!isNaN(runValue)) {
      addRun('BYE', runValue , '' , '' , false , '');
      setByeRunsModalVisible(false);
    }
  }, [inputByeRun, addRun]);

  const handleOverCompletedConfirmation = useCallback((selectNewBowler: boolean) => {
    setIsOverCompletedModalVisible(false);
    
    setOversBowled(prev => {
      const newOversBowled = tempOversBowled;
      if (newOversBowled >= 1) {
        if (selectNewBowler) {
          openReplaceBowlerModal(true, 'newbowler');
          setCurrentRuns([]);
        }
        return 0;
      }
      return newOversBowled;
    });
  
    if (selectNewBowler) {
      openReplaceBowlerModal(true, 'newbowler');
      setCurrentRuns([]); 
    }
    setTempOversBowled(0);
  }, [tempOversBowled]);
  
  useEffect(() => {
    if(striker.id && nonStriker.id &&  bowler.id && (battingTeamID && battingTeamID !== 0)) {
      const playersData =  {
        matchId: id,
        battingTeamId: battingTeamID,
        bowlingTeamId: bowlingTeamID,
        strikerId: striker.id,
        nonStrikerId: nonStriker.id,
        bowlerId: bowler.id,
        currentInnings: currentInnings,
      }
      updateMatchPlayers(playersData).then((res: any) => {
        socket?.emit(`update-players`,res);
      });
    }
  }, [striker.id, nonStriker.id, bowler.id , isSwapped , IsContinuematch]);


    // useEffect(() =>{
    //   if(isSwapped){
    //     const playersData =  {
    //       matchId: id,
    //       battingTeamId: battingTeamID,
    //       bowlingTeamId: bowlingTeamID,
    //       strikerId: nonStriker.id ,
    //       nonStrikerId: striker.id,
    //       bowlerId: bowler.id,
    //     }
    //  updateMatchPlayers(playersData).then((res: any) => {
    //     socket?.emit(`update-players`,res);
    //   });
    //   } 
    // } , [isSwapped])

  
  const calculateWinnerBasedOnBoundaries = async () => {

    let winningTeam = '';
    let matchOutcome = '';
    let noUpdate = '' ;
    let matchOutcomes: {
      WinningTeamScore: any;
      LosingTeamScore: any;
      winningTeamId: any;
      losingTeamId: any;
      winningTeamRunrate: any;
      losingTeamRunrate: any;
      WinningTeamOversFaced: any;
      LosingTeamOversFaced: any;
      isTied?: any;
      teamAID: any;
      teamBID: any;
      isSuperOver: any;
      SecondSuperOver: any;
      eachTwoPoints: any;
    } = {
      WinningTeamScore: 0,
      LosingTeamScore: 0,
      winningTeamId: '',
      losingTeamId: '',
      winningTeamRunrate: '',
      losingTeamRunrate: '',
      WinningTeamOversFaced: '',
      LosingTeamOversFaced: '',
      isTied: '',
      teamAID: '',
      teamBID: '',
      isSuperOver: '',
      SecondSuperOver: '',
      eachTwoPoints: ''
    };
  
    // Helper function to set match outcomes
    const setMatchOutcomes = (
      winningTeamId: any,
      losingTeamId: any,
      winningTeamScore: any,
      losingTeamScore: any,
      winningTeamOvers: any,
      losingTeamOvers: any,
      runRateWinner: any,
      runRateLoser: any
    ) => {
      return {
        WinningTeamScore: winningTeamScore,
        LosingTeamScore: losingTeamScore,
        winningTeamId: winningTeamId,
        losingTeamId: losingTeamId,
        winningTeamRunrate: runRateWinner,
        losingTeamRunrate: runRateLoser,
        WinningTeamOversFaced: winningTeamOvers,
        LosingTeamOversFaced: losingTeamOvers,
        isTied: '',
        teamAID: FirstInningsData.team_id,
        teamBID: SecondInningsData.team_id,
        isSuperOver: '',
        SecondSuperOver: '',
        eachTwoPoints: ''
      };
    };
  
    // Calculate overs faced correctly for winning team
    const oversParts = overs.toString().split('/')[0].split('.');
    const fullOvers = parseInt(oversParts[0], 10);
    const balls = parseInt(oversParts[1], 10);
    const WinningTeamoversFaced = fullOvers + (balls / 6);
  
    // Conditions to calculate the winner based on boundaries
    if (totalBoundariesByTeamA > totalBoundariesByTeamB) {
      winningTeam = FirstInningsData.teamName;
      matchOutcome = 'won the match based on boundaries scored';
      matchOutcomes = setMatchOutcomes(
        FirstInningsData.team_id,
        SecondInningsData.team_id,
        FirstInningsData.total_runs,
        SecondInningsData.total_runs,
        FirstInningsData.overs_faced,
        SecondInningsData.overs_faced,
        FirstInningsData.run_rate,
        SecondInningsData.run_rate
      );

  
    } else if (totalBoundariesByTeamASuperOver > totalBoundariesByTeamBSuperOver) {
      winningTeam = FirstInningsSuperOverData.teamName;
      matchOutcome = 'won the match in Super Over based on boundaries';
      matchOutcomes = setMatchOutcomes(
        FirstInningsSuperOverData.team_id,
        SecondInningsSuperOverData.team_id,
        FirstInningsSuperOverData.runs_scored,
        SecondInningsSuperOverData.total_runs,
        FirstInningsSuperOverData.overs_bowled,
        SecondInningsSuperOverData.overs_bowled,
        FirstInningsSuperOverData.run_rate,
        SecondInningsSuperOverData.run_rate
      );

  
    } else if (totalBoundariesByTeamASecondSuperOver > totalBoundariesByTeamBSecondSuperOver) {
      winningTeam = FirstInningsSecondSuperOverData.teamName;
      matchOutcome = 'won the match in Second Super Over based on boundaries';
      matchOutcomes = setMatchOutcomes(
        FirstInningsSecondSuperOverData.team_id,
        FirstInningsSecondSuperOverData.team_id,
        FirstInningsSecondSuperOverData.runs_scored,
        SecondInningsSecondSuperOverData.runs_scored,
        FirstInningsSecondSuperOverData.overs_bowled,
        SecondInningsSecondSuperOverData.overs_bowled,
        FirstInningsSecondSuperOverData.run_rate,
        SecondInningsSecondSuperOverData.run_rate
      );

  
    } else if (totalBoundariesByTeamB > totalBoundariesByTeamA) {
      winningTeam = battingTeam;
      matchOutcome = 'won the match based on boundaries scored';
      matchOutcomes = setMatchOutcomes(
        SecondInningsData.team_id,
        FirstInningsData.team_id,
        SecondInningsData.total_runs,
        FirstInningsData.total_runs,
        SecondInningsData.overs_faced,
        FirstInningsData.overs_faced,
        SecondInningsData.run_rate,
        FirstInningsData.run_rate
      );

  
    } else if (totalBoundariesByTeamBSuperOver > totalBoundariesByTeamASuperOver) {
      winningTeam = battingTeam;
      matchOutcome = 'won the match in Super Over based on boundaries';
      matchOutcomes = setMatchOutcomes(
        SecondInningsSuperOverData.team_id,
        FirstInningsSuperOverData.team_id,
        SecondInningsSuperOverData.runs_scored,
        FirstInningsSuperOverData.runs_scored,
        SecondInningsSuperOverData.overs_bowled,
        FirstInningsSuperOverData.overs_bowled,
        SecondInningsSuperOverData.run_rate,
        FirstInningsSuperOverData.run_rate
      );

  
    } else if (totalBoundariesByTeamBSecondSuperOver > totalBoundariesByTeamASecondSuperOver) {
      winningTeam = battingTeam;
      matchOutcome = 'won the match in Second Super Over based on boundaries';
      matchOutcomes = setMatchOutcomes(
        SecondInningsSecondSuperOverData.team_id,
        FirstInningsSecondSuperOverData.team_id,
        SecondInningsSecondSuperOverData.runs_scored,
        FirstInningsSecondSuperOverData.runs_scored,
        SecondInningsSecondSuperOverData.overs_bowled,
        FirstInningsSecondSuperOverData.overs_bowled,
        SecondInningsSecondSuperOverData.run_rate,
        FirstInningsSecondSuperOverData.run_rate
      );
    } else {
      // alert('Still tied after boundaries!');
      noUpdate = 'stilltied';
      return;
    }
  
    if(!noUpdate){
      // Set match details and handle completion
      setIsSuperOverInningsCompletedModalVisible(false);
      setIsSecondSuperOverInningsCompletedModalVisible(false);
      setMatchDetails(matchOutcome);
      setWinningTeam(winningTeam);
      setInningsComplete('matchcompleted');
      setIsInningsCompletedModalVisible(true);
      setReplaceBatsmanModalVisible(false);
      handleMatchCompletion(matchOutcomes);
      saveSecondInningsDetails('secondinning', matchOutcomes);

      router.push('/matches'); 
      await matchCompleteStatus(id , 'Completed' , matchOutcome , winningTeam);
      await AsyncStorage.removeItem('disabledBowlers');
      setHistoryStack([]);
      await AsyncStorage.removeItem('historyStack');
    }
  
  };
  

  const giveEachTeamOnePoint = async () => {
    // we need to redirect there to dashbord
    setEachTwoPoints(true);

    let winDetails = '' ;
    const isTied = true;
    // const isSuperOver = true;
    const matchOutcome = {
        WinningTeamScore: '',
        LosingTeamScore: '',
        winningTeamId: null,
        losingTeamId: null,
        winningTeamRunrate: '',
        losingTeamRunrate: '',
        WinningTeamOversFaced: '',
        LosingTeamOversFaced: '',
        isTied: true,
        teamAID: FirstInningsData.team_id  ,
        teamBID :SecondInningsData.team_id,
        isSuperOver : '' ,
        SecondSuperOver : '' ,
        eachTwoPoints : true ,
    }; 

    winDetails = 'Match Tied';
    setInningsComplete('matchcompleted');
    setIsInningsCompletedModalVisible(true);
    setReplaceBatsmanModalVisible(false);
    handleMatchCompletion(matchOutcome);  
    saveSecondInningsDetails('secondinning' , matchOutcome);
    router.push('/matches'); 

    await matchCompleteStatus(id , 'Completed' , winDetails , '');
    await AsyncStorage.removeItem('disabledBowlers');
    setHistoryStack([]);
    await AsyncStorage.removeItem('historyStack');

  };
  const [firstInningScoreBoard, setFirstInningScoreBoard] = useState({
    name: 'Batting Team',
    totalScores: '0/0',
    totalOvers: '00 ',
    batting: [],
    bowling: [],
    fallOfWickets: [],
    extras: {},
    overSummary: [],
  });
  const [secondInningScoreBoard, setSecondInningScoreBoard] = useState({
    name: 'Batting Team',
    totalScores: '0/0',
    totalOvers: '00',
    batting: [],
    bowling: [],
    fallOfWickets: [],
    extras: {},
    overSummary: [],
  });
  useEffect(()=> {
    if(scoreboardModalVisible) {
      scoreboard();
    }
    async function scoreboard() {
      const {batting_data , bowler_data , fall_of_wicket, team_details, over_summary } =  await getScoreCardScoreBoardData(id);
      console.warn('from scoreboard batsMen => ', batting_data)
      console.warn('from scoreboard bowlers => ', bowler_data)
      console.warn('from scoreboard fallOfWickets => ', fall_of_wicket)

      setFirstInningScoreBoard((prev) => {
        return {
          ...prev,
          batting: batting_data.firstInningsBatsMen,
          bowling: bowler_data.firstInningsBowlers,
          fallOfWickets: fall_of_wicket.firstInningsFallOfWickets,
          name: team_details.firstInningsDetails.name,
          totalScores: team_details.firstInningsDetails.score,
          totalOvers: team_details.overs,
          extras: team_details.firstInningsDetails.extras,
          overSummary: over_summary.team1Summary.overSummary,
        }
      });
      setSecondInningScoreBoard((prev) => {
        return {
          ...prev,
          batting: batting_data.secondInningsBatsMen,
          bowling: bowler_data.secondInningsBowlers,
          fallOfWickets: fall_of_wicket.secondInningsFallOfWickets,
          name: team_details.secondInningsDetails.name,
          totalScores: team_details.secondInningsDetails.score,
          totalOvers: team_details.overs,
          extras: team_details.secondInningsDetails.extras,
          overSummary: over_summary.team2Summary.overSummary,
        }
      });
    }
  }, [scoreboardModalVisible]);
  
  const summaryCard = (summaryCardData:any) => (
  summaryCardData?.toReversed()?.map((over:any, index:any) => {
    const overKey = `${over.over}-${new Date()}`;
    return (
      <View key={`${overKey}-${index}`} style={styles.overSummaryContainer}>
          <View  style={{display:'flex',gap:8,flexDirection:'row'}}
          >
          <View style={{padding:4,alignItems:'center',justifyContent:'center'}}>
            <Text style={[styles.overNumber,{color:'#000',fontSize:12}]}>Over {over.over}</Text>
            <Text style={[styles.overStats,{color:'#666',fontSize:12}]}>{`${over.runs} / ${over.wickets}`}</Text>
          </View>
          <ScrollView horizontal style={styles.ballByBallContainer}>
            {over.balls?.map((ball: any, ballIndex: any) => (
              <View key={ballIndex} style={[styles.ballContainer, { backgroundColor: getRunStyle(ball).bgColor }]}>
                <Text style={[styles.ballText, { color: getRunStyle(ball).fontColor }]}>{ball}</Text>
              </View>
            ))}
          </ScrollView>
          </View>
      </View>
    );
  })
  );
  
  const TeamDetailCard = ({ team, battingData, bowlingData, extras, totalScore, totalOvers, fallOfWickets, teamName,  overSummary}: any) => {
    const [expanded, setExpanded] = useState(false);
    const animation = useRef(new Animated.Value(0)).current;
  
    const toggleExpand = () => {
      setExpanded(!expanded);
      Animated.timing(animation, {
        toValue: expanded ? 0 : 1,
        duration: 500,
        useNativeDriver: false,
      }).start();
    };
  
    const getDismissalDetails = (matchStatus: any = {matchStatus: 'active'}, player:any) => {
      let dismissalType = player.dismissalType?.toString()?.toLowerCase();
      const defaultBattingStatus = matchStatus.matchStatus === 'active' ? 'Batting' : 'Not Out';
      switch (dismissalType) {
        case "out":
          return `Out by ${player.bowlerName}`;
        case "caught":
          return `c ${player.fielderName} b ${player.bowlerName}`;
        case "bowled":
          return `b ${player.bowlerName}`;
        case "lbw":
          return `lbw b ${player.bowlerName}`;
        case "stumped":
          let wicketText = player.fielderName
            ? `st ${player.fielderName} b ${player.bowlerName}`
            : `wd & stumped`;
          return wicketText;
        case "runout":
          return `run out ${player.fielderName}`;
        case "hit wicket":
        case "run out":
          return `hit wicket b ${player.bowlerName}`;
        case "retired hurt":
          return `retired hurt`;
        case "run out (mankaded)":
          return `run out (mankaded) ${player.fielderName}`;
        case "retired out":
          return `retired out`;
        case "caught behind":
          return `c ${player.fielderName} b ${player.bowlerName}`;
        case "caught & bowled":
          return `c & b ${player.bowlerName}`;
        case "wd+stumped":
          return `wd & stumped`;
        case "wd+w(runout)":
          return `wd & run out ${player.fielderName}`;
        case "wd+hitwicket":
          return `wd & hit wicket`;
        case "nb+w(runout)":
          return `no ball & run out ${player.fielderName}`;
        case "b+w(runout)":
          return `bye & run out ${player.fielderName}`;
        default:
          return defaultBattingStatus;
      }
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
                {player.isCaptain ? '(C)' : ''}
                {player.isWicketKeeper ? '(wk)' : ''}
                {player.is_striker ? '*' : ''}
              </Text>
              <Text style={styles.dismissalInfo}>{getDismissalDetails({matchStatus: 'active'}, player)}</Text>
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
        <Text style={styles.sectionTitle}>Fall of Wickets</Text>
        {fallOfWickets?.map((fow: any, index: number) => (
          <Text key={index} style={styles.fowText}>
            {fow.score}/{index + 1} ({fow.player}, {fow.over} ov)
          </Text>
        ))}
      </View>
    );

    const overSummaryTemplate = () => ((overSummary.length > 0) && 
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Over Summary</Text>
           {
            summaryCard(overSummary)
           }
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
          <Text style={styles.teamDetailName}>{team}</Text>
          <Ionicons 
            name={expanded ? 'chevron-up' : 'chevron-down'} 
            size={24} 
            color="#fff"
          />
        </TouchableOpacity>
        
        {expanded && (
          <View style={styles.teamDetails}>
            {renderBattingTable()}
            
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
              <Text style={styles.totalOversText}>{teamName} ({totalOvers} Overs)</Text>
            </View>
            {overSummaryTemplate()}
          </View>
        )}
        </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4c0099', '#2d004d']}
        style={styles.banner}
      >
        <Image 
          source={require('../../assets/images/backgrounds/appscoretopbg.jpg')} 
          style={styles.bannerImage}
        />
        <View style={styles.header}>
          {/* <Ionicons name="arrow-back" size={24} color="white" /> */}
          <Text style={styles.teamName}>
            {battingTeam} 
            {isSuperOver && !SecondSuperOver ? (
              <Text style={styles.superOverText}> SuperOver</Text>
            ) : null}
            {isSuperOver && SecondSuperOver ? (
              <Text style={styles.superOverText}> SuperOver Two</Text>
            ) : null}
          </Text>      
          <View>
          <TouchableOpacity 
            onPress={() => setModalVisible(true)}
            style={styles.settingsButton}
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
          >
            <SimpleLineIcons name="settings" size={24} color="white" />
          </TouchableOpacity>
          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <Pressable 
              style={styles.modalOverlay}
              onPress={() => setModalVisible(false)}
            >
              <View style={styles.modalContents}>
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleOption('scoreboard')}
                >
                  <Text style={styles.optionText}>View Score Board</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                {isSecondInnings && !isSuperOver &&(
                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => handleOption('DLS')}
                  >
                    <Text style={styles.optionText}>Revised Target (DLS)</Text>
                  </TouchableOpacity>
                )}
                
                <View style={styles.divider} />

                  <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleOption('penaultyRuns')}
                >
                  <Text style={styles.optionText}>Penaulty Runs</Text>
                </TouchableOpacity>
                
                <View style={styles.divider} />

                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleOption('endInning')}
                >
                  <Text style={styles.optionText}>End Inning</Text>
                </TouchableOpacity>
                
                <View style={styles.divider} />

                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleOption('endMatch')}
                >
                  <Text style={styles.optionText}>End Match</Text>
                </TouchableOpacity>



              </View>
            </Pressable>
          </Modal>

          {openPenaultyModal && (
            <PenaltyRunsModal  
              visible={openPenaultyModal}
              onClose={() => setOpenPenaultyModal(false)}
              onSubmit={handlePenaultyRunsSubmit}
              teamA={{ id: battingTeamID, name: getTeamA }}
              teamB={{ id: bowlingTeamID, name: getTeamB }}
              matchId={id}
              inning={currentInnings}
              scoring={setScore}
              onSaveData={onHandleSaveData}
            />
          )}

           {/* Scoreboard Modal */}
      <Modal
      animationType="slide"
      transparent={true}
      visible={scoreboardModalVisible}
      onRequestClose={() => setScoreboardModalVisible(false)}
    >
      <View style={styles.scoreboardModal}>
        <View style={styles.scoreboardHeader}>
          <Text style={styles.scoreboardTitle}>Scoreboard</Text>
          <TouchableOpacity 
            onPress={() => setScoreboardModalVisible(false)}
            style={styles.closeButton}
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
          >
            <SimpleLineIcons name="close" size={24} color="black" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.scoreboardContent}>
          {/* First Inning */}
          {firstInningScoreBoard.batting.length  > 0 && 
          <TeamDetailCard team={firstInningScoreBoard.name} battingData={firstInningScoreBoard.batting} bowlingData={firstInningScoreBoard.bowling} fallOfWickets={firstInningScoreBoard.fallOfWickets} extras={firstInningScoreBoard.extras} totalScore={firstInningScoreBoard.totalScores} totalOvers={firstInningScoreBoard.totalOvers} teamName={firstInningScoreBoard.name} overSummary={firstInningScoreBoard.overSummary}/> }

          {/* Second Inning */}
          {secondInningScoreBoard.batting.length > 0 && 
          <TeamDetailCard team={secondInningScoreBoard.name} battingData={secondInningScoreBoard.batting} bowlingData={secondInningScoreBoard.bowling} fallOfWickets={secondInningScoreBoard.fallOfWickets} extras={secondInningScoreBoard.extras} totalScore={secondInningScoreBoard.totalScores} totalOvers={secondInningScoreBoard.totalOvers} teamName={secondInningScoreBoard.name} overSummary={secondInningScoreBoard.overSummary}/> }

        </ScrollView>
      </View>
    </Modal>

    {/* End Match Confirmation Modal */}
    {/* <Modal
      animationType="fade"
      transparent={true}
      visible={endMatchModalVisible}
      onRequestClose={() => setEndMatchModalVisible(false)}
    >
      <Pressable 
        style={styles.modalOverlay}
        onPress={() => setEndMatchModalVisible(false)}
      >
        <View style={styles.confirmationModal}>
          <Text style={styles.confirmationTitle}>End Match?</Text>
          <Text style={[styles.confirmationText ]}>Who Won The Game:</Text>
          <View style={[styles.segmentContainer]}>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                selectedWinner === 'Team A' && styles.selectedSegment,
              ]}
              onPress={() => setSelectedWinner('Team A')}
            >
              <Text
                style={[
                  styles.segmentText,

                  selectedWinner === 'Team A' && styles.selectedSegmentText,
                ]}
              >
                {Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.name : teamAFullDetails?.name}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                selectedWinner === 'Team B' && styles.selectedSegment,
              ]}
              onPress={() => setSelectedWinner('Team B')}
            >
              <Text
                style={[
                  styles.segmentText,
                  selectedWinner === 'Team B' && styles.selectedSegmentText,
                ]}
              >
               {Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.name : teamBFullDetails?.name}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.confirmationText}>Reason For Cancelling:</Text>
          <TextInput
            style={styles.reasonInput}
            placeholder="Enter the reason here..."
            placeholderTextColor="#999"
            multiline={true}
            onChangeText={(text) => setReason(text)}
            value={reason}
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => setEndMatchModalVisible(false)}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
            style={[styles.button, styles.endButton, (isLoading ||reason.length <= 4) && styles.disabledButton,]}
            onPress={()=>handleEndMatch()}
            disabled={isLoading || reason.length < 4}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Ending...' : 'End Match'}
            </Text>
          </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Modal> */}

    <Modal
      animationType="fade"
      transparent={true}
      visible={endMatchModalVisible}
      onRequestClose={() => setEndMatchModalVisible(false)}
    >
      <Pressable 
        style={styles.modalOverlay}
        onPress={() => setEndMatchModalVisible(false)}
      >
        <View style={styles.confirmationModal}>
          <Text style={styles.confirmationTitle}>End Match?</Text>
          
          {!selectedOption ? (
            // Initial Options Screen
            <>
              <Text style={styles.confirmationText}>Select an option:</Text>
              <TouchableOpacity 
                style={styles.optionButton}
                onPress={() => setSelectedOption('walkover')}
              >
                <Text style={styles.optionButtonText}>Walkover</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.optionButtonCancel}
                onPress={() => setSelectedOption('cancel')}
              >
                <Text style={styles.optionButtonText}>Do you want to end?</Text>
              </TouchableOpacity>
            </>
          ) : selectedOption === 'walkover' ? (
            // Walkover Screen
            <>
              <Text style={[styles.confirmationText]}>Who Won The Game:</Text>
              <View style={[styles.segmentContainer]}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    selectedWinner === (Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.id : teamAFullDetails?.id) && styles.selectedSegment,
                  ]}
                  onPress={() => {
                    setSelectedWinner(Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.id : teamAFullDetails?.id);
                    // setWinnerTeamName(Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.name : teamAFullDetails?.name);
                  }}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      selectedWinner === (Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.id : teamAFullDetails?.id) && styles.selectedSegmentText,
                    ]}
                  >
                    {Array.isArray(teamAFullDetails) ? teamAFullDetails[0]?.name : teamAFullDetails?.name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    selectedWinner === (Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.id : teamBFullDetails?.id) && styles.selectedSegment,
                  ]}
                  onPress={() => {
                    setSelectedWinner(Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.id : teamBFullDetails?.id);
                    // setWinnerTeamName(Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.name : teamBFullDetails?.name);
                  }}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      selectedWinner === (Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.id : teamBFullDetails?.id) && styles.selectedSegmentText,
                    ]}
                  >
                    {Array.isArray(teamBFullDetails) ? teamBFullDetails[0]?.name : teamBFullDetails?.name}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            // Cancel Screen
            <>
              <Text style={styles.confirmationText}>Reason For Cancelling:</Text>
              <TextInput
                style={styles.reasonInput}
                placeholder="Enter the reason here..."
                placeholderTextColor="#999"
                multiline={true}
                onChangeText={(text) => setReason(text)}
                value={reason}
              />
            </>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                if (selectedOption) {
                  // Go back to options screen
                  setSelectedOption(null);
                  setSelectedWinner('');
                  // setWinnerTeamName('');
                  setReason('');
                } else {
                  // Close modal
                  setEndMatchModalVisible(false);
                }
              }}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Text style={styles.buttonText}>
                {selectedOption ? 'Back' : 'Cancel'}
              </Text>
            </TouchableOpacity>
                
            {selectedOption && (
              <TouchableOpacity
                style={[
                  styles.button, 
                  styles.endButton, 
                  (isLoading || 
                    (selectedOption === 'cancel' && reason.length <= 4) || 
                    (selectedOption === 'walkover' && !selectedWinner)
                  ) && styles.disabledButton,
                ]}
                onPress={() => handleEndMatch(selectedOption)}
                disabled={
                  isLoading || 
                  (selectedOption === 'cancel' && reason.length < 4) || 
                  (selectedOption === 'walkover' && !selectedWinner)
                }
              >
                <Text style={styles.buttonText}>
                  {isLoading ? 'Submitting...' : 'Submit'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Pressable>
    </Modal>
        

        </View>
        </View>
        <View style={styles.scoreWrap}>
          <View style={styles.scoreContainer}>
            <Text style={styles.score}>{score}</Text>
            {/* <Text style={styles.overs}>({overs})</Text> */}
            <Text style={styles.overs}>
            ({overs}) 
            {isDlsVisible && (
              <Text style={styles.dlsText}> (DLS) </Text>
            )}
          </Text>
          </View>

        <Text style={styles.projectedScore}>
          CRR: {crr} {' '}
          {(!isSecondInnings && !isSecondInningsSuperOver && !SecondSuperOverSecondInnings) ? `PROJECTED SCORE: ${projectedScore}` : ''} 
        </Text>

        {/* <TouchableOpacity onPress={DeleteScorecard} style={styles.resetButton}>
                <Text style={styles.resetButtonText}>Deletefullballdata</Text>
          </TouchableOpacity> */}

        </View> 
         
        <View style={styles.projectedNeedTargetWrap}>
        {runsNeeded !== null && runsNeeded >= 0 && isDls === false &&(
              <Text style={styles.projectedScoreNeed}>
                  {isSecondInnings && !isSuperOver && !isDls ? (
                      runsNeeded !== null && oversLeft !== null ? (
                          oversLeft < 1 
                              ? `Need ${runsNeeded} runs off ${Math.round(oversLeft * 10)} ball${Math.round(oversLeft * 10) > 1 ? 's' : ''}`
                              : `Need ${runsNeeded} runs off ${oversLeft} over${oversLeft > 1 ? 's' : ''}`
                      ) : (
                          'Calculating...'
                      )
                  ) : null}
              </Text>
          )}


        {runsNeeded !== null && runsNeeded > 0 && isDls === false && (
                    <Text style={styles.projectedScoreNeed}>
                        {isSecondInnings && isSecondInningsSuperOver && !SecondSuperOver ? (
                            runsNeeded !== null && oversLeft !== null ? (
                                oversLeft < 1 
                                    ? `Need ${runsNeeded} runs off ${Math.round(oversLeft * 10)} ball${Math.round(oversLeft * 10) > 1 ? 's' : ''}`
                                    : `Need ${runsNeeded} runs off ${oversLeft} over${oversLeft > 1 ? 's' : ''}`
                            ) : (
                                'Calculating...'
                            )
                        ) : null}
                    </Text>
                )}


        {runsNeeded !== null && runsNeeded > 0 && isDls === false && ( 
                    <Text style={styles.projectedScoreNeed}>
                        {isSecondInnings && isSecondInningsSuperOver && SecondSuperOverSecondInnings ? (
                            runsNeeded !== null && oversLeft !== null ? (
                                oversLeft < 1 
                                    ? `Need ${runsNeeded} runs off ${Math.round(oversLeft * 10)} ball${Math.round(oversLeft * 10) > 1 ? 's' : ''}`
                                    : `Need ${runsNeeded} runs off ${oversLeft} over${oversLeft > 1 ? 's' : ''}`
                            ) : (
                                'Calculating...'
                            )
                        ) : null}
                    </Text>
                )}

            {runsNeeded !== null && runsNeeded > 0 && isDls === true && isSecondInnings ? (
                <Text style={styles.projectedScoreNeed}>
                    {oversLeft < 1 
                        ? `Need ${runsNeeded} off ${Math.round(oversLeft * 10)} ball${Math.round(oversLeft * 10) > 1 ? 's' : ''}`
                        : `Need ${runsNeeded} off ${oversLeft} over${oversLeft > 1 ? 's' : ''}`
                    }
                </Text>
            ) : (
                null
            )}

        {(isSecondInnings && !isSuperOver && !isDls ) && (
          <Text style={styles.projectedScoreTarget}>
            TARGET: {FirstInningsScore + 1 }
          </Text>
        )}

         {(isSecondInnings && isSecondInningsSuperOver && !SecondSuperOver && !isDls) && (
          <Text style={styles.projectedScoreTarget}>
            TARGET: {SuperOverFirstInningsScore + 1 }
          </Text>
        )}

        {(isSecondInnings && isSecondInningsSuperOver && SecondSuperOverSecondInnings && !isDls ) && (
          <Text style={styles.projectedScoreTarget}>
            TARGET: {SecondSuperOverFirstInningsScore + 1 }
          </Text>
        )}

        {dlsTarget !== null && dlsTarget >= 0 && isDls && isSecondInnings && !isSuperOver && (
            <Text style={styles.projectedScoreTarget}>
                TARGET:{ dlsTarget}
            </Text>
        )}

        </View>


        <View style={styles.playersContainer}>
          <TouchableOpacity 
          style={[
            styles.playerBox, 
            styles.strikerBox, 
            strikerOnStrike && styles.activePlayerBox,
          ]}
          onPress={() => openReplaceBatsmanModal(true, 'Striker')}
          disabled={striker.score !== '0(0)'} 
          hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
          >
            <Image 
              source={require('../../assets/images/score-card/batterz.png')} 
              style={[styles.playerImage, { opacity: strikerOnStrike ? 1 : 0.5 }]}
            />
            <Text style={styles.playerName}>{truncateName(striker.name)}</Text>
            <Text style={styles.playerScore}>
              {isNaN(Number(striker.score.split('(')[0])) ? '0(0)' : striker.score}
            </Text>
            
            {striker.name !== 'Select Striker' && (
              <TouchableOpacity 
                onPress={() => openReplaceBatsmanModal(true, 'Striker')}
                disabled={striker.score !== '0(0)'} 
                hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
              >
                <Text 
                  style={[
                    styles.replaceText, 
                    (striker.score !== '0(0)') && styles.disabledText
                  ]}
                >
                  Replace
                </Text>
              </TouchableOpacity>
            )}

            {striker.name === 'Select Striker' && (
              <TouchableOpacity onPress={() => openReplaceBatsmanModal(true, 'Striker')} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Text style={styles.replaceText}>Add Striker</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
         

          <TouchableOpacity onPress={openSwapModal} style={styles.swapButton} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
            <Ionicons name="swap-horizontal" size={16} color="#000" />
          </TouchableOpacity>
            <CustomToast
              message={toastMessage}
              visible={toastVisible}
              onHide={() => setToastVisible(false)}
              backgroundColor="#D9534F"
              textColor="#fff"
              borderColor="#D9534F"
            />

            <TouchableOpacity 
            style={[
              styles.playerBox, 
              styles.nonStrikerBox,
              !strikerOnStrike && styles.activePlayerBox
            ]}
            onPress={() => openReplaceBatsmanModal(false, 'nonStriker')}
            disabled={nonStriker.score !== '0(0)'} 
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
            <Image 
              source={require('../../assets/images/score-card/batterz.png')} 
              style={[styles.playerImage, { opacity: strikerOnStrike ? 0.5 : 1 }]}
            />
            <Text style={styles.playerName}>{truncateName(nonStriker.name)}</Text>
            <Text style={styles.playerScore}>
              {isNaN(Number(nonStriker.score.split('(')[0])) ? '0(0)' : nonStriker.score}
            </Text>
             {nonStriker.name !== 'Select Non-Striker' && (
              <TouchableOpacity 
                onPress={() => openReplaceBatsmanModal(false, 'nonStriker')}
                disabled={nonStriker.score !== '0(0)'} 
                hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
              >
                <Text 
                  style={[
                    styles.replaceText, 
                    (nonStriker.score !== '0(0)') && styles.disabledText
                  ]}
                >
                  Replace
                </Text>
              </TouchableOpacity>
            )}
             {nonStriker.name === 'Select Non-Striker' && (
              <TouchableOpacity onPress={() => openReplaceBatsmanModal(false, 'nonStriker')} hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}>
                <Text style={styles.replaceText}>Add Non Striker</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.bowlerContainer}>
        <View style={styles.bowlerImageContainer}>
          <Image 
            source={require('../../assets/images/score-card/bowler2.png')} 
            style={styles.bowlerImage}
          />
        </View>

        <View style={styles.bowlerInfoContainer}>
          <Text style={styles.bowlerName}>
            {truncateName(bowler.name) || 'Select the Bowler'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center',  justifyContent: 'flex-start'  }}>
            {isBowlerStatsLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.bowlerFigures}>{bowler.figures}</Text>
            )}
          </View>
        </View>

          {/* Replace Bowler Button */}
          {bowler.name !== 'Select Bowler' && !isOverCompletedModalVisible &&(
            <TouchableOpacity 
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
              onPress={() => {
                const overs = parseFloat(bowler.figures.split('-')[0]); // Extract overs from figures
                if (overs % 1 !== 0) {
                  setIsInjuryModalVisible(true);
                } else {
                  openReplaceBowlerModal(true, 'bowler');
                }
              }}
              style={styles.replaceBowlerButton}
            >
              <Text style={styles.replaceBowlerText}>
                Replace
              </Text>
            </TouchableOpacity>
          )}

          {/* Add Bowler Button */}
          { bowler.name === 'Select Bowler' &&(
            <TouchableOpacity 
              onPress={() => openReplaceBowlerModal(false, 'bowler')} 
              disabled={bowler.figures !== '0.0-0-0-0'} // Disable if bowler already has stats
              style={[
                styles.replaceBowlerButton, 
                bowler.figures !== '0.0-0-0-0' && styles.disabledButton
              ]}
              hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            >
              <Text 
                style={[
                  styles.replaceBowlerText,
                  bowler.figures !== '0.0-0-0-0' && styles.disabledText
                ]}
              >
                Add Bowler
              </Text>
            </TouchableOpacity>
          )}
        </View>

    
      <View style={styles.runsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={true}>
            {oversBowled === 0 && currentRuns.length === 0 ? (
              <Text style={styles.noRunText}></Text>
            ) : (
              currentRuns.map((run, index) => {
                const { bgColor, fontColor } = getRunStyle(run);
                return (
                  <View key={index} style={[styles.runItem, { backgroundColor: bgColor }]}>
                    <Text style={[styles.runText, { color: fontColor }]}>{run}</Text>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>


      <View style={styles.buttonsContainer}>
        
        <View style={styles.buttonRow}>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible }   value="UNDO"  textColor="#00C9A7" backgroundColor='#f1f1f1'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="0"  textColor="#000000" backgroundColor='#fff'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="1"  textColor="#000000" backgroundColor='#fff'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="2"  textColor="#000000" backgroundColor='#fff'/>
        </View>

        <View style={styles.buttonRow}>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="OUT"  textColor="red" backgroundColor='#f1f1f1'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="3" textColor="#000000" backgroundColor='#fff' />
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="4" textColor="#000000" backgroundColor='#fff'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="6" textColor="#000000"  backgroundColor='#fff'/>
        </View>

        <View style={styles.buttonRow}>
          {/* <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="LB"  textColor="#000000" backgroundColor='#f1f1f1'/> */}
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="WD"  textColor="#000000" backgroundColor='#f1f1f1'/>
          <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="NB"  textColor="#000000" backgroundColor='#f1f1f1'/>
          {/* <RunButton disabled={isBowlerStatsLoading || synchToastVisible } value="BYE" textColor="#000000"  backgroundColor='#f1f1f1'/> */}
          <TouchableOpacity 
            style={[styles.runButton, { backgroundColor: '#f1f1f1' }, isBowlerStatsLoading   && { opacity: 0.5 } ,  synchToastVisible   && { opacity: 0.5 }]}
            onPress={openByeRunsModal}
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            disabled={isBowlerStatsLoading || synchToastVisible || isInningModelClosed}
          >
            <Text style={[styles.runButtonText, { color: '#000000' }]}>BYE</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.runButton, { backgroundColor: '#f1f1f1' }, isBowlerStatsLoading   && { opacity: 0.5 } ,  synchToastVisible   && { opacity: 0.5 }]}
            onPress={openLegByeRunsModal}
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            disabled={isBowlerStatsLoading || synchToastVisible || isInningModelClosed}
          >
            <Text style={[styles.runButtonText, { color: '#000000' }]}>LB</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.runButton, { backgroundColor: '#f1f1f1' }, isBowlerStatsLoading  && { opacity: 0.5 } , synchToastVisible   && { opacity: 0.5 }]}
            onPress={openModal}
            hitSlop={{ top: 0, bottom: 0, left: 15, right: 15 }}
            disabled={isBowlerStatsLoading || synchToastVisible || isInningModelClosed}
          >
            <Text style={[styles.runButtonText, { color: '#000000' }]}>5,8</Text>
          </TouchableOpacity>
        </View>

      </View>
      <ManualRunsModal
        visible={manualRunsModalVisible}
        inputManualRun={inputManualRun}
        setInputManulaRun={setInputManulaRun}
        closeModal={closeModal}
        submitRun={submitRun}
      />
      <ByeRunsModal
        visible={ByeRunsModalVisible}
        onClose={closeByeRunsModal}
        onSelectRun={handleSelectRun}
        strikerName={striker.name}
        nonStrikerName={nonStriker.name}
        bowlerName={bowler.name} 
        strikerData={striker}
        nonStrikerData={nonStriker}
        strikerOnStrike = {strikerOnStrike}
        strikerId = {striker.id}
        nonStrikerId = {nonStriker.id}
        fielders={showAllBowlingTeamPlayers}

        />
      <LegByeRunsModal
        visible={LegByeRunsModalVisible}
        onClose={closeLegByeRunsModal}
        onSelectRun={handleSelectRun}
        strikerName={striker.name}
        nonStrikerName={nonStriker.name}
        bowlerName={bowler.name} 
        strikerData={striker}
        nonStrikerData={nonStriker}
        strikerOnStrike = {strikerOnStrike}
        strikerId = {striker.id}
        nonStrikerId = {nonStriker.id}
        fielders={showAllBowlingTeamPlayers}

        />
      <UndoModal 
      visible={Undo}
      closeModal={closeUndoModal}
      confirmUndo={confirmUndo}
      />
     <ReplaceBatsmanModal
          visible={replaceBatsmanModalVisible}
          closeModal={closeReplaceBatsmanModal}
          confirmReplacement={confirmBatsmanReplacement} 
          players={battingPlayers}
          currentScore={`${score} overs : ${overs}`}
          replacingStriker={replacingStriker}
          playerType={currentPlayerType}
          battingTeam={battingTeam}
          striker={striker} 
          nonStriker={nonStriker}
          currentBatsman={replacingStriker ? striker : nonStriker}
          Wickets = {Wickets}
          selectedOutType={selectedOutType}
          dismissalType= {dismissalDetails}
          matchId={id}
          WicketData = {WicketData}
          ExtraRuns = {ExtraRuns}
          FullDetails = {Fulldetails}
          dismissedPlayers={dismissedPlayers}
          issuperover={isSuperOver} // Pass the issuperover prop
          isSecondInningsSuperOver = {isSecondInningsSuperOver}
          issecondsuperover ={SecondSuperOver} 
          SecondSuperOverSecondInnings = {SecondSuperOverSecondInnings}
          // addRun={addRun}  // Pass addRun function as a prop

        />

      <BowlerReplacementModal
        visible={isInjuryModalVisible}
        onClose={() => setIsInjuryModalVisible(false)}
        onReplace={() => {  
          setIsInjuryModalVisible(false);
          openReplaceBowlerModal(true, 'bowler');
          setisinjuryVisible(true)
        }}
        currentBowler={bowler.name}
      />

      <ReplaceBowlerModal
        visible={replaceBowlerModalVisible}
        closeModal={closeReplaceBowlerModal}
        confirmReplacement={confirmBowlerReplacement}
        players={bowlingPlayers}
        currentScore={`${score} overs : ${overs}`}
        currentBowler={bowler}
        getBowlerTrue = {getBowlerTrue}
        bowlingTeam = {bowlingTeam}
        MaxOvers = {MaxOvers} 
        OversBowledByallBowler = {OversBowledByallBowler}
        getallbowlersstats={() => getallbowlersstats(id)} 
        matchId={id}
        TwooversBowledPlayers = {TwooversBowledPlayers}
        isInjuryModalVisible = {isInjuryModalVisible}
        bowlerOverTracker={bowlerOverTracker}
        setBowlerOverTracker={setBowlerOverTracker}
        handleOverCompletedConfirmation={handleOverCompletedConfirmation}
         clearNextOver={() => SetOverComplete('')}
         issuperover ={isSuperOver} 
        issecondsuperover ={SecondSuperOver} 
        isSecondInningsSuperOver ={isSecondInningsSuperOver}
        setisinjuryVisible = {isinjuryVisible}
      />
      <SwapStrikerModal 
        visible={swapModalVisible} 
        confirmSwap={confirmSwap} 
        closeModal={closeSwapModal}
      />
      <OutTypeModal
        visible={outTypeModalVisible}
        onClose={closeOutTypeModal}
        onSelectOutType={handleOutTypeSelection}
      />
      <DismissalDetailsModal
        visible={dismissalDetailsModalVisible}
        onClose={closeDismissalDetailsModal}
        onConfirm={handleDismissalDetailsConfirm}
        dismissalType={selectedOutType}
        fielders={showAllBowlingTeamPlayers}
        striker={striker}
        nonStriker={nonStriker}
        strikerOnStrike = {strikerOnStrike}
        setDismissalDetails= {dismissalDetails}
        dismissedPlayers={dismissedPlayers}
      />
      <WideballModal
        visible={wideballModalVisible}
        onClose={closeWideballModal}
        onSelectRun={handleWideballRun}
        striker={striker.name}
        nonStriker={nonStriker.name}
        bowler = {bowler}
        strikerId = {striker.id}
        nonStrikerId = {nonStriker.id}
        strikerOnStrike = {strikerOnStrike}
        fielders={showAllBowlingTeamPlayers}
        strikerData={striker}
        nonStrikerData={nonStriker}
      />
      <NoBallModal
        visible={noBallModalVisible}
        onClose={closeNoballModal}
        onSelectRun={handleNoballRun}
        striker={striker.name}
        nonStriker={nonStriker.name}
        bowler = {bowler}
        strikerId = {striker.id}
        nonStrikerId = {nonStriker.id}
        strikerOnStrike = {strikerOnStrike}
        strikerData={striker}
        nonStrikerData={nonStriker}
        fielders={showAllBowlingTeamPlayers}
      />

      {/* overCompleteModal */}
      <Modal
        visible={isOverCompletedModalVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.overModalTitleWrapper}>
                <Text style={styles.modalTitle}>Over Completed</Text>
                <Text style={styles.modalTitle}>Score: {score}</Text>
            </View>
            <View style={styles.runsOverContainer}>
              {oversBowled === 0 && currentRuns.length === 0 ? (
                <Text style={styles.noRunText}></Text>
              ) : (
                currentRuns.map((run, index) => {
                  const { bgColor, fontColor } = getRunStyle(run);
                  return (
                    <View key={index} style={[styles.overRunItem, { backgroundColor: bgColor }]}>
                      <Text style={[styles.overRunText, { color: fontColor }]}>{run}</Text>
                    </View>
                  );
                })
              )}
          </View>
            <Text style={styles.modalText}>Please select a new bowler</Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  if(queueManager.queueSize > 0){
                    setSynchToastVisible(true);
                    setToastMessage('Please wait!!!');
                    return;
                  }
                  setReplaceBowlerModalVisible(true);setIsOverCompletedModalVisible(false)
                }
                  
                }
              >
                <LinearGradient
                  colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{flex:1}}
                >
                  <Text style={styles.modalButtonText}>Select new bowler</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.oversCTA}
                onPress={() => {
                  handleOverCompletedConfirmation(false)
                  SetOverComplete('overcomplete');
                }}
              >
                  <Text style={styles.selectBowler}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>


      <DLSMethodModal
          visible={DLSMethodModalVisible}
          onClose={() => setDLSMethodModalVisible(false)}
          onApplyDLS={handleApplyDLS}
          onApplyVJD={handleApplyVJD}
          score = {score}
          overs = {overs}
          matchid = {id}
          isSecondInnings = {isSecondInnings}
        />

       {/* innings complete modal */}
        <Modal
          visible={isInnnigsCompleteModalVisible}
          transparent={true}
          animationType="slide"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Innings Complete</Text>
              <View>
                {InningsComplete === 'matchcompleted' ? (
                  <>
                    {/* Check if the match is tied */}
                    {matchDetails === 'Match Tied' ? (
                      <>
                        <Text style={styles.modalText}>
                          <Text style={{ fontWeight: 'bold' }}>The match is tied!</Text>
                        </Text>
                        <Text style={styles.modalText}>
                       Prepare for the super over to decide the winner!
                        </Text>
                      </>
                    ) : (
                      <>
                        {/* Display match-winning details */}
                        {/* <Text style={styles.modalText}>
                          <Text style={{ fontWeight: 'bold' }}>{winningTeam} {matchDetails}</Text>
                        </Text> */}
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={[styles.modalText , {fontWeight: 'bold'}]}>
                          {matchDetails.includes("won by") 
                            ? matchDetails 
                            : `The match ended with ${winningTeam} claiming victory!`}
                        </Text>
                        <Ionicons name="trophy" size={23} color="gold" />
                      </View>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {/* First innings completion information */}
                    <Text style={[styles.modalText, { marginBottom: 2 }]}>
                      The first innings has ended with a score of: <Text style={{ fontWeight: 'bold' }}>{score}</Text>
                    </Text>
                    <Text style={[styles.modalText, { marginBottom: 2 }]}>
                      Target to win: <Text style={{ fontWeight: 'bold' }}>{parseInt(score.split('/')[0], 10) + 1}</Text>
                    </Text>
                    <Text style={styles.modalText}>
                      Required run rate: <Text style={{ fontWeight: 'bold' }}>{crr}</Text> runs per over.
                    </Text>
                  </>
                )}
              </View>

              <View style={styles.modalButtonContainer}>
                {InningsComplete === 'matchcompleted' && matchDetails === 'Match Tied' ? (
                  <>
                 <TouchableOpacity
                    style={styles.modalButton}
                    onPress={() => {
                      giveEachTeamOnePoint();
                      setIsInningsCompletedModalVisible(false);
                    }}
                  >
                    <LinearGradient
                      colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.gradientButton}
                    >
                      <Text style={styles.modalButtonText}>Give Each Team 1 Point</Text>
                    </LinearGradient>
                   </TouchableOpacity>
                  {/* New button added for deciding the winner based on boundaries */}
                  <TouchableOpacity
                      style={styles.modalButton}
                      onPress={async () => {
                        if(queueManager.queueSize > 0){
                          setSynchToastVisible(true);
                          setToastMessage('Please wait!!!');
                          return;
                        };
                        calculateWinnerBasedOnBoundaries(); // Logic to handle boundaries winner
                        // setHistoryStack([]);
                        // await AsyncStorage.removeItem('historyStack');
                      }}
                    >
                      <LinearGradient
                        colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                      >
                        <Text style={styles.modalButtonText}>Give Win Based on Boundaries</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    {/* Display button to continue to the Super Over if the match is tied */}

                    <TouchableOpacity
                      style={styles.modalButton}
                      onPress={async () => {
                        setIsInningsCompletedModalVisible(false);
                        startSuperOver(); // Replace with actual logic
                        setIsDlsVisible(false);
                        // setHistoryStack([]);
                        // await AsyncStorage.removeItem('historyStack');
                      }}
                    >
                      <LinearGradient
                        colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                      >
                        <Text style={styles.modalButtonText}>Continue to Super Over</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                    
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.modalButton}
                      onPress={async () => {
                        if(queueManager.queueSize > 0){
                          setSynchToastVisible(true);
                          setToastMessage('Please wait!!!');
                          return;
                        }
                        if (InningsComplete === 'matchcompleted') {
                          setIsInningModelClosed(false)
                          setIsInningsCompletedModalVisible(false); // Close the modal after match completion
                          if (matchOutComeDetails) {
                            handleMatchCompletion(matchOutComeDetails);
                          }
                          // await matchCompleteStatus(id , 'Completed' , '' , '');
                          router.push('/matches'); 
                          await AsyncStorage.removeItem('disabledBowlers');
                          setHistoryStack([]);
                          await AsyncStorage.removeItem('historyStack');
                        } else {
                          setIsInningModelClosed(false);
                          startSecondInnings();
                          setIsInningsCompletedModalVisible(false);
                        }
                      }}
                    >
                      <LinearGradient
                        colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                      >
                        <Text style={styles.modalButtonText}>
                          {InningsComplete === 'matchcompleted' ? "OK" : "Start Second Innings"}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}

                {/* Cancel button available in all cases */}
                <TouchableOpacity
                  style={styles.oversCTA}
                  onPress={() => {
                    setIsInningModelClosed(true);
                    setIsInningsCompletedModalVisible(false);
                  }}
                >
                    <Text style={styles.selectBowler}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>


         {/* Super Over innings complete modal */}
          <Modal
              visible={isSuperOverInningsCompletedModalVisible}
              transparent={true}
              animationType="slide"
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Super Over Complete</Text>
                  <View>
                    {superOverCompleteModal === 'firstinningsdone' ? (
                      <>
                        <Text style={styles.modalText}>
                          The first innings of the Super Over is complete.
                        </Text>
                        <Text style={styles.modalText}>
                          {`Target to win: ${parseInt(score.split('/')[0], 10) + 1}`}
                        </Text>
                      </>
                    ) : (
                      <>
                        {/* If the match ends after the Super Over */}
                        {matchDetails.includes('Match Tied') ? (
                          <>
                            <Text style={styles.modalText}>
                              <Text style={{ fontWeight: 'bold' }}>The match is tied!</Text>
                            </Text>
                            <Text style={styles.modalText}>
                              Prepare for the second super over or decide the winner !
                            </Text>
                          </>
                        ) : (
                          <>
                            {/* <Text style={styles.modalText}>
                              <Text style={{ fontWeight: 'bold' }}>{winningTeam} {matchDetails}</Text>
                            </Text> */}
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={[styles.modalText , {fontWeight: 'bold'}]}>
                              {matchDetails.includes('won by') && !matchDetails.includes('Match Tied')
                                ? matchDetails
                                : `The match ended with ${winningTeam} claiming victory!`}
                            </Text>
                            <Ionicons name="trophy" size={23} color="gold" />
                           </View>
                          </>
                        )}
                      </>
                    )}
                  </View>

                  <View style={styles.modalButtonContainer}>
                    {superOverCompleteModal === 'matchcompleted' && matchDetails.includes('Match Tied') ? (
                      <>
                      <TouchableOpacity
                            style={styles.modalButton}
                            onPress={async () => {
                              giveEachTeamOnePoint();
                              setIsInningsCompletedModalVisible(false);
                              setHistoryStack([]);
                              await AsyncStorage.removeItem('historyStack');
                              
                            }}
                          >
                            <LinearGradient
                              colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.gradientButton}
                            >
                              <Text style={styles.modalButtonText}>Give Each Team 1 Point</Text>
                            </LinearGradient>
                      </TouchableOpacity>

                      <TouchableOpacity
                          style={styles.modalButton}
                          onPress={async () => {
                            if(queueManager.queueSize > 0){
                              setSynchToastVisible(true);
                              setToastMessage('Please wait!!!');
                              return;
                            };
                            calculateWinnerBasedOnBoundaries(); // Logic to handle boundaries winner
                            setHistoryStack([]);
                            await AsyncStorage.removeItem('historyStack');
                          }}
                        >
                          <LinearGradient
                            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                          >
                            <Text style={styles.modalButtonText}>Give Win Based on Boundaries</Text>
                          </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.modalButton}
                          onPress={async () => {
                            if(queueManager.queueSize > 0){
                              setSynchToastVisible(true);
                              setToastMessage('Please wait!!!');
                              return;
                            };
                            setIsSuperOverInningsCompletedModalVisible(false);
                            // Logic to handle after the Super Over completion
                            handleStartNextSuperOver();
                            setHistoryStack([]);
                            await AsyncStorage.removeItem('historyStack');
                          }}
                        >
                          <LinearGradient
                            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                          >
                            <Text style={styles.modalButtonText}>Start Another Super Over</Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <TouchableOpacity
                          style={styles.modalButton}
                          onPress={async () => {
                            if(queueManager.queueSize > 0){
                              setSynchToastVisible(true);
                              setToastMessage('Please wait!!!');
                              return;
                            };
                            if (superOverCompleteModal === 'matchcompleted') {
                              if (matchOutComeDetails) {
                                handleMatchCompletion(matchOutComeDetails);
                              }
                              // await matchCompleteStatus(id, 'Completed' , '' , '');
                              await updateEndmatchDetail(id , matchDetails);
                              router.push('/matches');
                              await AsyncStorage.removeItem('disabledBowlers');
                              setHistoryStack([]);
                              await AsyncStorage.removeItem('historyStack');
                              setIsSuperOverInningsCompletedModalVisible(false);
                            } else {
                              startSecondInningsSuperOver();
                              setIsSuperOverInningsCompletedModalVisible(false);
                            }
                          }}
                        >
                          <LinearGradient
                            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                          >
                            <Text style={styles.modalButtonText}>
                              {superOverCompleteModal === 'matchcompleted' ? 'Ok' : 'Complete Super Over'}
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>

                    )}

                    <TouchableOpacity
                      style={styles.oversCTA}
                      onPress={() => {
                        setIsInningModelClosed(true);
                        setIsSuperOverInningsCompletedModalVisible(false);
                        setSuperOverCompleteModal('firstinningsdone')
                      }}
                    >
                        <Text style={styles.selectBowler}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

         {/* 2nd Super Over innings complete modal */}
              <Modal
                visible={isSecondSuperOverInningsCompletedModalVisible}
                transparent={true}
                animationType="slide"
              >
                <View style={styles.modalContainer}>
                  <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Super Over 2 Complete</Text>
                    <View>
                      {SecondsuperOverCompleteModal === 'firstinningsdone' ? (
                        <>
                          <Text style={styles.modalText}>
                            The first innings of the Super Over is complete.
                          </Text>
                          <Text style={styles.modalText}>
                            {`Target to win: ${parseInt(score.split('/')[0], 10) + 1}`}
                          </Text>
                        </>
                      ) : (
                        <>
                          {/* Check if the match ends after the Super Over */}
                          {matchDetails.includes('Match Tied') ? (
                            <>
                              <Text style={styles.modalText}>
                                <Text style={{ fontWeight: 'bold' }}>The match is tied!</Text>
                              </Text>
                              <Text style={styles.modalText}>
                                Decide the winner!
                              </Text>
                            </>
                          ) : (
                            <>
                              {/* <Text style={styles.modalText}>
                                <Text style={{ fontWeight: 'bold' }}>{winningTeam} {matchDetails}</Text>
                              </Text> */}
                              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <Text style={[styles.modalText , {fontWeight: 'bold'}]}>
                                {matchDetails.includes("won by")
                                  ? matchDetails
                                  : `The match ended with ${winningTeam} claiming victory!`}
                              </Text>
                              <Ionicons name="trophy" size={23} color="gold" />
                            </View>
                            </>
                          )}
                        </>
                      )}
                    </View>

                    <View style={styles.modalButtonContainer}>
                      {SecondsuperOverCompleteModal === 'matchcompleted' && matchDetails.includes('Match Tied') ? (
                        <>
                        <TouchableOpacity
                            style={styles.modalButton}
                            onPress={async () => {
                              if(queueManager.queueSize > 0){
                                setSynchToastVisible(true);
                                setToastMessage('Please wait!!!');
                                return;
                              };
                              giveEachTeamOnePoint();
                              setIsInningsCompletedModalVisible(false);
                              setHistoryStack([]);
                              await AsyncStorage.removeItem('historyStack');
                            }}
                          >
                            <LinearGradient
                              colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.gradientButton}
                            >
                              <Text style={styles.modalButtonText}>Give Each Team 1 Point</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.modalButton}
                            onPress={async () => {
                              if(queueManager.queueSize > 0){
                                setSynchToastVisible(true);
                                setToastMessage('Please wait!!!');
                                return;
                              }
                              calculateWinnerBasedOnBoundaries(); // Logic to handle boundaries winner
                              setHistoryStack([]);
                              await AsyncStorage.removeItem('historyStack');
                            }}
                          >
                            <LinearGradient
                              colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.gradientButton}
                            >
                              <Text style={styles.modalButtonText}>Give Win Based on Boundaries</Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </>
                      ) : (
                        <TouchableOpacity
                          style={styles.modalButton}
                          onPress={async () => {
                            if(queueManager.queueSize > 0){
                              setSynchToastVisible(true);
                              setToastMessage('Please wait!!!');
                              return;
                            }
                            if(SecondsuperOverCompleteModal === 'matchcompleted'){
                              if (matchOutComeDetails) {
                                handleMatchCompletion(matchOutComeDetails);
                              }
                              // await matchCompleteStatus(id , 'Completed' , '' , '');
                              router.push('/matches'); 
                              await AsyncStorage.removeItem('disabledBowlers');
                              setHistoryStack([]);
                              await AsyncStorage.removeItem('historyStack');
                              setIsSuperOverInningsCompletedModalVisible(false);
                            }else{
                              startSecondInningsSecondSuperOver();
                              setIsSecondSuperOverInningsCompletedModalVisible(false);
                            }
                           
                          }}
                        >
                          <LinearGradient
                            colors={['#9D3ADF', '#8542D8', '#4857C6', '#106AB6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                          >
                            <Text style={styles.modalButtonText}>
                              {SecondsuperOverCompleteModal === 'matchcompleted' ? 'Ok' : 'Complete Super Over'}
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.oversCTA}
                        onPress={() => {
                          setIsInningModelClosed(true);
                          setIsSecondSuperOverInningsCompletedModalVisible(false);
                          setSecondSuperOverCompleteModal('firstinningsdone');
                        }}
                      >
                          <Text style={styles.selectBowler}>Close</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>
              <CustomToastPopUp
                visible={slowDowntoastVisible}
                message="⚡ Too fast! ⏳ Wait a moment..."
                duration={2000}
                onHide={() => setSlowDownToastVisible(false)}
              />
              <CustomToastPopUp
                visible={synchToastVisible}
                message={toastMessage}
                duration={500}
                onHide={() => setToastVisible(false)}
              />
              <NetworkChecker/>
              {IsContinuematch  && <View style={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                right: 0, 
                bottom: 0, 
                justifyContent: 'center', 
                alignItems: 'center', 
                backgroundColor: 'rgba(0,0,0,0.2)' 
              }}>
              <LayoutLoader/>
              </View>}

     </View>
  );
};

const getRunStyle = (run:any) => {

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
    case'5,8': return {bgColor: '#FFFFFF', fontColor: '#000000'};
    default:
        // if (run.startsWith('WD')) return { bgColor: '#FEFEDF', fontColor: '#000000' };
        return { bgColor: '#e0e1e1', fontColor: '#000000' };
    }
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  runsText: {
    fontSize: 14,
    fontFamily:'SairaSemiBold'
  },
  description: {
    fontSize: 12,
    color: 'gray',
    marginBottom: 20,
    fontFamily:'SairaSemiBold'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 30,
    overflow: 'hidden',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily:'SairaRegular',
    textAlign:'center',
    paddingVertical:10
  },
  gradientButton: {
    flex: 1,
    borderRadius: 30,
    overflow: 'hidden',
  },  
  banner: {
    height: height * 0.44,
    position: 'relative',
    padding: 15,
  },
  bannerImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.2
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom:0
  },
  teamName: {
    color: 'white',
    fontSize: 18,
    fontFamily:'SairaRegular',
    flex: 1,
    // textAlign: 'center',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  resetButtonText: {
    color: 'white',
    fontFamily:'SairaRegular',
  },
  scoreWrap:{
  flex:1,
  justifyContent:'center',
  alignItems:'center',
  margin:0,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  score: {
    color: 'white',
    fontSize: 30,
    fontFamily:'SairaRegular',
  },
  overs: {
    color: 'white',
    fontSize: 14,
    marginLeft: 10,
    fontFamily:'SairaRegular',
  },
  projectedScore: {
    color: 'white',
    fontSize: 12,
    fontFamily:'SairaRegular',
    textAlign:'center',
    paddingBottom:5
  },
  playersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerBox: {
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal:6,
    width: '40%',
  },
  strikerBox: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  nonStrikerBox: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  activePlayerBox: {
    borderColor: '#FBC638',
    borderWidth: 3,
  },
  playerImage: {
    width: 50,
    height: 50,
    marginBottom: 5,
    borderRadius:50,
    borderWidth:0.1,
    borderColor:'#fff'
  },
  playerName: {
    color: 'white',
    fontSize: 12,
    fontFamily:'SairaRegular',
  },
  playerScore: {
    color: 'white',
    fontSize: 12,
    fontFamily:'SairaSemiBold'
  },
  replaceText: {
    color: '#FBC638',
    fontSize: 12,
    marginTop: 5,
    fontFamily:'SairaRegular'
  },
  bowlerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingVertical:10,
    backgroundColor: '#296073',
    borderBottomWidth: 1,
    borderBottomColor: '#006666',
  },
  bowlerImageContainer: {
    padding: 5,
    marginRight: 10,
  },
  bowlerImage: {
    width: 50,
    height: 50,
    objectFit:'contain',
    tintColor: 'white'
  },
  bowlerImageOriginal:{
    width: 50,
    height: 50,
    borderRadius:40
  },
  bowlerInfoContainer: {
    flex: 1,
  },
  bowlerName: {
    fontSize: 14,
    fontFamily:'SairaRegular',
    color: 'white',
  },
  bowlerFigures: {
    fontSize: 14,
    color: '#E0E0E0',
    fontFamily:'SairaSemiBold'
  },
  replaceBowlerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  replaceBowlerText: {
    color: 'white',
    fontFamily:'SairaRegular',
  },
  runsContainer: {
    flexDirection: 'row',
    backgroundColor: '#296073',
    padding:10,
    paddingVertical:6,
    maxHeight:60,
    height:'100%',
  },
  runsContainerOver: {
    flexWrap : 'wrap' ,
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    padding:10,
    paddingVertical:6,
    maxHeight:60,
    height:'auto',
  },
  overModalTitleWrapper:{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems:'center',
    width:'100%'
  },
  runsOverContainer:{
    flexDirection: 'row',
    backgroundColor: '#F2F2F2',
    flexWrap:'wrap',
    gap:4,
    padding:6
  },
  overRunItem:{
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
  overRunText: {
    fontSize: 10,
    fontFamily:'SairaRegular',
    color: 'white',
  },
  runItem: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    borderRadius: 30,
  },
  runText: {
    fontSize: 12,
    fontFamily:'SairaRegular',
    color: 'white',
  },
  runButton: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth:0.2,
    borderColor:'#e0e1e1'
  },
  runButtonText: {
    fontSize: 16,
    fontFamily:'SairaRegular',
  },
  swapButton: {
    backgroundColor: '#FBC638',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    alignSelf: 'center',
    marginHorizontal: 10,
  },
  swapButtonText: {
    color: '#000000',
    fontFamily:'SairaRegular',
  },
  addButton: {
    marginBottom: 0,
    position: 'absolute',
    right: 5,
  },
  addBowlerButton: {
    marginBottom: 0,
    position: 'absolute',
    left:190,
    bottom: 39
  },
  noRunText: {
    color: 'white', 
    fontSize: 16,       
    fontFamily:'SairaRegular',
    textAlign: 'center',
    padding: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: width * 0.8,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily:'SairaRegular',
    marginBottom: 10,
    color: '#333',
  },
  modalContentWrapper:{

  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  highlightText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4B5563',
    marginBottom: 10,
  },
  subText: {
    fontSize: 20,
    color: '#4B5563',
    marginBottom: 20,
  },
  winnerText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4B5563',
    marginBottom: 10,
  },
  resultText: {
    fontSize: 20,
    color: '#4B5563',
    textAlign: 'center',
  },
  scoreCardWrapper: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
    padding: 15,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  targetCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    padding: 15,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  targetItem: {
    alignItems: 'center',
  },
  scoreCardLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 5,
  },
  targetItemLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 5,
  },
  scoreCardScore: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  targetItemValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalText: {
    fontSize: 16,
    marginVertical: 20,
    textAlign: 'center',
    color: '#666',
    fontFamily:'SairaSemiBold'
  },
  modalButtonContainer: {
    flexDirection: 'column',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    marginVertical: 5,
    borderRadius: 30,
    overflow: 'hidden',
    height:40
  },
  modalButtonText: {
    color: 'white',
    fontFamily:'SairaRegular',
    fontSize: 14,
    margin:'auto',
    textAlign:'center'
  },
  oversCTA: {
    marginVertical: 5,
    borderRadius: 30,
    overflow: 'hidden',
    height: 40,
    backgroundColor: '#F2F2F2',
  },
  selectBowler: {
    color: '#333333',
    fontFamily: 'SairaRegular',
    fontSize: 14,
    margin: 'auto',
    textAlign: 'center',
  },
  superOverText: {
    color: 'rgb(255 201 55)',
  },
  disabledText: {
    color: '#A9A9A9', // Gray color to indicate disabled state
  },
   settingsButton: {
    padding: 10,
    borderRadius: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 60,
    paddingHorizontal: 20,
    alignItems:'flex-end'
  },
  modalContents: {
    backgroundColor: 'white',
    borderRadius: 10,
    overflow: 'hidden',
    width: '50%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  option: {
   padding:16,
   paddingVertical:12
  },
  optionText: {
    fontSize: 14,
    color: '#333',
    fontFamily:'SairaRegular'
  },
  divider: {
    height: 0.2,
    backgroundColor: '#E5E5E5',
  },
   scoreboardModal: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 50,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  scoreboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  scoreboardTitle: {
    fontSize: 20,
    fontFamily:'SairaSemiBold'
  },
  closeButton: {
    padding: 5,
  },
  scoreboardContent: {
    flex: 1,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily:'SairaSemiBold',
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    paddingBottom: 10,
  },
  headerCell: {
    flex: 1,
    fontFamily:'SairaSemiBold',
    textAlign: 'center',
  },
  confirmationModal: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '100%',
    margin:'auto'
  },
  confirmationTitle: {
    fontSize: 20,
    marginBottom: 10,
    textAlign: 'center',
    fontFamily:'SairaSemiBold'
  },
  confirmationText: {
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'left',
    fontFamily:'SairaRegular'
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontFamily:'SairaRegular'
  },
  checkboxLabel: {
    fontSize: 14,
    flex: 1,
    fontFamily:'SairaRegular'
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    backgroundColor: '#E5E5E5',
  },
  okButton: {
    backgroundColor: '#007AFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
   endButton: {
    backgroundColor: '#F44336',
  },
   segmentContainer: {
    flexDirection: 'row',
    width:'100%',
    marginBottom:10,
    gap:5,
  },
  segmentButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  selectedSegment: {
    backgroundColor: '#614092',
    borderColor: '#614092',
  },
  segmentText: {
    fontSize: 16,
    color: '#555',
  },
  selectedSegmentText: {
    color: '#fff',
    fontFamily:'SairaSemiBold'
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 20,
    color: '#333',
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
  fowContainer: {
    backgroundColor: '#fff',
    padding: 8,
    marginBottom: 16,
  },
  fowText: {
    color: '#666',
    marginBottom: 4,
    fontSize:14,
    fontFamily:'SairaSemiBold'
  },
  strikerRow: {
    backgroundColor: '#f5f5f5',
  },
  strikerText: {
    fontFamily:'SairaBold',
    color: '#333',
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
  teamScore: {
    alignItems: 'center',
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
    paddingHorizontal:6
  },
  bowlingTable:{
    backgroundColor: '#fff',
    overflow: 'hidden',
    marginBottom: 12,
  },
  tableBowlerHeader:{
    flexDirection: 'row',
    backgroundColor: '#4a148c',
    padding: 8,
  },
  headerBowlerCell:{
    color: '#fff',
    fontFamily:'SairaBold',
    flex: 1,
    textAlign: 'center',
    fontSize:14
  },
extrasContainer: {
  backgroundColor: '#fff',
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
  overflow: 'hidden'
},
teamDetailHeader: {
  backgroundColor: '#4a148c',
  padding: 12,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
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
  padding: 12,
},
resultText:{
  color:'#4a148c',
  fontSize:14,
  fontFamily:'SairaBold',
  textAlign:'center'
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
ballContainer: {
  width: 30,
  height: 30,
  borderRadius: 30,
  justifyContent: 'center',
  alignItems: 'center',
  marginRight: 5,
  borderWidth: 1,
  borderColor: '#ddd',
},
ballText: {
  fontSize: 9,
  fontFamily:'SairaSemiBold',
},
ballByBallContainer: {
  flexDirection: 'row',
  padding: 10,
  backgroundColor: '#f0f0f0',
},
overSummaryContainer: {
marginVertical: 8,
backgroundColor: '#fff',
overflow: 'hidden',
},
toastContainer: {
  position: 'absolute',
  top: '50%',
  left: 0,
  right: 0,
  alignItems: 'center',
  zIndex: 999,
},
toast: {
  backgroundColor: 'rgba(76, 175, 80, 0.9)', // Semi-transparent green
  padding:4,
  borderRadius: 4,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.3)',
  maxWidth: width,
},
toastText: {
  color: 'white',
  fontSize: 14,
  textAlign: 'center',
  fontFamily:'SairaRegular'
},
projectedScoreTarget:{
  color: '#FBC638',
  fontSize: 12,
  fontFamily:'SairaSemiBold',
  textAlign:'center',
},
projectedScoreNeed:{
  color: '#FBC638',
  fontSize: 12,
  fontFamily:'SairaRegular',
  textAlign:'center',
},
projectedNeedTargetWrap:{
  flex:1,
  justifyContent:'space-between',
  alignItems:'flex-start',
  marginVertical:0,
  marginHorizontal:'auto',
  flexDirection:'row',
  maxWidth:'75%',
  width:'100%',
  paddingVertical:4,
},
dlsText: {
  fontSize: 13, // 10px font size
  color: 'rgba(251, 198, 56, 1.00)', // Yellow color
},
optionButton: {
  backgroundColor: 'rgb(102 45 159)',
  padding: 15,
  borderRadius: 8,
  marginVertical: 5,
},

optionButtonCancel: {
  backgroundColor: 'rgb(216 104 31)',
  padding: 15,
  borderRadius: 8,
  marginVertical: 5,
},
optionButtonText: {
  fontSize: 16,
  textAlign: 'center',
  color : '#fff',
},
});