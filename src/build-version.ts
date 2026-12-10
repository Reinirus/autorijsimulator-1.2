import type {BuildInfo} from '../scripts/build-info.mjs';
declare const __APP_BUILD__:BuildInfo;
export const ACTIVE_BUILD=__APP_BUILD__;
export function mountBuildVersion(onOutdated:()=>void){
 const bar=document.createElement('aside');bar.id='buildVersion';bar.className='build-version';bar.setAttribute('aria-label','Actieve simulatorversie');bar.dataset.commit=ACTIVE_BUILD.commit;bar.dataset.branch=ACTIVE_BUILD.branch;bar.dataset.build=ACTIVE_BUILD.id;
 const identity=document.createElement('span');identity.textContent=`Branch: ${ACTIVE_BUILD.branch} · commit ${ACTIVE_BUILD.commit.slice(0,8)}${ACTIVE_BUILD.dirty?' + werkversie':''} · PR #6: ${ACTIVE_BUILD.includesPR6===true?'basis aanwezig':ACTIVE_BUILD.includesPR6===false?'basis ontbreekt':'niet vastgesteld'}`;identity.title=ACTIVE_BUILD.commit;
 const status=document.createElement('span');status.id='buildStatus';status.textContent='Versiecontrole…';const reload=document.createElement('button');reload.id='reloadPreview';reload.textContent='Herlaad actuele preview';reload.hidden=true;reload.onclick=()=>location.reload();bar.append(identity,status,reload);document.body.append(bar);
 let outdated=false;async function check(){try{const r=await fetch('/__home_preview_health',{cache:'no-store',signal:AbortSignal.timeout(2500)});if(!r.ok)throw Error('Geen beheerde preview');const h=await r.json();if(h.app!=='autorijsimulator-m5c')throw Error('Geen beheerde preview');
 const current=h.current&&h.build?.id===ACTIVE_BUILD.id;bar.classList.toggle('outdated',!current);bar.dataset.current=String(Boolean(current));if(current){status.textContent='Build klopt met deze Codespace';reload.hidden=true;outdated=false;}else{outdated=true;onOutdated();status.textContent=h.build?.id!==ACTIVE_BUILD.id?'Nieuwe build staat klaar. Herlaad vóór het testen.':'Bron gewijzigd. Preview wordt opnieuw gebouwd; test nog niet verder.';reload.hidden=h.build?.id===ACTIVE_BUILD.id;}
 }catch{status.textContent=outdated?'Preview wordt bijgewerkt of is offline. Even wachten.':'Buildversie zichtbaar; live broncontrole niet beschikbaar.';}}
 void check();const timer=setInterval(()=>void check(),3000);window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});return {get outdated(){return outdated;}};
}
