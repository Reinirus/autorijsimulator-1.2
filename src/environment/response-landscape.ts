import type {ResponseState} from '../emergency/runtime';
import {poseAt} from '../missions/advanced-course';
import {homeLocal,type Home} from './housing';
import {plotWorld,type Landscape,type Plot,type HomeGarden} from './layout';
export function responseLandscape(r:ResponseState){
 const homes:Home[]=[],layout:Landscape={plots:[],furniture:[],fences:[],gardens:[]},at=(s:number,off:number)=>{const p=poseAt(r.path,s);return {x:p.x+off*Math.cos(p.heading),z:p.z+off*Math.sin(p.heading),heading:p.heading};};
 for(let s=105;s<440;s+=50){if(r.fire&&Math.abs(s-275)<30)continue;for(const side of [-1,1]){const p=at(s,side*11),home={x:p.x,z:p.z,heading:Math.PI/2-p.heading+(side<0?Math.PI:0)};homes.push(home);const beds:HomeGarden['beds']=[{x:-1.4,z:-4.1,w:2,d:1.2,kind:'front'},{x:-4.1,z:0,w:1.2,d:4.8,kind:'side'},{x:4.1,z:0,w:1.2,d:4.8,kind:'side'}];layout.gardens.push({home,beds});}}
 const paddocks:[number,number,Plot['animal']][]=[[130,13,'cow'],[180,-13,'horse'],[330,13,'goat'],[380,-13,'llama']];
 for(const [s,off,animal] of paddocks)layout.plots.push({...at(s,off),id:'response-pasture-'+animal,kind:'pasture',animal,w:12,d:12,betweenHomes:true});
 layout.plots.push({...at(205,-26),id:'response-flower-garden',kind:'garden',animal:'cow',w:16,d:16},{...at(355,26),id:'response-pond',kind:'pond',animal:'cow',w:18,d:18});
 for(const p of layout.plots)if(p.kind!=='garden'){const corners=[plotWorld(p,-p.w/2,-p.d/2),plotWorld(p,p.w/2,-p.d/2),plotWorld(p,p.w/2,p.d/2),plotWorld(p,-p.w/2,p.d/2)];corners.forEach((a,i)=>layout.fences.push({a,b:corners[(i+1)%4]}));}
 for(let s=75,i=0;s<440;s+=12,i++){if(r.fire&&Math.abs(s-275)<24)continue;for(const side of [-1,1]){const p=at(s,side>0?4.8:-8);layout.furniture.push({...p,heading:p.heading+side*Math.PI/2,kind:(['tree','planter','bench','flowers','shrub'] as const)[i%5]});}}
 layout.furniture=layout.furniture.filter(p=>!homes.some(h=>{const q=homeLocal(h,p);return Math.abs(q.x-1.45)<2.2&&q.z> -8&&q.z< -2.5;}));
 // Keep the dog on the sidewalk, away from doors, the carriageway and the fire access.
 const walk={a:at(125,2.8),b:at(145,2.8),y:.07};return {homes,layout,walk};
}
