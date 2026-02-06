import { deleteLastBallData, saveBallData } from "@/app/services/service";
class CricketQueueManager {
    private static instance: CricketQueueManager;
    private activeRequests = 0;
    private queue: Map<number, any> = new Map();
    private currProcessingReq: any = null;
    private lastRequestTime: Map<string, number> = new Map(); // Track user request timestamps
    private processing = false;
    private interval: number = 1; // 1ms
    private MAX_CONCURRENT = 6;
    private static INTERVAL = 30000; // 30 sec in ms
    private static BAD_REQUEST = 'ERR_BAD_REQUEST';
    private static TOO_MANY_ATTEMPTS_CODE = 429;
    private static TOO_MAY_ATTEMPTS_INTERVAL = CricketQueueManager.INTERVAL + 15000; // 45sec in ms

    private static NET_WORK_ERROR = 'ERR_NETWORK'; //no internet
    private static NET_WORK_ERROR_INTERVAL = CricketQueueManager.INTERVAL / 10; // 3sec in ms

    private static BAD_RESPONSE  =  "ERR_BAD_RESPONSE"; // internal server error
    private static BAD_RESPONSE_CODE  =  500;
    private static BAD_RESPONSE_INTERVAL  =  CricketQueueManager.INTERVAL * 4; // 2min in ms
    
    private undoQueue: Map<number, any> = new Map();
    private currUndoReq:any  = null;
    private UNDO_MAX_COUNT: number = 1;
    private undoInterval: number = 1;

    static getInstance() {
        if (!CricketQueueManager.instance) {
            CricketQueueManager.instance = new CricketQueueManager();
        }
        return CricketQueueManager.instance;
    }

    async processBallData(
        UserId: string,                  // User ID to track requests
        ballData: any,                   // The ball data to be saved
        onSuccess: (response: any) => void, 
        onError: (error: any) => void,   
        onWarn: (warnMsg: any, visible: any) => void,
        socketEmit?: (event: string, matchId: string) => void,
    ) {
        this.queue.set(Date.now(), { UserId, ballData, onSuccess, onError, saveBallData, socketEmit, onWarn });
        if(this.queue.size === 1) {
            this.processQueue();
        }

        if(this.queue.size > 2) {
            onWarn('Please wait, the network is slow ⏳', true);
        }
    }

    private async sendRequest(item: any) {
        const {ballData, onSuccess, onError, socketEmit, onWarn} = item;
        try {
            const res = await saveBallData(ballData);
            const resStatus = res.status;

            if(resStatus === 200) {
                await onSuccess(res);
                if (socketEmit) {
                    socketEmit("set-present-match-data", ballData.match_id);
                    socketEmit("update-match-score", ballData.match_id);
                }
                this.queue.delete(this.currProcessingReq);
                this.currProcessingReq = null;
                this.interval = 1;
                if(this.queue.size < 2) {
                    onWarn();
                }
            }else {
                throw new NetWorkError(res.message, res.error, 'NOT_SYNCED_WITH_DB', res);
            }
        }catch(err: any) {
            onError(err, err?.response?.synced);
            if(err.code === CricketQueueManager.BAD_REQUEST) {
                if(err?.response?.status === CricketQueueManager.TOO_MANY_ATTEMPTS_CODE) {
                    this.interval = CricketQueueManager.TOO_MAY_ATTEMPTS_INTERVAL;
                }else {
                    console.error('something went wrong');
                }
            }

            if(err.code === CricketQueueManager.NET_WORK_ERROR){
                this.interval = CricketQueueManager.NET_WORK_ERROR_INTERVAL;
            }

            if(err.code === CricketQueueManager.BAD_RESPONSE) {
                if(err?.response?.status === CricketQueueManager.BAD_RESPONSE_CODE) {
                    this.interval = CricketQueueManager.BAD_RESPONSE_INTERVAL; 
                }
            }
        }
    }

    private async processQueue() {
        if (this.queue.size === 0 || this.queue.size > this.MAX_CONCURRENT) {
            return;
        }
        
        let item = this.queue.get(this.currProcessingReq);

        if(!item) {
            item = [...this.queue.keys()].shift();
            this.currProcessingReq = item;
            item = this.queue.get(item);
        }
        
        if (item) {
            await this.sendRequest(item);
            setTimeout(() => {
                this.processQueue();
            }, this.interval);
        }
    }
    get pendingRequest() {
        return this.queue;
    }

    public async addUndoReq(matchId: any, socketEmit: any, onSuccess: any, onError: any, toast: any) {
        this.undoQueue.set(Date.now(), {matchId, socketEmit, onSuccess, onError, toast});
        this.processUndoReq();
    }

    public async processUndoReq() {
        if (this.undoQueue.size === 0 || this.undoQueue.size > this.UNDO_MAX_COUNT) {
            return;
        }
        
        let item = this.undoQueue.get(this.currUndoReq);
        if(!item) {
            item = [...this.undoQueue.keys()].shift();
            this.currUndoReq = item;
            item = this.undoQueue.get(item);
        }

        if(item) {
            await this.sendUndoReq(item);
            setTimeout(() => {
                this.processUndoReq();
            }, this.undoInterval);
        }
    }

    public async sendUndoReq({matchId, socketEmit, onSuccess, onError, toast}: any) {
        try {
            // toast('Please wait!!', true);
            const res = await deleteLastBallData(matchId);
            
            if(res.status && res.status === 200) {
                await onSuccess(res?.synced);
                // toast('', false);
                this.undoQueue.delete(this.currUndoReq);
                this.currUndoReq = null;
                this.undoInterval = 1;
            }else {
                throw new NetWorkError(res?.message, res?.error, 'NOT_SYNCED_WITH_DB', res);
            }
        }catch(err: any) {

            if(err.code === CricketQueueManager.BAD_REQUEST) {
                if(err?.response?.status === CricketQueueManager.TOO_MANY_ATTEMPTS_CODE) {
                    this.undoInterval = CricketQueueManager.TOO_MAY_ATTEMPTS_INTERVAL;
                }else {
                    console.error('something went wrong');
                }
            }

            if(err.code === CricketQueueManager.NET_WORK_ERROR){
                this.undoInterval = CricketQueueManager.NET_WORK_ERROR_INTERVAL;
            }

            if(err.code === CricketQueueManager.BAD_RESPONSE) {
                if(err?.response?.status === CricketQueueManager.BAD_RESPONSE_CODE) {
                    this.undoInterval = CricketQueueManager.BAD_RESPONSE_INTERVAL; 
                }
            }
            console.warn('code => ', err.code);
            console.warn('msg => ', err?.response?.status)
        }
    }

    get queueSize():number {
        return this.queue.size;
    }
}

class NetWorkError extends Error {
    constructor(public name: string, errorMsg: string, public code: string, public response: any) {
        super(errorMsg);
    }
}
export const queueManager = CricketQueueManager.getInstance();
