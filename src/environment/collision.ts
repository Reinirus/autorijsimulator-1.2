import type {WorldState,VehicleState} from '../core/state';
import {landscapeLayout,type Fence} from './layout';
const grids=new WeakMap<object,Map<string,Fence[]>>();
function nearby(s:WorldState,v:VehicleState):Fence[]{const layout=landscapeLayout(s.mission?.id??1,Boolean(s.course?.serviceRoute));let grid=grids.get(layout);if(!grid){grid=new Map();for(const f of layout.fences)for(let x=Math.floor((Math.min(f.a.x,f.b.x)-2)/20);x<=Math.floor((Math.max(f.a.x,f.b.x)+2)/20);x++)for(let z=Math.floor((Math.min(f.a.z,f.b.z)-2)/20);z<=Math.floor((Math.max(f.a.z,f.b.z)+2)/20);z++){const key=x+':'+z;grid.set(key,[...(grid.get(key)??[]),f]);}grids.set(layout,grid);}return grid.get(Math.floor(v.x/20)+':'+Math.floor(v.z/20))??[];}
export function touchesFence(v:VehicleState,f:Fence):boolean {
 const local=(p:{x:number;z:number})=>({x:(p.x-v.x)*Math.cos(v.heading)+(p.z-v.z)*Math.sin(v.heading),z:-(p.x-v.x)*Math.sin(v.heading)+(p.z-v.z)*Math.cos(v.heading)}),a=local(f.a),b=local(f.b);let lo=0,hi=1;
 for(const [key,r] of [['x',.86],['z',1.64]] as const){const d=b[key]-a[key];if(Math.abs(d)<1e-8){if(Math.abs(a[key])>r)return false;continue;}const t1=(-r-a[key])/d,t2=(r-a[key])/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}return true;
}
export function constrainLandscape(s:WorldState,moved:VehicleState):{vehicle:VehicleState;hit:boolean}{const before=s.vehicle,n=Math.max(1,Math.ceil(Math.hypot(moved.x-before.x,moved.z-before.z)/.2));for(let i=1;i<=n;i++){const t=i/n,v={...moved,x:before.x+(moved.x-before.x)*t,z:before.z+(moved.z-before.z)*t,heading:before.heading+(moved.heading-before.heading)*t};if(nearby(s,v).some(f=>touchesFence(v,f)))return {vehicle:{...before,speed:0},hit:true};}return {vehicle:moved,hit:false};}
