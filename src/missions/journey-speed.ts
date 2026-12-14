import type {Journey} from './journey-course';
/** Mission 10: approach 60, main motorway 100, exit 60, urban 30. */
export function journeySpeedLimit(c:Journey,s:number):number {
 const part=c.parts.find(p=>s<=p.end)??c.parts.at(-1)!;
 if(part.kind==='woonwijk'||part.kind==='stad'||part.kind==='rotonde'||s>=c.endLimitAt)return 30;
 return c.id===10&&part.kind==='snelweg'&&s>=c.motorwayLimitAt&&s<c.exitLimitAt?100:60;
}
