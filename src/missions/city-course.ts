import type {Actor} from '../core/state';
import {line,bezier,type Point} from './advanced-course';
export const CITY={endZ:-670,crossings:[-90,-180,-280,-490],tramZ:-90,lightZ:-280,zebraZ:-166,bikeZ:-490,busZ:-380};
export const CITY_ZEBRAS=[CITY.zebraZ,CITY.bikeZ+14];
export function cityPath():Point[]{return [...line({x:1.55,z:23},{x:1.55,z:-620}),...bezier({x:1.55,z:-620},{x:1.55,z:-635},{x:5.2,z:-645},{x:5.2,z:-655},16).slice(1),...line({x:5.2,z:-655},{x:5.2,z:CITY.endZ},2).slice(1)];}
export function cityOnRoad(p:Point){return Math.abs(p.x)<=4&&p.z>=-690&&p.z<=30||CITY.crossings.some(z=>Math.abs(p.z-z)<=4&&Math.abs(p.x)<=130)||p.x>=3.5&&p.x<=7&&p.z>=-685&&p.z<=-630;}

export function approachingTram(a:Actor,crossing:Point){const dx=crossing.x-a.x,dz=crossing.z-a.z,along=dx*Math.sin(a.heading)-dz*Math.cos(a.heading),side=Math.abs(dx*Math.cos(a.heading)+dz*Math.sin(a.heading));return side<3&&along> -13&&along<42;}

export function crossingPedestrian(a:Actor,crossing:Point){const dx=crossing.x-a.x,dz=crossing.z-a.z,along=dx*Math.sin(a.heading)-dz*Math.cos(a.heading),side=Math.abs(dx*Math.cos(a.heading)+dz*Math.sin(a.heading));return side<3&&along> -3&&along<10;}
