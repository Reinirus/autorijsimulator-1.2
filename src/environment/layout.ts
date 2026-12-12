import {homes,homeLocal} from './housing';
import {ROUTES} from '../missions/route';
import {COURSES,poseAt,projection,lengths,type Point} from '../missions/advanced-course';
import {JOURNEYS} from '../missions/journey-course';
import {SERVICE_TRIP,serviceOnRoad} from '../missions/service-trip';
import {streetSegments} from '../missions/roads';
export type Plot={id:string;kind:'pasture'|'garden'|'pond';animal:'cow'|'horse'|'goat'|'llama'|'dog';betweenHomes?:boolean;x:number;z:number;heading:number;w:number;d:number};
export type Furniture={kind:'bench'|'planter'|'flowers'|'shrub'|'tree';x:number;z:number;heading:number};
export type Fence={a:Point;b:Point};
export type Landscape={plots:Plot[];furniture:Furniture[];fences:Fence[]};
export const plotWorld=(p:Plot,x:number,z:number)=>({x:p.x+x*Math.cos(p.heading)-z*Math.sin(p.heading),z:p.z+x*Math.sin(p.heading)+z*Math.cos(p.heading)});
export const plotLocal=(p:Plot,q:Point)=>({x:(q.x-p.x)*Math.cos(p.heading)+(q.z-p.z)*Math.sin(p.heading),z:-(q.x-p.x)*Math.sin(p.heading)+(q.z-p.z)*Math.cos(p.heading)});
export function sceneryRoadAt(id:number,q:Point,service=false):boolean {
 if(id<3)return Math.abs(q.x)<4.4&&q.z> -78&&q.z<48||Math.abs(q.z)<4.4&&Math.abs(q.x)<38||(q.x>3&&q.x<8&&q.z>14&&q.z<26||q.x>18&&q.x<33&&q.z>3&&q.z<8);
 if(id<7)return streetSegments(ROUTES[id]).some(r=>q.x>r.minX-1&&q.x<r.maxX+1&&q.z>r.minZ-1&&q.z<r.maxZ+1);
 if(id===7&&[{x:0,z:-7},{x:100,z:-75}].some(p=>Math.abs(p.x-q.x)<14&&Math.abs(p.z-q.z)<4))return true;
 if(id<9)return COURSES[id as 7|8].rings.some(r=>Math.hypot(q.x-r.x,q.z-r.z)<20)||[-1,0,1].some(x=>[-1,0,1].some(z=>{
 const p={x:q.x+x,z:q.z+z};const c=COURSES[id as 7|8];if(c.id===8){const at=projection(c.road,p),h=poseAt(c.road,at.s).heading;return projection(c.road,{x:p.x+1.55*Math.cos(h),z:p.z+1.55*Math.sin(h)}).distance<4.4;}return c.rings.some(r=>Math.abs(p.x-r.x)<4.5&&Math.abs(p.z-r.z)<145||Math.abs(p.z-r.z)<4.5&&Math.abs(p.x-r.x)<70);
 }));
 const c=service?SERVICE_TRIP:JOURNEYS[id as 9|10];if(projection(c.path,q).distance<5)return true;
 if(service&&serviceOnRoad(q))return true;
 return c.parts.some(part=>{const dx=q.x-part.origin.x,dz=q.z-part.origin.z,x=1.55+dx*Math.cos(part.heading)+dz*Math.sin(part.heading),z=23-dx*Math.sin(part.heading)+dz*Math.cos(part.heading);if(part.kind==='snelweg')return x> -22.5&&x< -2.8&&z<26&&z>(service?-1085:-690);if(part.kind==='woonwijk')return Math.abs(x)<4.5&&z> -150&&z<45||[0,-60,-115].some(at=>Math.abs(z-at)<4.5&&Math.abs(x)<83);if(part.kind==='rotonde')return Math.hypot(x,z+35)<21||Math.abs(x)<5&&Math.abs(z+35)<70||Math.abs(z+35)<5&&Math.abs(x)<70;const rural=COURSES[8],near=projection(rural.road,{x,z});return near.distance<7;});
}
const cache=new Map<string,Landscape>();
export function landscapeLayout(id=1,service=false):Landscape {
 if(id<1||id>10)return {plots:[],furniture:[],fences:[]};
 const key=id+':'+service,old=cache.get(key);if(old)return old;
 const path=id<3?[{x:1.55,z:35},{x:1.55,z:-70}]:id===7||id===8?COURSES[id].path:id>=9?(service?SERVICE_TRIP:JOURNEYS[id as 9|10]).path:ROUTES[id].points,total=lengths(path).at(-1)!,housing=homes(id),plots:Plot[]=[],furniture:Furniture[]=[];
 const clearPlot=(p:Plot)=>{
  for(let x=-p.w/2-2;x<=p.w/2+2;x+=2)for(let z=-p.d/2-2;z<=p.d/2+2;z+=2)if(sceneryRoadAt(id,plotWorld(p,x,z),service))return false;
  return !housing.some(h=>{const q=homeLocal(h,p),angle=p.heading+h.heading,extent=(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)))*p.w/2;return Math.abs(q.x)<extent+3.8&&Math.abs(q.z)<extent+4.3;});
 };
 const overlaps=(a:Plot,b:Plot)=>Math.hypot(a.x-b.x,a.z-b.z)<(Math.hypot(a.w,a.d)+Math.hypot(b.w,b.d))/2+2;
 const gaps:Plot[]=[];
 for(const a of housing){const b=housing.filter(b=>{const q=homeLocal(a,b);return Math.abs(a.heading-b.heading)<.01&&Math.abs(q.x)<.01&&q.z>20&&q.z<54;}).sort((b,c)=>homeLocal(a,b).z-homeLocal(a,c).z)[0];if(!b)continue;
  const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},near=poseAt(path,projection(path,mid).s),side=Math.sign((mid.x-near.x)*Math.cos(a.heading)-(mid.z-near.z)*Math.sin(a.heading))||1;
  const p:Plot={id:'gap',kind:'pasture',animal:'cow',x:mid.x+side*9*Math.cos(a.heading),z:mid.z-side*9*Math.sin(a.heading),heading:-a.heading,w:12,d:12,betweenHomes:true};
  if(clearPlot(p)&&!gaps.some(g=>overlaps(g,p)))gaps.push(p);
 }
 const kinds:Plot['kind'][]=['pasture','garden','pond','pasture','pasture','pasture'];let gapIndex=0;
 for(let attempt=0;attempt<360&&plots.length<6;attempt++){
  const index=plots.length,at=poseAt(path,total*(.08+(attempt%12)/13)),side=Math.floor(attempt/12)%2?-1:1,offset=side*(26+Math.floor(attempt/24)*9);
  const p:Plot={id:'landscape-'+id+'-'+index,kind:kinds[index],animal:index===3?'horse':index===4?'goat':index===5?'llama':'cow',x:at.x+offset*Math.cos(at.heading),z:at.z+offset*Math.sin(at.heading),heading:at.heading,w:18,d:18};
  if(p.kind==='pasture'&&gapIndex<gaps.length){Object.assign(p,{...gaps[gapIndex++],id:p.id,animal:p.animal});}
  if(!clearPlot(p)||plots.some(b=>overlaps(b,p)))continue;
  if(p.kind!=='pasture'&&gaps.some(g=>overlaps(g,p)))continue;
  plots.push(p);
 }
 for(let i=0;i<24;i++){const at=poseAt(path,total*(i+.5)/24),side=i%2?-1:1;for(const off of [side*6.8-1.55,side*12]){const p={x:at.x+off*Math.cos(at.heading),z:at.z+off*Math.sin(at.heading)};if(!sceneryRoadAt(id,p,service)&&![-1.2,0,1.2].some(x=>[-1.2,0,1.2].some(z=>sceneryRoadAt(id,{x:p.x+x,z:p.z+z},service)))){furniture.push({...p,heading:at.heading-side*Math.PI/2,kind:(['bench','planter','flowers','shrub','tree'] as const)[i%5]});break;}}}
 const fences:Fence[]=[];for(const p of plots)if(p.kind!=='garden'){const corners=[plotWorld(p,-p.w/2,-p.d/2),plotWorld(p,p.w/2,-p.d/2),plotWorld(p,p.w/2,p.d/2),plotWorld(p,-p.w/2,p.d/2)];corners.forEach((a,i)=>fences.push({a,b:corners[(i+1)%4]}));}
 // Houses stand completely free. Roadside fences only remain outside residential areas.
 for(let s=2;s<total-4;s+=4)for(const side of [-1,1]){const a=poseAt(path,s),b=poseAt(path,s+3.8),off=side*6.2-1.55,edge={a:{x:a.x+off*Math.cos(a.heading),z:a.z+off*Math.sin(a.heading)},b:{x:b.x+off*Math.cos(b.heading),z:b.z+off*Math.sin(b.heading)}};if(!housing.some(h=>[0,.5,1].some(t=>{const q=homeLocal(h,{x:edge.a.x+(edge.b.x-edge.a.x)*t,z:edge.a.z+(edge.b.z-edge.a.z)*t});return Math.abs(q.x)<11&&Math.abs(q.z)<11;}))&&[0,.5,1].every(t=>!sceneryRoadAt(id,{x:edge.a.x+(edge.b.x-edge.a.x)*t,z:edge.a.z+(edge.b.z-edge.a.z)*t},service)))fences.push(edge);}
 const result={plots,furniture,fences};cache.set(key,result);return result;
}
