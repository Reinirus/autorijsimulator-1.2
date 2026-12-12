import {cruiseTargetKmh} from './core/cruise';
import {mountBuildVersion} from './build-version';
import {MissionPanel} from './missions/panel';
import {SCENARIOS} from './scenarios/catalog';
import {ScenarioPanel} from './scenarios/panel';
import {DisplayController} from './displays/controller';
import './style.css';
import {DrivingView} from './renderer/scene';
import {Simulation} from './core/simulation';
import {Keyboard,KEY_MAP} from './core/keyboard';
import {kmh} from './core/state';
import {evaluate} from './rules/evaluator';
import {Assessment} from './assessment/session';
import {demoQuestion} from './questions/demo';
import {TheoryPanel} from './theory/panel';
import {HazardPanel} from './hazards/panel';
import {ProgressPanel} from './progress/panel';
const root=document.querySelector<HTMLDivElement>('#app');if(!root)throw new Error('Appcontainer ontbreekt');
root.innerHTML=`<header><div><h1>Nederlandse Autorijsimulator <small>Milestone 1–5 demo</small></h1><p>Oefen veilig in een Nederlandse woonwijk</p></div><strong class="warning">DEMO — NIET CBR-GECERTIFICEERD</strong></header>
<main><section class="sim"><div class="screen"><span class="lighting-hud" id="lightingHud" role="status"></span><canvas id="drive" aria-label="3D-rijomgeving"></canvas><div class="calibration-guide"></div><div id="driveTask" class="drive-task" role="status" hidden></div><div id="trafficAlert" class="traffic-alert-overlay" role="alert" hidden></div><div id="emergencyStatus" class="emergency-status" role="status" hidden></div><div id="sceneryNotice" class="scenery-notice" role="status" hidden></div><div class="mirrors"><div><span>LINKERSPIEGEL</span><canvas id="leftMirror" width="320" height="190"></canvas></div><div><span>BINNENSPIEGEL</span><canvas id="centerMirror" width="320" height="190"></canvas></div><div><span>RECHTSSPIEGEL</span><canvas id="rightMirror" width="320" height="190"></canvas></div></div><div class="overlay"><div class="speed"><strong id="speed">0</strong><span>km/u</span></div><div id="signal">Verkeerslicht: rood</div></div><div class="dashboard"><span>STUUR <b id="wheel">◯</b></span><span>GAS <b id="gas">uit</b></span><span>REM <b id="brake">uit</b></span><span>TIJD <b id="clock">0:00</b></span><span>STAND <b id="driveGear">D</b></span><span>CRUISE <b id="cruiseDashboard">uit</b></span></div></div><div class="actions"><button id="start">Start missie</button><button id="stop" disabled>Stop missie</button><button id="reset">Opnieuw</button><button id="emergencyStop" type="button">Noodstop (spatie / E)</button><button id="reverseGear" aria-pressed="false">Achteruit (R)</button><button id="exteriorView" aria-pressed="false">Buitenbeeld achter de auto</button><button id="question">Inzichtvraag</button><button id="refuel" type="button" hidden disabled>Tanken</button><button id="ballPractice" type="button">Bal op de weg oefenen</button></div><div class="cruise-controls"><label for="cruiseSpeed">Cruisecontrol snelheid (km/u)</label> <input id="cruiseSpeed" type="number" min="5" max="60" step="5" value="30"> <button id="cruiseToggle" type="button" aria-pressed="false">Cruisecontrol aan</button> <span id="cruiseState" role="status">Uit</span><p>Je stuurt en houdt zelf afstand. Remmen schakelt cruisecontrol uit. Gas geven neemt tijdelijk over. De regeling begrenst op het aangegeven maximum en vertraagt in Buitenwegen vóór krappe bochten. Je blijft zelf sturen en remmen voor verkeer en gevaar.</p></div><p class="hint">Blauwe streepjes zijn routehulp: je mag op de rijbaan ruimte gebruiken om veilig in te voegen, uit te wijken en in te halen. Besturing: ↑ / W gas · ↓ / Z: eerst remmen, daarna achteruit · S: gewoon remmen · spatie / E: noodstop · ← → / A D sturen. R kan ook handmatig bij stilstand; W geeft dan gas in de gekozen stand. Richtingaanwijzers: G / Q links · H / C rechts · N / X uit.</p><div id="status" role="status">Start de missie om te rijden. Let op de 30-zone en houd rechts.</div></section>
<aside><h2 id="scenarioTitle">Missie 1 · Kennismaken</h2><ol id="scenarioObjectives"><li>Start de missie.</li><li>Geef rustig gas.</li><li>Houd zoveel mogelijk rechts.</li><li>Houd je aan de beborde 30 km/u-zone.</li><li>Observeer het verkeerslicht.</li></ol><p id="ruleScope">Rood licht en voorrang worden in deze milestone nog <strong>niet als bewezen verkeersovertreding beoordeeld</strong>.</p><h3>Oefenobservaties</h3><div id="events" aria-live="polite">Nog geen observaties.</div><p class="fine">Regelstatus: bron gecontroleerd, geen menselijke juridische validatie. Deze 3D-rijomgeving is geen rijopleiding of CBR-examen.</p></aside></main>
<dialog id="dialog"><h2>Oefenvraag · NIET JURIDISCH GEVALIDEERD</h2><p id="questionText"></p><div id="answers"></div><p id="feedback" role="status"></p><button id="close">Sluiten</button></dialog>`;
const $=<T extends HTMLElement>(s:string)=>{const e=document.querySelector<T>(s);if(!e)throw new Error('Ontbrekend UI-element '+s);return e;};
const simulator=new Simulation();const keyboard=new Keyboard();const assess=new Assessment();
let view:DrivingView|null=null;let animation=0;let previous=performance.now();let lastReportSecond=-1;
const mirrorElements={links:$<HTMLCanvasElement>('#leftMirror'),rechts:$<HTMLCanvasElement>('#rightMirror'),binnen:$<HTMLCanvasElement>('#centerMirror')};
const displays=new DisplayController(()=>simulator.state);
const hazardPanel=new HazardPanel(()=>{keyboard.clear();simulator.setInput(keyboard.snapshot());});
const theoryPanel=new TheoryPanel(()=>{keyboard.clear();simulator.setInput(keyboard.snapshot());});
const progressPanel=new ProgressPanel(()=>{keyboard.clear();simulator.setInput(keyboard.snapshot());});
const scenarioPanel=new ScenarioPanel(id=>{missionPanel?.deactivate();simulator.selectScenario(id);keyboard.clear();assess.reset();lastReportSecond=-1;$('#start').removeAttribute('disabled');$('#stop').setAttribute('disabled','');$('#events').textContent='Nog geen observaties.';$('#status').textContent='Situatie klaar. Start de missie.';if(id==='demo'){ $('#scenarioTitle').textContent='Missie 1 · Kennismaken';$('#scenarioObjectives').textContent='Start, geef rustig gas en houd rechts.';$('#scenarioInstruction').textContent='Bestaande M1/M2-demo.';$('#scenarioSources').textContent='M1/M2-demo: beperkte demonstratiebeoordeling.';$('#ruleScope').textContent='M1/M2: beperkte demonstratiebeoordeling.';}renderUI();},value=>{simulator.state.indicator=value;});
const missionPanel=new MissionPanel(simulator,keyboard,()=>{assess.reset();lastReportSecond=-1;$('#start').removeAttribute('disabled');$('#stop').setAttribute('disabled','');$('#events').textContent='Nog geen observaties.';$('#status').textContent='Start je nieuwe oefenmissie.';});
$('#ballPractice').addEventListener('click',()=>{const select=$<HTMLSelectElement>('#scenarioSelect');select.value='bal';select.dispatchEvent(new Event('change',{bubbles:true}));($('#ballPractice') as HTMLButtonElement).blur();document.querySelector('.screen')!.scrollIntoView({block:'center'});});
let exterior=false;
const buildVersion=mountBuildVersion(()=>{simulator.stop();keyboard.clear();$('#start').setAttribute('disabled','');$('#status').textContent='Deze preview hoort niet meer bij de bron. Wacht op de nieuwe build en herlaad.';});
let emergencyNotice:{x:number;z:number;speed:number;clock:number}|null=null;
$('#emergencyStop').addEventListener('click',()=>{if(simulator.state.running)keyboard.emergencyStop();($('#emergencyStop') as HTMLButtonElement).blur();});
$('#cruiseToggle').addEventListener('click',()=>{if(simulator.state.cruise?.enabled)simulator.cancelCruise();else simulator.setCruise(Number($<HTMLInputElement>('#cruiseSpeed').value));($('#cruiseToggle') as HTMLButtonElement).blur();renderUI();});
$('#cruiseSpeed').addEventListener('change',()=>{if(simulator.state.cruise?.enabled)simulator.setCruise(Number($<HTMLInputElement>('#cruiseSpeed').value));});
const lighting:{timeOfDay:'dag'|'avond';headlights:boolean}={timeOfDay:'dag',headlights:false};
const lightControls=document.createElement('div');lightControls.className='lighting-controls';lightControls.innerHTML='<label for=dayPeriod>Omgeving </label><select id=dayPeriod><option value=dag>Dag</option><option value=avond>Donkere avond</option></select> <button id=headlights type=button aria-pressed=false>Dimlicht aan (L)</button><span id=lightingState role=status></span>';document.querySelector('.screen')!.after(lightControls);
function changeLights(){lighting.headlights=!lighting.headlights;renderUI();}
document.querySelector('#headlights')!.addEventListener('click',()=>{changeLights();(document.activeElement as HTMLElement)?.blur();});
document.querySelector('#dayPeriod')!.addEventListener('change',e=>{lighting.timeOfDay=(e.target as HTMLSelectElement).value as 'dag'|'avond';(e.target as HTMLElement).blur();renderUI();});
function renderUI(){simulator.state.environment={...lighting};const btn=document.querySelector('#headlights')!;btn.setAttribute('aria-pressed',String(lighting.headlights));btn.textContent=lighting.headlights?'Dimlicht uit (L)':'Dimlicht aan (L)';document.querySelector('#lightingState')!.textContent=lighting.timeOfDay==='avond'?(lighting.headlights?'Avond · dimlicht aan':'Avond · dimlicht nodig: druk L'):(lighting.headlights?'Dag · dimlicht aan':'Dag · dimlicht uit');document.querySelector('.screen')!.setAttribute('data-period',lighting.timeOfDay);document.querySelector('#lightingHud')!.textContent=lighting.timeOfDay==='avond'?(lighting.headlights?'☾ Dimlicht aan · L':'☾ Dimlicht uit — druk L'):'';const s=simulator.state;$('#sceneryNotice').hidden=!s.sceneryContact||s.clock-s.sceneryContact.clock>5;$('#sceneryNotice').textContent='Hek geraakt. De auto staat stil. Rijd voorzichtig terug naar de weg.';const cruise=s.cruise?.enabled;$('#cruiseToggle').textContent=cruise?'Cruisecontrol uit':'Cruisecontrol aan';$('#cruiseToggle').setAttribute('aria-pressed',String(Boolean(cruise)));$('#cruiseToggle').toggleAttribute('disabled',!s.running||s.gear==='R'||s.course?.fuel?.phase==='filling');$('#cruiseDashboard').textContent=cruise?Math.round(cruiseTargetKmh(s))+' km/u':'uit';$('#cruiseState').textContent=cruise?'Aan · ingesteld '+s.cruise!.targetKmh+' km/u · regeling '+Math.round(cruiseTargetKmh(s))+' km/u':'Uit';$('#emergencyStop').toggleAttribute('disabled',!s.running);const es=$('#emergencyStatus');if(s.input.emergency&&!emergencyNotice&&Math.abs(s.vehicle.speed)>.1)emergencyNotice={x:s.vehicle.x,z:s.vehicle.z,speed:Math.abs(s.vehicle.speed)*3.6,clock:s.clock};es.hidden=!emergencyNotice||s.clock-emergencyNotice.clock>8;if(emergencyNotice)es.textContent=Math.abs(s.vehicle.speed)<.01?'Noodstop: stilstand · vanaf '+emergencyNotice.speed.toFixed(0)+' km/u · '+Math.hypot(s.vehicle.x-emergencyNotice.x,s.vehicle.z-emergencyNotice.z).toFixed(1)+' m gereden.':'NOODSTOP · remmen van '+emergencyNotice.speed.toFixed(0)+' naar '+(Math.abs(s.vehicle.speed)*3.6).toFixed(0)+' km/u';if(emergencyNotice&&s.clock-emergencyNotice.clock>8)emergencyNotice=null; const reverse=s.gear==="R"; document.querySelector("#driveGear")!.textContent=reverse?"R":"D";document.querySelector("#reverseGear")!.setAttribute("aria-pressed",String(reverse));$('#ballPractice').hidden=s.course?.mode==='examen'&&!s.mission?.completed&&!s.course?.ended;$('#theoryOpen').hidden=s.course?.mode==='examen'&&!s.mission?.completed&&!s.course?.ended;$('#hazardOpen').hidden=$('#theoryOpen').hidden;$('#progressOpen').hidden=$('#theoryOpen').hidden;scenarioPanel.render(s);missionPanel.render(s);$('#speed').textContent=Math.round(kmh(Math.abs(s.vehicle.speed))).toString();$('#signal').textContent=s.mission?.id===10&&s.mission.encounterId.includes('licht')?'Verkeerslicht: '+s.light:(s.mission&&!s.scenario)||s.scenario&&!SCENARIOS[s.scenario.id].signal?'Geen verkeerslicht':'Verkeerslicht: '+s.light;$('#gas').textContent=s.input.throttle?'aan':'uit';$('#brake').textContent=s.input.emergency?'NOODSTOP':s.input.brake?'aan':'uit';$('#wheel').textContent=s.input.left?'↶':s.input.right?'↷':'◯';$('#clock').textContent=`${Math.floor(s.clock/60)}:${String(Math.floor(s.clock%60)).padStart(2,'0')}`;}
function frame(now:number){const elapsed=(now-previous)/1000;previous=now;const questionOpen=$<HTMLDialogElement>('#dialog').open||theoryPanel.openNow||hazardPanel.openNow||progressPanel.openNow;
 if(questionOpen){keyboard.clear();simulator.cancelCruise();}
 if(emergencyNotice&&simulator.state.clock<emergencyNotice.clock)emergencyNotice=null;
 const controls=keyboard.drivingInput(simulator.state.vehicle.speed,simulator.state.gear??'D');if(controls.gear!==simulator.state.gear)simulator.setGear(controls.gear);simulator.setInput(controls.input);if(controls.input.emergency&&!emergencyNotice&&Math.abs(simulator.state.vehicle.speed)>.1)emergencyNotice={x:simulator.state.vehicle.x,z:simulator.state.vehicle.z,speed:Math.abs(simulator.state.vehicle.speed)*3.6,clock:simulator.state.clock};
 if(!questionOpen){simulator.tick(elapsed);missionPanel.advance(simulator.state);}
 if(buildVersion.outdated)$('#start').setAttribute('disabled','');
 if(simulator.state.course?.ended)$('#start').setAttribute('disabled','');
 if(simulator.state.scenario?.id==='bal'&&simulator.state.scenario.phase==='afgerond'){$('#status').textContent='Baloefening afgerond. Bekijk de remreactie bij de observaties. Klik Opnieuw om nogmaals te oefenen.';keyboard.clear();$('#start').setAttribute('disabled','');$('#stop').setAttribute('disabled','');}
 if(simulator.state.mission?.completed){$('#status').textContent='Oefenroute afgerond. Bekijk de observaties, bewaar je rapport of kies Opnieuw.';keyboard.clear();$('#start').setAttribute('disabled','');$('#stop').setAttribute('disabled','');}renderUI();if(simulator.state.running&&!simulator.state.scenario&&!simulator.state.mission){const secs=Math.floor(simulator.state.clock);if(secs!==lastReportSecond){lastReportSecond=secs;assess.record(evaluate(simulator.state));}}
 const rendered=displays.renderState();displays.stamp(rendered);const renderStart=performance.now();
 try{view?.render(rendered,mirrorElements,{mode:displays.mode==='span'?'span':'single',calibration:displays.calibration,exterior});displays.metrics.record(performance.now(),performance.now()-renderStart);}catch(e){$('#status').textContent='De 3D-weergave heeft een fout. Bekijk de browserconsole.';console.error(e);view?.dispose();view=null;}
 hazardPanel.frame(elapsed);
 animation=requestAnimationFrame(frame);
}
document.querySelector('#reverseGear')!.addEventListener('click',()=>{
 (document.querySelector('#reverseGear') as HTMLButtonElement).blur();
 keyboard.clear();
 simulator.setInput(keyboard.snapshot());
 const gear=simulator.state.gear==='R'?'D':'R';
 if(!simulator.setGear(gear)){
  document.querySelector('#status')!.textContent='Rem tot stilstand om van rijrichting te wisselen.';
  return;
 }
 keyboard.useManualGear();
 document.querySelector('#status')!.textContent=gear==='R'?'R · Achteruit. Geef gas met W of ↑.':'D · Vooruit. Geef gas met W of ↑.';
 renderUI();
});
function ensureDrivingView():boolean{
 if(view)return true;
 try{
  view=new DrivingView(document.querySelector<HTMLCanvasElement>('#drive')!);
  return true;
 }catch(error){
  document.querySelector('#status')!.textContent='WebGL kon niet starten. Controleer grafische ondersteuning.';
  console.error(error);
  return false;
 }
}
document.querySelector('#exteriorView')!.addEventListener('click',()=>{
 if(!ensureDrivingView())return;
 exterior=!exterior;
 const button=document.querySelector<HTMLButtonElement>('#exteriorView')!;button.blur();
 button.setAttribute('aria-pressed',String(exterior));
 button.textContent=exterior?'Terug naar bestuurdersbeeld':'Buitenbeeld achter de auto';
});
function showEvents(){if(simulator.state.scenario){scenarioPanel.render(simulator.state);return;}const events=assess.report();$('#events').textContent=events.length?events.map(e=>`${e.time.toFixed(1)} s · ${e.message}`).join(' | '):'Geen automatische observaties.';}
$('#start').addEventListener('click',()=>{if(buildVersion.outdated)return;if(!ensureDrivingView())return;simulator.start();if(simulator.state.mission)document.querySelector('.screen')!.scrollIntoView({block:'center'});$('#start').setAttribute('disabled','');$('#stop').removeAttribute('disabled');$('#status').textContent='Missie gestart. Kijk vooruit en houd rechts.';});
$('#stop').addEventListener('click',()=>{simulator.stop();keyboard.clear();$('#start').removeAttribute('disabled');$('#stop').setAttribute('disabled','');showEvents();$('#status').textContent='Missie gepauzeerd. Noodstop remt tijdens rijden tot stilstand.';});
$('#reset').addEventListener('click',()=>{emergencyNotice=null;simulator.reset();missionPanel.reset();keyboard.clear();keyboard.resetGearMode();assess.reset();lastReportSecond=-1;$('#start').removeAttribute('disabled');$('#stop').setAttribute('disabled','');$('#events').textContent='Nog geen observaties.';$('#status').textContent='Opnieuw klaar. Start de missie.';renderUI();});
// Held driving keys must still prevent browser scrolling before ignoring repeat input.
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter')){keyboard.clear();return;}if(simulator.state.running&&!theoryPanel.openNow&&!hazardPanel.openNow&&!progressPanel.openNow&&!$<HTMLDialogElement>('#dialog').open&&(e.key===' '||e.key.toLowerCase()==='e')){e.preventDefault();if(e.repeat)return;keyboard.key(e.key,true);if(e.target instanceof HTMLElement)e.target.blur();document.querySelector('.screen')!.scrollIntoView({block:'center'});return;}if(e.target instanceof HTMLButtonElement&&['hazardOpen','theoryOpen','progressOpen','reverseGear','exteriorView'].includes(e.target.id)&&(e.key===' '||e.key==='Enter')){keyboard.clear();return;}if(theoryPanel.openNow||hazardPanel.openNow||progressPanel.openNow){keyboard.clear();return;}const target=e.target;if(target instanceof HTMLInputElement||target instanceof HTMLSelectElement||target instanceof HTMLTextAreaElement||(target instanceof HTMLElement&&target.isContentEditable)){keyboard.clear();return;}if(e.key.toLowerCase()==='l'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$<HTMLDialogElement>('#dialog').open){e.preventDefault();if(!e.repeat)changeLights();return;}const direction=({g:'links',h:'rechts',n:'uit',q:'links',c:'rechts',x:'uit'} as const)[e.key.toLowerCase() as 'g'|'h'|'n'|'q'|'c'|'x'];if(direction&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&simulator.state.running&&!$<HTMLDialogElement>('#dialog').open){e.preventDefault();if(!e.repeat)simulator.state.indicator=direction;return;}if(e.key.toLowerCase() in KEY_MAP){e.preventDefault();if(e.repeat)return;if(!$<HTMLDialogElement>('#dialog').open&&!theoryPanel.openNow)keyboard.key(e.key,true);}});
window.addEventListener('keyup',e=>{if(e.key===' '||e.key.toLowerCase()==='e'){keyboard.key(e.key,false);}if(e.target instanceof HTMLButtonElement&&['hazardOpen','theoryOpen','progressOpen','reverseGear','exteriorView'].includes(e.target.id)&&(e.key===' '||e.key==='Enter')){keyboard.clear();return;}if(theoryPanel.openNow||hazardPanel.openNow||progressPanel.openNow){keyboard.clear();return;}if(e.key.toLowerCase() in KEY_MAP){e.preventDefault();keyboard.key(e.key,false);}});
window.addEventListener('blur',()=>{keyboard.clear();simulator.cancelCruise();});document.addEventListener('visibilitychange',()=>{if(document.hidden){keyboard.clear();simulator.cancelCruise();}});
$('#question').addEventListener('click',()=>{keyboard.clear();simulator.setInput(keyboard.snapshot());const d=$<HTMLDialogElement>('#dialog');$('#questionText').textContent=demoQuestion.text;$('#feedback').textContent='';const answers=$('#answers');answers.replaceChildren();demoQuestion.answers.forEach((answer,i)=>{const b=document.createElement('button');b.textContent=answer;b.addEventListener('click',()=>{$('#feedback').textContent=(i===demoQuestion.correctIndex?'Goed voor deze demo. ':'Probeer opnieuw. ')+demoQuestion.explanation;});answers.append(b);});d.showModal();});
$('#close').addEventListener('click',()=>$<HTMLDialogElement>('#dialog').close());
// GPU renderer is initialized by an explicit start click. A non-WebGL device can still read instructions.
renderUI();animation=requestAnimationFrame(frame);void animation;
