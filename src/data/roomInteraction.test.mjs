import assert from "node:assert/strict";
import { getHotspotsForScene, isPositionWithinHotspot } from "./hotspots.ts";
for (const item of getHotspotsForScene("room").filter(item=>!item.action)) {
 assert.equal(isPositionWithinHotspot(item,[item.position[0]+4,0,item.position[2]]),true, `${item.id} can be reached across furniture`);
 assert.equal(isPositionWithinHotspot(item,[item.position[0]+20,0,item.position[2]]),false);
}
const exit=getHotspotsForScene("room").find(item=>item.action);
assert.equal(isPositionWithinHotspot(exit,[exit.position[0]+4,0,exit.position[2]]),false,"exit keeps its normal reach");
