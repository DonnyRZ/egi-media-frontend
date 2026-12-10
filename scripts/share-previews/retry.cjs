const {capture}=require('./capture.cjs');

// Each attempt creates a fresh page; a transient navigation/API timeout must
// not discard a good cached preview or fail the entire refresh immediately.
async function captureWithRetry(context,origin,target,previous,attempt=capture,pause=()=>new Promise(resolve=>setTimeout(resolve,1000))){
 try{return await attempt(context,origin,target,previous)}
 catch{await pause();return attempt(context,origin,target,previous)}
}

module.exports={captureWithRetry};
