import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { io } from 'socket.io-client';

interface ExtraConfig {
  DEV_API_URL: string;
  API_URL_SAN: string;
  API_URL_SAP: string;
  API_URL_GOKUL: string;
  ASSESTS_URL_DEV: string;
  ASSESTS_URL_SAN: string;
  ASSESTS_URL_SAP: string;
  ASSESTS_URL_GOKUL: string;
  SOCKET_URL_DEV: string;
  SOCKET_URL_SAN: string;
  SOCKET_URL_SAP: string;
  SOCKET_URL_GOKUL: string;
  ENVIRONMENT:'SAN'| 'SAP' |'GOKUL' |'DEV' | 'PRODUCTION';
}

const extra = Constants.expoConfig?.extra as ExtraConfig;

if (!extra) {
  throw new Error('Extra configuration is missing');
}
//   export const API_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://pitchburners.com/api' : 'https://pitchburners.com/api';
//   export const ASSESTS_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://pitchburners.com/uploads' : 'https://pitchburners.com/uploads';
//   export const SOCKET_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://socketpitchburners.geohomefinder.com:3000/': 'https://socketpitchburners.geohomefinder.com:3000/';

//   export const API_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://pitchburners.geohomefinder.com/api' : 'https://pitchburners.geohomefinder.com/api';
//   export const ASSESTS_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://pitchburners.geohomefinder.com/uploads' : 'https://pitchburners.geohomefinder.com/uploads';
//   export const SOCKET_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://pitchburners.gudstart.com:3000' : 'https://pitchburners.gudstart.com:3000';

//   export const API_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://staging.geohomefinder.com/api' : 'https://staging.geohomefinder.com/api';
//   export const ASSESTS_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://staging.geohomefinder.com/uploads' : 'https://staging.geohomefinder.com/uploads';
//   export const SOCKET_URL = extra.ENVIRONMENT === 'PRODUCTION' ? 'https://socketpitchburners.geohomefinder.com:3000/': 'https://socketpitchburners.geohomefinder.com:3000/';

// const BASE_URL = 'http://192.168.70.100';
const BASE_URL = 'http://3.6.211.191';
const test = 'https://pitchburners-socket.upskilllabs.in';
// const BASE_URL = 'http://192.168.29.154';
// const BASE_URL = 'http://192.168.29.39';
// const BASE_URL = 'http://192.168.3.100';
const BASE_PORT = '8000';
export const API_URL = `${BASE_URL}:${BASE_PORT}/api`;
export const ASSESTS_URL = `${BASE_URL}:${BASE_PORT}/uploads`;
export const SOCKET_URL = `${test}`;

// export const API_URL =
//   extra.ENVIRONMENT === 'DEV' ? extra.DEV_API_URL :
//   extra.ENVIRONMENT === 'SAN' ? extra.API_URL_SAN :
//   extra.ENVIRONMENT === 'SAP' ? extra.API_URL_SAP :
//   extra.ENVIRONMENT === 'GOKUL' ? extra.API_URL_GOKUL :
//   extra.API_URL_SAN;

// export const ASSESTS_URL =
//   extra.ENVIRONMENT === 'DEV' ? extra.ASSESTS_URL_DEV :
//   extra.ENVIRONMENT === 'SAN' ? extra.ASSESTS_URL_SAN :
//   extra.ENVIRONMENT === 'SAP' ? extra.ASSESTS_URL_SAP :
//   extra.ENVIRONMENT === 'GOKUL' ? extra.ASSESTS_URL_GOKUL :
//   extra.ASSESTS_URL_SAN;

