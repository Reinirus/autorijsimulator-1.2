import type {WorldState} from './core/state';
export function dashboardIndicatorMarkup(side:'links'|'rechts'):string{
 const label=side==='links'?'Linker':'Rechter',transform=side==='rechts'?' transform="translate(32 0) scale(-1 1)"':'';
 return `<span id="dashboardIndicator-${side}" class="dashboard-indicator" role="img" aria-label="${label} richtingaanwijzer uit" data-active="false"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M3 16 15 4v7h14v10H15v7Z"${transform}/></svg></span>`;
}
export function bindDashboardIndicators(root:ParentNode):(indicator:WorldState['indicator'])=>void{
 const lamps=(['links','rechts'] as const).map(side=>{const element=root.querySelector<HTMLElement>('#dashboardIndicator-'+side);if(!element)throw Error('Dashboardlamp ontbreekt: '+side);return {side,element,label:side==='links'?'Linker':'Rechter'};});let previous:WorldState['indicator']|null=null;
 return indicator=>{const selected=indicator??'uit';if(selected===previous)return;previous=selected;for(const {side,element,label} of lamps){const active=selected===side;element.classList.toggle('is-active',active);element.dataset.active=String(active);element.setAttribute('aria-label',`${label} richtingaanwijzer ${active?'aan':'uit'}`);}};
}
