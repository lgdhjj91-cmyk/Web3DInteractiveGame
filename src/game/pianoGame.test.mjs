import assert from "node:assert/strict";
import {PIANO_KEYS,PIANO_SONGS,advancePiano,pianoStars} from "./pianoGame.ts";
import {getHotspotsForScene} from "../data/hotspots.ts";
for(const song of PIANO_SONGS){
 let state={step:0,mistakes:0};
 state=advancePiano(song.notes,state.step,state.mistakes,1);
 assert.deepEqual(state,{step:0,mistakes:1});
 for(const note of song.notes){assert.ok(PIANO_KEYS[note]);state=advancePiano(song.notes,state.step,state.mistakes,note);}
 assert.equal(state.step,song.notes.length);
 assert.deepEqual(advancePiano(song.notes,state.step,state.mistakes,0),state);
}
assert.deepEqual([0,3,4].map(pianoStars),[3,2,1]);
assert.ok(getHotspotsForScene("musicShop").some(h=>h.modal.variant==="piano"));
assert.deepEqual(getHotspotsForScene("town",{"street-music-piano":{position:[1,2,3]}}).find(h=>h.id==="piano:street").position,[1,2,3]);
const piano={id:"owned",assetId:"music-shop-piano",scene:"room",position:[2,0,1],rotation:[0,0,0],scale:[1,1,1],metadata:{},label:"Piano"};
assert.ok(getHotspotsForScene("room",{},[piano]).some(h=>h.id==="piano:owned"));
assert.ok(!getHotspotsForScene("town",{},[piano]).some(h=>h.id==="piano:owned"));
console.log("Piano melody and interaction checks passed");

const {claimPianoRewardForState,createDefaultQuestState,initializeDailyQuestState,saveQuestState,loadQuestState} = await import('./questStore.ts');
const today=new Date(2026,8,13,23,59), tomorrow=new Date(2026,8,14,0,0);
let wallet={...createDefaultQuestState(),coins:0};
const first=PIANO_SONGS[0];
assert.equal(claimPianoRewardForState(wallet,first.id,first.notes.length-1,today),wallet,'unfinished song pays nothing');
assert.equal(claimPianoRewardForState(wallet,'unknown',42,today),wallet,'unknown song pays nothing');
for(const song of PIANO_SONGS) wallet=claimPianoRewardForState(wallet,song.id,song.notes.length,today);
assert.equal(wallet.coins,30,'six different songs earn 30 coins');
assert.equal(claimPianoRewardForState(wallet,first.id,first.notes.length,today),wallet,'replay cannot double award');
const memory=new Map();const storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
saveQuestState(storage,wallet);wallet=loadQuestState(storage);
assert.equal(claimPianoRewardForState(wallet,first.id,first.notes.length,today),wallet,'reload preserves claims');
wallet=initializeDailyQuestState(wallet,today);
assert.equal(claimPianoRewardForState(wallet,first.id,first.notes.length,today),wallet,'quest initialization preserves claims');
wallet=initializeDailyQuestState(wallet,tomorrow);
wallet=claimPianoRewardForState(wallet,first.id,first.notes.length,tomorrow);
assert.equal(wallet.coins,35,'next local day unlocks reward');
const legacy=createDefaultQuestState();delete legacy.pianoRewardDates;
storage.setItem('pastel-plaza-daily-quests:v1',JSON.stringify(legacy));
assert.deepEqual(loadQuestState(storage).pianoRewardDates,{},'old saves start with unclaimed songs');
console.log('Piano daily reward checks passed');