// export const SOCKET_URL = 
//   extra.ENVIRONMENT === 'DEV' ? extra.SOCKET_URL_DEV :
//   extra.ENVIRONMENT === 'SAN' ? extra.SOCKET_URL_SAN :
//   extra.ENVIRONMENT === 'SAP' ? extra.SOCKET_URL_SAP :
//   extra.ENVIRONMENT === 'GOKUL' ? extra.SOCKET_URL_GOKUL :
//   extra.SOCKET_URL_SAN;

  console.log('ENVIRONMENT:', extra.ENVIRONMENT);
  console.log('Using API_URL:', API_URL);
  console.log('Using STORAGE_URL:', ASSESTS_URL);
  console.log('Using SOCKET_URL', SOCKET_URL);

    export const registerTeam = async (formData: FormData) => {
        const response = await axios.post(`${API_URL}/team/register`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    };


    export const addPlayers = async (formData: FormData) => {
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.post(`${API_URL}/players/add/players`, formData, {
            headers: { 
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}` 
            },
        });
        return response.data;
    };

    export const updatePlayers = async (playerId, formData) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.post(`${API_URL}/players/edit/${playerId}`, formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}` 
                },
            });
            return response.data;
        } catch (error) {
            console.error('Error updating player:', error.response ? error.response.data : error.message);
            throw error;
        }
    };

    export const deletePlayer = async (playerId: number) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.delete(`${API_URL}/players/delete/${playerId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error deleting player:', error.response ? error.response.data : error.message);
            throw error;
        }
    };

    export const fetchTeams = async () => {
        // const token = await AsyncStorage.getItem('authToken');

        try {
            const response = await axios.get(`${API_URL}/teams`, {
                headers: {
                    // 'Authorization': `Bearer ${token}` 
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching teams:', error);
            throw error;
        }
    };

    export const fetchTeamNameandLogo = async () => {
        const token = await AsyncStorage.getItem('authToken');

        try {
            const response = await axios.get(`${API_URL}/team/details`, {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching teams:', error);
            throw error;
        }
    };

    export const LoginTeam = async (email: string, password: string) => {
            const response = await axios.post(`${API_URL}/team/login`, {
                email,
                password,
            });
            
            if (response.status === 200 && response.data.token) {
                await AsyncStorage.setItem('authToken', response.data.token);
            }
            return response.data;
        
    };
    


    export const LoginOut = async () => {
        const token = await AsyncStorage.getItem('authToken');
        try {
            const response = await axios.post(`${API_URL}/team/logout`, {}, {
                headers: {
                    'Authorization': `Bearer ${await AsyncStorage.getItem('authToken')}`
                }
            });

            await AsyncStorage.removeItem('authToken');

            return response.data;
        } catch (error) {
            console.error('Error during logout:', error);
            throw error;
        }
    };


    export const fetchPlayers = async () => {
        const token = await AsyncStorage.getItem('authToken');

        try {
            const response = await axios.get(`${API_URL}/players`, {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching player:', error);
            throw error;
        }
    };


    export const fetchPlayersByTeam = async (teamId: string | string[]) => {
        const token = await AsyncStorage.getItem('authToken');
        
        try {
            const response = await fetch(`${API_URL}/teams/${teamId}/team/players`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch players');
            }

            const data = await response.json();
            return data;
            
        } catch (error) {
            
            console.error("Error fetching players:", error);
            throw error;
        }
    };

    export const fetchPlayingeleven = async (teamId: string | string[], scheduleMatchId: string | number) => {
        const token = await AsyncStorage.getItem('authToken');
        
        try {
            const response = await fetch(`${API_URL}/teams/${teamId}/playingelevens/${scheduleMatchId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch players');
            }

            const data = await response.json();
            return data;
            
        } catch (error) {
            
            console.error("Error fetching players:", error);
            throw error;
        }
    };

    export const updateUserRoles = async (teamIds: number[]) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            };
            const response = await axios.post(`${API_URL}/completed/players`, 
                { teamIds }, 
                { headers }
            );
            await AsyncStorage.removeItem('authToken');
            return response.data;
           
        } catch (error) {
            console.error('Error updating user roles:', error);
            throw error;
        }
    };

    export const checkUserRoleAndTeamStatus = async (userId: number) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            if (!token) {
                console.error('No auth token found');
                return { showToggleMenu: false };
            }
          const response = await axios.get(`${API_URL}/check/role/admin/or/user/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
    
            return response.data;
        } catch (error) {
            console.error('Error checking role and team status:', error);
            return { showToggleMenu: false };
        }
    };

      export const getCurrentUser = async () => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            if (!token) {
                console.error('No auth token found');
                return null;
            }
            const response = await axios.get(`${API_URL}/user`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
    
            if (response.status === 200) {
                const user = response.data;
                return {
                    id: user.id,
                    name: user.name
                };
            }
            console.error('Failed to fetch user details:', response.status);
            return null;
        } catch (error) {
            console.error('Error fetching user details:', error);
            return null;
        }
    };

    export const updateMatchDetails = async (data) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.post(`${API_URL}/start/store/matches`, data, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
    
            if (response.status !== 200) {
                throw new Error('Failed to update match details');
            }
    
            return response.data; // You are returning response.data directly here
        } catch (error) {
            console.error('Error updating match details:', error);
            throw error;
        }
    };
    

    export const fetchTeamCaptain = async (teamId: string | string[]) => {
        const token = await AsyncStorage.getItem('authToken');
        
        const teamIds = Array.isArray(teamId) ? teamId.join(',') : teamId;
        
        try {
            const response = await fetch(`${API_URL}/teams/${teamIds}/team/players/captain`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
    
            if (!response.ok) {
                throw new Error('Failed to fetch players');
            }
    
            const data = await response.json();
            return data;
            
        } catch (error) {
            console.error("Error fetching captain:", error);
            throw error;
        }
    };

    export const fetchPlayersDetailsByTeam = async (teamId: string | string[]) => {
        const teamIdString = Array.isArray(teamId) ? teamId.join(',') : teamId;
        try {
            const response = await fetch(`${API_URL}/teams/${teamIdString}/team/details/players`);
            
            if (!response.ok) {
                const errorMessage = `Error: ${response.status} ${response.statusText}`;
                console.error(errorMessage);
                throw new Error(errorMessage);
            }
    
            const data = await response.json();
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid data format');
            }
            return data;
            
        } catch (error) {
            console.error("Error fetching players:", error);
            throw error;
        }
    };
    

    export const ScheduledMatches = async () => {
        const token = await AsyncStorage.getItem('authToken');
        try {
            const response = await axios.get(`${API_URL}/Scheduled/Matches`, {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            });
            return response.data.ScheduledMatches;
        } catch (error) {
            console.error('Error fetching matches:', error);
            throw error;
        }
    };

    export const getTeamData = async (id: string) => {
        const token = await AsyncStorage.getItem('authToken');

        try {
            const response = await axios.get(`${API_URL}/get-team-data/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching team data:', error);
            throw error;
        }
    };

    export const UmpiresAndScorers = async () => {
        const token = await AsyncStorage.getItem('authToken');
        try {
            const response = await axios.get(`${API_URL}/umpires/scorers`, {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching umpires and scorers:', error);
            throw error;
        }
    };

    export const MatchFixtures = async () => {
        try {
            const response = await axios.get(`${API_URL}/Match/Fixtures`);
            return response.data;
        } catch (error) {
            console.error('Error fetching matches:', error);
            throw error;
        }
    };

    export const getInningsDetails = async (matchId: number, isSecondInnings: boolean  , isSuperOver : boolean , isSecondInningsSuperOver : boolean , SecondSuperOver : boolean , SecondSuperOverSecondInnings: boolean) => {
        try {
          const token = await AsyncStorage.getItem('authToken');
          
          const response = await axios.get(`${API_URL}/matches/${matchId}/getInningsDetails/${isSecondInnings}/${isSuperOver}/${isSecondInningsSuperOver}/${SecondSuperOver}/${SecondSuperOverSecondInnings}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
      
          if (response.status === 200) {
            return response.data;
          } else {
            throw new Error('Failed to fetch batting first details');
          }
        } catch (error) {
          console.error('Error fetching batting first details:', error);
          throw error;
        }
      };
      
    
      export const saveBallData = async (data: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); 
            const response = await axios.post(
                `${API_URL}/ball-by-ball`, data,
                { 
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                } 
            );
            return response.data;
        } catch (error) {
            console.error('Error saving ball data', error);
            throw error; 
        }
    };
    export const checkScheduledMatchStatus= async(matchId: any) => {
        try {
            const response = await axios.get( `${API_URL}/checkScheduledMatchStatus/${matchId}`);
            return response.data;
        }catch(err) {
            console.error('Error checking match status', err);
            throw err;
        }
    };
    export const getSquadsPlayers = async(squadData: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); 
            const response = await axios.post(
                `${API_URL}/getSquadsPlayers`, squadData,
                { 
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                } 
            );
            return response.data;
        }catch(err) {
            console.error('Error checking match status', err);
            throw err;
        }
    }
    
    export const getPresentMatchData = async(matchId: any) => {
        try {
            const response = await axios.get(`${API_URL}/getPresentMatchData/${matchId}`);
            return response.data;
        }catch(err) {
            console.error('Error checking match status', err);
            throw err;
        }
    }

    export const getBowlerStats = async ( matchId: any,bowlerId: any,isSuperOver: boolean, isSecondInningsSuperOver: boolean
      ) => {
        try {
          const token = await AsyncStorage.getItem('authToken');
          const response = await axios.get(
            `${API_URL}/bowling-stats/${matchId}/${bowlerId}`,
            {
              params: {
                isSuperOver,
                isSecondInningsSuperOver,
              },
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }
          );
          return response.data;
        } catch (err) {
          console.error('Error checking match status', err);
          throw err;
        }
      };
      
    export const getallbowlersstats = async(matchId: any ) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); 
            const response = await axios.get(
                `${API_URL}/bowling/full/stats/${matchId}`,
                { 
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                } 
            );
            return response.data;
        }catch(err) {
            console.error('Error checking match status', err);
            throw err;
        }
    }

    export const deleteLastBallData = async (matchId: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); // Retrieve token from storage
    
            if (!token) {
                throw new Error('Authorization token not found');
            }
    
            const response = await axios.delete(`${API_URL}/ball-data/${matchId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`, // Add Bearer token
                    'Content-Type': 'application/json',
                },
            });
    
            return response.data; // Return response data
        } catch (error) {
            console.error('Error deleting last ball data:', error); // Log the error
            throw error; // Rethrow the error for further handling
        }
    };

    export const getAllVenues = async () => {
        try {
        const response = await axios.get(`${API_URL}/venues`);
          return response.data;
        } catch (err) {
          console.error('Error fetching venues', err);
          throw err;
        }
      };
    
    
export const updateMatchPlayers = async(playersData:any) => {
    try {
        const token = await AsyncStorage.getItem('authToken'); 
        const response = await axios.post(
            `${API_URL}/updateMatchPlayers`, playersData,
            { 
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            } 
        );
        return response.data;
    }catch(err) {
        console.error('Error updating match players', err);
        throw err;
    }
}


export const getGroupBasedTeams = async (tournamentId = null) => {
    try {
        let url = `${API_URL}/groupBasedTeam`;
        if (tournamentId) {
            url += `?tournament_id=${tournamentId}`;
        }
        const response = await axios.get(url);
        return response.data;
    } catch (err) {
        console.error('Error fetching group-based teams', err);
        throw err;
    }
};
export const saveMatchScore = async (inningsData: any) => {
    try {
        const token = await AsyncStorage.getItem('authToken'); 
        const response = await axios.post(`${API_URL}/match/score`, {
            match_id: inningsData.matchId, 
            team_id: inningsData.teamId,
            total_runs: inningsData.score,
            total_wickets: inningsData.wickets,
            overs_faced: inningsData.oversFaced,
            run_rate: inningsData.runRate,
            extras: inningsData.extras,
            is_batting: 1,  
            projected_score: inningsData.projectedScore,
            firstinning : inningsData.firstinning,
            secondInning : inningsData.secondInning,
            isWinning : inningsData.isWinning ,
            isTied : inningsData.isTied ,
            totalFours : inningsData.total_fours,
            totalSixes : inningsData.total_sixes,
        }, 
        {  
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        
        return response.data;
        // console.log('Match score saved:', response.data);
    } catch (error) {
        console.error('Error saving match score:', error);
    }
};

    export const saveSecondSuperOverScore = async (inningsData: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); 
            const response = await axios.post(`${API_URL}/match/superover/two/score`, {
                match_id: inningsData.matchId, 
                matchScoreId : inningsData.matchScoreId ,
                team_id: inningsData.teamId,
                total_runs: inningsData.score,
                total_wickets: inningsData.wickets,
                overs_faced: inningsData.oversFaced,
                run_rate: inningsData.runRate,
                extras: inningsData.extras,
                is_batting: 1,  
                projected_score: inningsData.projectedScore,
                firstinning : inningsData.firstinning,
                secondInning : inningsData.secondInning,
                isWinning : inningsData.isWinning ,
                isTied : inningsData.isTied ,
                totalFours : inningsData.total_fours,
                totalSixes : inningsData.total_sixes,
            }, 
            {  
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });
            
            return response.data;
            // console.log('Match score saved:', response.data);
        } catch (error) {
            console.error('Error saving match score:', error);
        }
    };

    export const saveSuperOverScore = async (inningsData: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken'); 
            const response = await axios.post(`${API_URL}/match/superover/score`, {
                match_id: inningsData.matchId, 
                matchScoreId : inningsData.matchScoreId ,
                team_id: inningsData.teamId,
                total_runs: inningsData.score,
                total_wickets: inningsData.wickets,
                overs_faced: inningsData.oversFaced,
                run_rate: inningsData.runRate,
                extras: inningsData.extras,
                is_batting: 1,  
                projected_score: inningsData.projectedScore,
                firstinning : inningsData.firstinning,
                secondInning : inningsData.secondInning,
                isWinning : inningsData.isWinning ,
                isTied : inningsData.isTied ,
                totalFours : inningsData.total_fours,
                totalSixes : inningsData.total_sixes,
            }, 
            {  
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });
            
            return response.data;
            // console.log('Match score saved:', response.data);
        } catch (error) {
            console.error('Error saving match score:', error);
        }
    };

    export const getMatchScore = async (matchId: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/match/${matchId}/score`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching match score:', error);
            throw error;
        }
    };


    export const getSuperOverMatchScore = async (matchId: number) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/match/${matchId}/superover/score`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching match score:', error);
            throw error;
        }
    };


    export const getSecondSuperOverMatchScore = async (matchId: number) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/match/${matchId}/superover/two/score`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching match score:', error);
            throw error;
        }
    };

export const getCurrentTeamScore = async (matchId:any) => {
   try {
    const response = await axios.get(`${API_URL}/getCurrentTeamScore/${matchId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
};

export const fetchSummary = async (matchId:any) => {
   try {
    const response = await axios.get(`${API_URL}/fetchSummary/${matchId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
};

export const getUptoMatchData = async (matchId:any) => {
   try {
    const response = await axios.get(`${API_URL}/getUptoMatchData/${matchId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
};
export const updatePointsTable = async (matchDetails: any) => {
    try {
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.post(
            `${API_URL}/update-points`,
            matchDetails,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response;
    } catch (err) {
        console.error('Error updating points table', err);
        throw err;
    }
};

export const getInningStatus = async({matchId, inning}:any) => {
   try {
    const response = await axios.get(`${API_URL}/getInningStatus/${matchId}/${inning}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
}


export const getScoreBoardUptoData = async(matchId:any) => {
   try {
    const response = await axios.get(`${API_URL}/getScoreBoardUptoData/${matchId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
}
export const getScoreBoardPresentData = async(matchId:any) => {
   try {
    const response = await axios.get(`${API_URL}/getScoreBoardPresentData/${matchId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching Batting team score', err);
      throw err;
    }
}
    export const MatchStats = async(matchId: any) => {
    
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(
                `${API_URL}/match/stats/${matchId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response;

        } catch (err) {
            console.error('Error updating points table', err);
            throw err;
        }
    };


    export const getMatchStatus = async (id: any, status: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/match-status/${id}`, {
                params: { status }, 
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching match status:", error);
            throw error;
        }
    };
    
    export const DeleteFullballdata = async () => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/delete/fullballdata`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error deleting ball data:", error);
            throw error;
        }
    };

    export const matchCompleteStatus = async (id: any, status : any , details: any, winningteam: any) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.post(
                `${API_URL}/change/match/status/${id}`,
                { 
                    status,
                    details,
                    winningteam,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data;
        } catch (error) {
            console.error("Error updating match status:", error);
            throw error;
        }
    };
    
    export const getActivePlayers = async (matchId: string) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.get(`${API_URL}/match/${matchId}/active-players` ,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data.players;
        } catch (error) {
            console.error('Error fetching active players:', error);
            return [];
        }
    };

    export const getBattingStats = async(tournamentId: any) => {
        const token = await AsyncStorage.getItem('authToken');

        const response = await axios.get(`${API_URL}/batting-stats?tournament_id=${tournamentId}` ,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
      }
    
      export const getBowlingStats = async(tournamentId: any) =>{
        const token = await AsyncStorage.getItem('authToken');

        const response = await axios.get(`${API_URL}/bowling-stats?tournament_id=${tournamentId}`, 
             {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
        );
        return response.data;
      }
    
      export const getTeams = async() =>{
        const token = await AsyncStorage.getItem('authToken');

        const response = await axios.get(`${API_URL}/teams/stats`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
      }
    
      export const getTournaments = async() =>{
        const token = await AsyncStorage.getItem('authToken');

        const response = await axios.get(`${API_URL}/tournaments` , 
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
      }
    
      export const getLeadingBatters = async (tournamentId: number, teamName = null) =>{
        const token = await AsyncStorage.getItem('authToken');

        let url = `${API_URL}/leading-batters?tournament_id=${tournamentId}`;
        if (teamName) {
          url += `&team=${encodeURIComponent(teamName)}`;
        }
        

        const response = await axios.get(url, 
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }
          );
        return response.data;
      }
    
      export const  getLeadingBowlers = async (tournamentId: number, teamName = null) =>{
        const token = await AsyncStorage.getItem('authToken');
        let url = `${API_URL}/leading-bowlers?tournament_id=${tournamentId}`;
        if (teamName) {
          url += `&team=${encodeURIComponent(teamName)}`;
        }
        const response = await axios.get(url, 
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }
          );
        return response.data;
      }


     export const fetchBallByBallData = async (matchId: any) => {
        try {
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.get(`${API_URL}/match/${matchId}/ball-by-ball`, 
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;

        } catch (error) {
          console.error('Error fetching ball-by-ball data:', error);
        }
      };

      export const updateEndmatchDetail = async (matchId: any, matchDetail: any) => {
        try {
          const token = await AsyncStorage.getItem('authToken');
          const response = await axios.post(
            `${API_URL}/update/match/${matchId}/detail`, 
            { matchDetail }, 
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }
          );
          return response.data;
        } catch (error) {
          console.error('Error updating match details:', error);
        }
      };
      
      export const saveMatchState = async (matchId: number, stateData: Record<string, any>) => {
        try {
          const token = await AsyncStorage.getItem('authToken'); 
          const response = await axios.post(
            `${API_URL}/saveState`,
            { match_id: matchId, state_data: stateData },
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
            }
          );
          return response.data; 
        } catch (error) {
          console.error('Error saving state:', error);
          throw error; 
        }
      };
      
      export const getMatchState = async (matchId: number) => {
        try {
          const token = await AsyncStorage.getItem('authToken'); 
          const response = await axios.get(`${API_URL}/getState/${matchId}`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          });
          return response.data; 
        } catch (error) {
          console.error('Error fetching state:', error);
          throw error; 
        }
      };

    export const getScoreCardScoreBoardData = async(matchId:any) => {
    try {
        const response = await axios.get(`${API_URL}/getScoreCardScoreBoardData/${matchId}`);
        return response.data;
        } catch (err) {
        console.error('Error fetching Batting team score', err);
        throw err;
        }
    }

    export const getRetiredPlayerData = async (playerId: number, matchId: number) => {
        try {
          const token = await AsyncStorage.getItem('authToken'); 
          const response = await axios.post(
            `${API_URL}/player/retired-data`, 
            { player_id: playerId, match_id: matchId }, 
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
            }
          );
          return response.data;
        } catch (error) {
          console.error('Error fetching retired player data:', error);
          throw error;
        }
      };

      export const publishMVP = async (requestData: { match_id: number; team_id: number; player_id: number; mvp_id?: number }) => {
        try {
          const token = await AsyncStorage.getItem('authToken');
          const response = await fetch(`${API_URL}/mvp/publish`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(requestData),
          });
      
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to publish MVP');
          }
      
          const data = await response.json();
          if (data.status === 'error') {
            throw new Error(data.message);
          }
      
          return data;
        } catch (error) {
          console.error('Error publishing MVP:', error);
          throw error;
        }
      };
      
      
      export const getMVP = async (matchId: number) => {
        try {
          const response = await fetch(`${API_URL}/mvp/${matchId}`, {
            headers: {
              'Accept': 'application/json'
            }
          });
      
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch MVP');
          }
      
          const data = await response.json();
          if (data.status === 'error') {
            throw new Error(data.message);
          }
      
          return data;
        } catch (error) {
          console.error('Error fetching MVP:', error);
          throw error;
        }
      };


      export const uploadMatchImage = async (matchId: string, base64Image: string) => {
        try {
          const response = await fetch(`${API_URL}/upload-match-image`, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              match_id: matchId,
              image: base64Image
            })
          });
      
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || 'Failed to upload image');
          }
      
          return data;
        } catch (error) {
          throw error;
        }
      };
      
      export const getMatchImages = async (matchId: string): Promise<string[]> => {
        try {
          const response = await fetch(`${API_URL}/match-images/${matchId}`);
          const data  = await response.json();
          
          if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch images');
          }
      
          return data.images;
        } catch (error) {
          throw error;
        }
      };
      
      export const deleteMatchImage = async (imageId: string) => {
        try {
          const response = await fetch(`${API_URL}/match-images/${imageId}`, {
            method: 'DELETE',
          });
          
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || 'Failed to delete image');
          }
      
          return data;
        } catch (error) {
          throw error;
        }
      };
      
export const initiateSocket = () => {
    const socket  = io(SOCKET_URL, {
        secure: true,
        transports: ['websocket'],
        reconnection: true,
        rejectUnauthorized: false  // This might be necessary for local development with self-signed SSL
    });

    return socket;
}

export const getDlsParScore = async (matchId: any, Appliedovers: any, score: any, secondinningsovers: any) => {

   try {
          const token = await AsyncStorage.getItem('authToken'); 
          const response = await axios.post(
            `${API_URL}/getDlsParScore`, 
            {match_id: matchId , oversChanges : Appliedovers , secondinningscore : score  , secondinningsovers : secondinningsovers }, 
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
            }
          );
          return response.data;
        } catch (error) {
          console.error('Error fetching retired player data:', error);
          throw error;
        }
}

export const getBallByBallDataId = async (matchId: any) => {
    const token = await AsyncStorage.getItem('authToken');
    try {
      const response = await axios.get(`${API_URL}/ball-by-ball/id/${matchId}`, {
        headers: {
            'Authorization': `Bearer ${token}` 
        }
    }); 
      return response.data;
    } catch (error) {
      console.error('Error fetching ball by ball data:', error);
      throw error;
    }
  };
export const storeDls = async (body: {matchId: any, dls: string}) => {
   try {
        const token = await AsyncStorage.getItem('authToken'); 
        const response = await axios.post(
        `${API_URL}/store-dls`, 
        body,
        {
            headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching retired player data:', error);
        throw error;
    }
}

export const getDataForGallery = async () => {

    try {
        const response = await axios.get(`${API_URL}/galleries/all`);
        return response.data.galleries;
    } catch (error) {
        console.error('Error fetching gallery:', error);
        throw error;
    }
};

export const getDataForPartners = async () => {

    try {
        const response = await axios.get(`${API_URL}/partners/all`);
        return response.data.partners;
    } catch (error) {
        console.error('Error fetching partners:', error);
        throw error;
    }
};

export const fetchMatchTeamAandTeamB = async(matchId : any)=>{
    try {
        const token = await AsyncStorage.getItem('authToken'); 
        const response = await axios.get(
        `${API_URL}/get-Two-teams/${matchId}`,
        {
            headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (err) {
        console.error('Error fetching retired player data:', err);
        throw err;
    }
}


export const updateWalkoverMatch = async (id: any, selectedWinner : any) => {
        try {
            const token = await AsyncStorage.getItem('authToken');
            const response = await axios.post(
                `${API_URL}/update-walkover-matches/${id}`,
                { 
                    selectedWinner,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data;
        } catch (error) {
            console.error("Error updating match status:", error);
            throw error;
        }
    }


export const createPenalty = async (data: any)  => {
    try{
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.post(
            `${API_URL}/match/penalties`,
            { 
                ...data,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    }
    catch(err) {
        console.error("Error creating penalty", err);
    }
}

export const updatePenalty = async (id: number, data: any)  => {
    try{
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.put(
            `${API_URL}/match/${id}/penalties`,
            { 
                ...data,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    }
    catch(err) {
        console.error("Error creating penalty", err);
    }
}
export const listPenalty = async (id: number, inning: number) =>  {
    try{
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.get(
            `${API_URL}/match/${id}/penalties/${inning}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    }
    catch(err) {
        console.error("Error listing penalty", err);
    }
}


export const deletePenalty = async (id: number) =>  {
    try{
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.delete(
            `${API_URL}/match/${id}/penalties`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    }
    catch(err) {
        console.error("Error deleting penalty", err);
    }
}