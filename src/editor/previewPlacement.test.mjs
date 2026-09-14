import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(specifier.startsWith('.')&&!/\.\w+$/.test(specifier))return next(specifier+'.ts',context);throw error;}}});
const memory=new Map();globalThis.window={localStorage:{getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)}};
const {useEditorStore:editor}=await import('./editorStore.ts');
const {useGameStore:game}=await import('../store/gameStore.ts');
const {setRuntimePlayerPosition}=await import('../game/runtimePlayerPosition.ts');
setRuntimePlayerPosition(10,0,20);
for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 game.setState({activeScene:'town',cameraYaw:yaw});
 editor.getState().addObject('bench');
 const first=editor.getState().objects.at(-1).position;
 const dx=first[0]-10,dz=first[2]-20;
 assert.ok(Math.hypot(dx,dz)<1.4,'preview stays close');
 assert.ok(dx*Math.sin(yaw)+dz*Math.cos(yaw)>1,'preview is on camera-facing side');
 editor.setState({pendingPurchase:null});editor.getState().addObject('bench');
 assert.deepEqual(editor.getState().objects.at(-1).position,first,'object count does not move spawn');
 editor.getState().addCustomObject({name:'Cup',url:'/models/custom/cup.glb'},[10,0,20]);
 assert.deepEqual(editor.getState().objects.at(-1).position,first,'custom previews use same spawn');
 editor.setState({storedItems:{bench:1}});editor.getState().addStoredObject('bench',[10,0,20]);
 assert.deepEqual(editor.getState().objects.at(-1).position,first,'inventory uses same spawn');
}
game.setState({activeScene:'room',cameraYaw:0});editor.getState().addObject('bench',[3.4,0,4]);
assert.ok(editor.getState().objects.at(-1).position[0]<=3.5);
assert.ok(editor.getState().objects.at(-1).position[2]<=4.1);
console.log('Preview proximity, camera directions, inventory, and room bounds passed');
