const $=i=>document.getElementById(i), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STAGE=[['new','New lead'],['contacted','Contacted'],['booked','Call booked'],['held','Call held'],['proposal','Proposal sent'],['won','Won'],['lost','Lost']];
const SN=Object.fromEntries(STAGE), IDX=Object.fromEntries(STAGE.map((s,i)=>[s[0],i]));
const SERVICES=['Paid social','Google Ads','Web design','Tracking & reporting','Website + ads'], SOURCES=['Meta ads','Google Ads','Website','Referral','LinkedIn','Other'];
const LBL={today:'Today',pipeline:'Pipeline',leads:'Leads',companies:'Companies',quotes:'Quotes',forecast:'Forecast',tasks:'Tasks',calendar:'Calendar',templates:'Email templates',campaigns:'Campaigns',reports:'Reports',dashboards:'Dashboards',agents:'Agents',automations:'Automations',connections:'Connections',setup:'Setup'};
const NAV=[['',['today','dashboards']],['Sales',['pipeline','leads','companies','quotes','forecast']],['Marketing',['campaigns','reports']],['Work',['tasks','calendar','templates']],['Automate',['agents','automations','connections']],['',['setup']]];
const IC={today:'M2.5 7.2 8 2.8l5.5 4.4v6h-3.8V9.6H6.3v3.6H2.5z',dashboards:'M2.5 2.5h4.6v6H2.5zM8.9 2.5h4.6v3.6H8.9zM8.9 7.9h4.6v5.6H8.9zM2.5 10.3h4.6v3.2H2.5z',pipeline:'M2.5 2.5h3v11h-3zM6.5 2.5h3v7h-3zM10.5 2.5h3v9h-3z',leads:'M6 7.4a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6M2 13.2c0-2.3 1.7-3.7 4-3.7s4 1.4 4 3.7M10.6 3.2a2.2 2.2 0 0 1 0 4M12 9.8c1.3.600 2 1.8 2 3.4',companies:'M3 13.5v-11h6v11M9 6h4v7.500M1.800 13.5h12.400M5 5h2M5 7.5h2M5 10h2',quotes:'M4 2h5.500L12.500 5v9H4zM9.300 2v3.200h3.200M6 8.300h4.500M6 10.800h4.500',forecast:'M2.500 11.500 6 7.800l2.500 2.200 5-5.500M10.300 4.500h3.200v3.200',campaigns:'M2.500 6.500v3l2 .3 7.500 3V3.200l-7.500 3zM5 9.900l.8 3.300M13.800 7v2',reports:'M2.500 13.500h11M4.300 11.200V8M8 11.200V3.500M11.700 11.200V6',tasks:'M2.500 4.200l1.200 1.200 2-2.300M2.500 10.700l1.200 1.200 2-2.300M8 4.500h5.500M8 11h5.500',calendar:'M2.500 3.500h11v10h-11zM2.500 6.700h11M5.500 2v2.500M10.500 2v2.500',templates:'M2 3.800h12v8.400H2zM2.300 4.200 8 8.800l5.700-4.600',agents:'M3.500 5.500h9v7h-9zM8 5.500V3M6.200 8.500v1M9.800 8.500v1M1.800 8v2M14.200 8v2',automations:'M8.800 1.800 3.500 9H8l-.8 5.200L12.500 7H8z',connections:'M6.700 9.300 9.300 6.700M7.300 4.700l1.500-1.500a2.800 2.800 0 0 1 4 4l-1.500 1.500M8.700 11.300l-1.500 1.500a2.800 2.800 0 0 1-4-4l1.500-1.500',setup:'M2.500 4.500h5M11 4.500h2.500M9.200 6.200a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400M2.500 11.500H5M8.500 11.500h5M6.800 13.200a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400'};
const ic=k=>`<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const SC={new:'var(--c1)',contacted:'var(--c2)',booked:'var(--c5)',held:'var(--c6)',proposal:'var(--c4)',won:'var(--c3)',lost:'var(--c0)'};
const stp=k=>`<span class="st" style="--k:${SC[k]||'var(--c0)'}">${SN[k]||''}</span>`;
const av=(n,lg)=>`<span class="av${lg?' lg':''}" aria-hidden="true">${esc(String(n||'?').split(/\s+/).filter(w=>/[a-z0-9]/i.test(w[0])).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?')}</span>`;
const who=(c,sub)=>`<div class="who">${av(c.name)}<div><button class="name" data-open="${esc(c.id)}">${esc(c.name)}</button>${sub?`<small>${esc(sub)}</small>`:''}</div></div>`;
const head=(t,p,r)=>`<div class="head"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r?`<div class="row">${r}</div>`:''}</div>`;
const kpi=(a,k)=>`<div class="kpis${k?' '+k:''}">${a.map(([l,v,s,h])=>`<${h?`a href="#${h}"`:'div'}><span class="lb">${l}</span><b>${v}</b><span class="sb">${s||'&nbsp;'}</span></${h?'a':'div'}>`).join('')}</div>`;
const pn=(t,n,body,r,cls)=>`<section class="pn${cls?' '+cls:''}"><header><h2>${t}</h2>${n!==''&&n!=null?`<span class="n">${n}</span>`:''}${r?`<div class="row end">${r}</div>`:''}</header>${body}</section>`;
const pl=(n,a,b)=>`${n} ${n===1?a:b||a+'s'}`;
const COLS=['contacts','tasks','campaigns','approvals','agents','reports','dashboards','quotes','products','rules','templates','views','config'];
const S=Object.fromEntries(COLS.map(c=>[c,{}])), ready={}, pend={}, chain={};
let db=null, mem=false, view='today', open=null, undoFn=null, tt=0, dirty=false, showLost=false, apiOut='', drafts={};
const F={q:'',stage:'',conds:[],sort:'created',desc:true,cols:null,view:''};
let rep=null, drill=null;
const now=()=>new Date().toISOString(), uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0'), day=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const ld=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const gbp=n=>'£'+Number(n||0).toLocaleString('en-GB',{maximumFractionDigits:0});
const list=c=>Object.entries(S[c]).map(([id,d])=>({id,...d}));
const when=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<1?'just now':m<60?m+' min':m<1440?Math.floor(m/60)+' hr':Math.floor(m/1440)+(m<2880?' day':' days')};
const due=s=>{if(!s)return 'No date';const n=Math.round((ld(s)-ld(day()))/864e5);return n===0?'Today':n===1?'Tomorrow':n<0?'Overdue '+(-n)+(n===-1?' day':' days'):ld(s).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const opt=(a,v,blank)=>(blank!=null?`<option value="">${esc(blank)}</option>`:'')+a.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`}).join('');

/* storage: one document per record, one write at a time per document */
function save(c,id,data){
  if(data)S[c][id]=data;else delete S[c][id];
  draw();
  if(!db){return}
  const k=c+'/'+id;pend[k]=(pend[k]||0)+1;
  chain[k]=(chain[k]||Promise.resolve()).then(()=>data?db.doc(k).set(data):db.doc(k).delete()).catch(e=>{say("That change didn't save ("+(e&&e.code||'error')+'). Try it again.')}).finally(()=>{pend[k]--});
  return chain[k];
}
function say(t,fn){clearTimeout(tt);$('toastt').textContent=t;undoFn=fn||null;$('undo').hidden=!fn;$('toast').hidden=false;const host=[...document.querySelectorAll('dialog[open]')].pop()||document.body;host.append($('toast'));tt=setTimeout(()=>{$('toast').hidden=true},fn?8000:5000)}
const logline=(c,type,text,by)=>[{type,text,by:by||'You',at:now()},...(c.log||[])].slice(0,200);
function patch(id,ch,type,text,by){const o=S.contacts[id];if(!o)return;save('contacts',id,{...o,...ch,...(text?{log:logline(o,type,text,by)}:{})})}
function move(id,to,by,quiet){
  const o=S.contacts[id];if(!o||o.stage===to||!(to in IDX))return;
  const ch={stage:to};if(to!=='lost')ch.peak=Math.max(o.peak||0,IDX[to]);if(to!=='new'&&to!=='lost'&&!o.firstContact)ch.firstContact=now();if(to==='won')ch.wonAt=now();
  patch(id,ch,'stage',`Moved from ${SN[o.stage]} to ${SN[to]}`,by);
  const made=fire('stage',id,to);
  if(!quiet)say(`${o.name} moved to ${SN[to]}`,()=>{save('contacts',id,o);made.forEach(([c,i])=>save(c,i,null))});
}
const byEmail=e=>e&&list('contacts').find(c=>(c.email||'').toLowerCase()===String(e).trim().toLowerCase());
function addLead(d,by){
  const old=byEmail(d.email), num=v=>v===''||v==null||isNaN(+v)?null:+v, keep={};
  for(const k of ['name','company','email','phone','website','service','source','campaign'])if(d[k])keep[k]=String(d[k]).trim().slice(0,300);
  if(/^\d{4}-\d\d-\d\d$/.test(d.closeDate||''))keep.closeDate=d.closeDate;if(d.tags)keep.tags=[].concat(d.tags).map(t=>String(t).trim().slice(0,40)).filter(Boolean).slice(0,20);
  if(num(d.monthly)!=null)keep.monthly=num(d.monthly);if(num(d.oneOff)!=null)keep.oneOff=num(d.oneOff);
  if(old){const {id,...o}=old;save('contacts',id,{...o,...keep,log:logline(o,'system','Details updated'+(d.note?': '+d.note:''),by)});return {id,result:'updated'}}
  const id=uid('c'), st=d.stage in IDX?d.stage:'new';
  save('contacts',id,{name:'',company:'',email:'',phone:'',website:'',service:'',source:'Other',campaign:'',monthly:null,oneOff:null,...keep,name:keep.name||keep.company||keep.email,stage:st,peak:st==='lost'?0:IDX[st],created:now(),firstContact:st==='new'?null:now(),...(st==='won'?{wonAt:now()}:{}),log:[...(d.note?[{type:'note',text:String(d.note).slice(0,2000),by:by||'You',at:now()}]:[]),{type:'system',text:'Lead created',by:by||'You',at:now()}]});
  if(!d.quiet)fire('created',id);
  return {id,result:'created'};
}
/* numbers */
function stats(cs){const o=cs.filter(c=>c.stage!=='won'&&c.stage!=='lost'), w=cs.filter(c=>c.stage==='won');return{open:o,won:w,openM:o.reduce((s,c)=>s+(+c.monthly||0),0),wonM:w.reduce((s,c)=>s+(+c.monthly||0),0),noFee:w.filter(c=>c.monthly==null).length}}
const taskRow=t=>{const c=S.contacts[t.contact], late=!t.done&&t.due&&t.due<day();return `<div class="task${t.done?' done':''}"><input type="checkbox" id="tk-${esc(t.id)}" data-task="${esc(t.id)}" aria-label="Done: ${esc(t.title)}"${t.done?' checked':''}><div><span>${esc(t.title)}</span>${c&&t.contact!==open?` <button class="link" data-open="${esc(t.contact)}">${esc(c.name)}</button>`:''}</div><span class="tag${late?' hot':''}">${esc(due(t.due))}</span></div>`};
const sortTasks=a=>a.sort((x,y)=>(x.due||'9')<(y.due||'9')?-1:1);
const askRow=a=>`<div class="ask"><div><h3>${esc(a.title)}</h3><p class="small mute">${esc(a.agent)}, ${esc(when(a.at))}</p>${a.detail?`<pre>${esc(a.detail)}</pre>`:''}</div><div class="row"><button class="btn xs" data-no="${esc(a.id)}" id="no-${esc(a.id)}">Reject</button><button class="btn main xs" data-ok="${esc(a.id)}" id="ok-${esc(a.id)}">Approve</button></div></div>`;
const LK={call:'var(--c2)',email:'var(--c4)',stage:'var(--c3)',note:'var(--hot)'}, LT={call:'Call: ',email:'Email: '};

const V={
today(){
  const cs=list('contacts'), s=stats(cs), wait=cs.filter(c=>c.stage==='new').sort((a,b)=>a.created<b.created?1:-1), ts=sortTasks(list('tasks').filter(t=>!t.done&&t.due&&t.due<=day())), ap=list('approvals').filter(a=>a.status==='pending');
  if(!cs.length)return head('Your pipeline starts here','Add the first lead by hand, or bring in a list you already have.','<button class="btn main" data-act="add">Add lead</button><button class="btn" data-act="import">Import a CSV</button>');
  const st=STAGE.slice(0,6), by=st.map(x=>cs.filter(c=>c.stage===x[0])), mx=Math.max(1,...by.map(a=>a.length)), fee=a=>a.reduce((t,c)=>t+(+c.monthly||0),0), late=ts.filter(t=>t.due<day()).length;
  const wk=cs.filter(c=>Date.now()-new Date(c.created)<6048e5).length, spend=list('campaigns').reduce((t,k)=>t+(+k.spend||0),0), adw=s.won.filter(c=>list('campaigns').some(k=>k.name===c.campaign)).length, likely=s.open.reduce((t,c)=>t+(+c.monthly||0)*prob(c.stage)/100,0);
  const feed=cs.flatMap(c=>(c.log||[]).map(l=>({...l,c}))).sort((a,b)=>a.at<b.at?1:-1).slice(0,8), old=wait[wait.length-1];
  return `${head('Today',`${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}. ${wait.length?`${wait.length} ${wait.length===1?'lead is':'leads are'} waiting for a first call.`:'Every new lead has been contacted.'}`)}
  ${kpi([['Waiting',wait.length,old?`longest ${ago(old.created)}`:'nobody waiting','leads'],['New this week',wk,pl(cs.length,'lead')+' in total','leads'],['Open pipeline',gbp(s.openM),`a month, ${pl(s.open.length,'deal')}`,'pipeline'],['Likely to win',gbp(likely),'a month, by stage','forecast'],['Won',gbp(s.wonM),s.noFee?`a month, ${s.noFee} with no fee set`:'a month','companies'],['Cost per client',adw?gbp(spend/adw):'None yet',`${gbp(spend)} ad spend`,'campaigns']])}
  <div class="grid2"><div>${pn('Call first',wait.length,wait.slice(0,8).map(c=>`<div class="it cl"><div class="grow">${who(c,[c.company,c.service].filter(Boolean).join(', '))}</div>${c.phone?`<a class="small tel" href="tel:${esc(c.phone.replace(/[^+\d]/g,''))}">${esc(c.phone)}</a>`:''}<span class="tag hot">${esc(ago(c.created))}</span><button class="btn xs" id="called-${esc(c.id)}" data-called="${esc(c.id)}">Log call</button></div>`).join('')||'<p class="mute">Nobody is waiting. New leads show up here the moment they arrive.</p>')}
  ${pn('Agents need a yes',ap.length,ap.map(askRow).join('')||'<p class="mute">No requests waiting.</p>')}</div>
  <div>${pn('Pipeline',s.open.length+' open',`<div class="in" style="gap:0">${st.map((x,i)=>`<div class="pb"><span>${x[1]}</span><i style="width:${by[i].length/mx*100}%;--k:${SC[x[0]]}"></i><b>${by[i].length}</b><em>${fee(by[i])?gbp(fee(by[i])):''}</em></div>`).join('')}</div>`,'<a class="link" href="#pipeline" style="color:inherit">Open board</a>')}
  ${pn('Due',ts.length+(late?`, ${late} overdue`:''),ts.map(taskRow).join('')||'<p class="mute">Nothing due.</p>')}
  ${pn('Latest activity','',`<div style="padding-top:12px">${feed.map(l=>`<div class="log" style="--k:${LK[l.type]||'var(--c0)'}"><p><button class="name" data-open="${esc(l.c.id)}">${esc(l.c.name)}</button> ${esc((LT[l.type]||'')+(l.text.length>90?l.text.slice(0,90)+'…':l.text))}</p><p class="mute">${esc(l.by)}, ${esc(when(l.at))}</p></div>`).join('')}</div>`)}</div></div>`},
pipeline(){
  const cs=list('contacts').sort((a,b)=>a.created<b.created?1:-1),s=stats(cs);
  return `${head('Pipeline',`${pl(s.open.length,'open deal')} worth ${gbp(s.openM)} a month. Drag a card, or use its menu, to change stage.`,`<button class="btn" data-act="lost" id="lostbtn" aria-pressed="${showLost}">${showLost?'Hide':'Show'} lost (${cs.filter(c=>c.stage==='lost').length})</button>`)}<div class="board" id="board">${STAGE.filter(s=>showLost||s[0]!=='lost').map(([k,l])=>{const a=cs.filter(c=>c.stage===k), m=a.reduce((s,c)=>s+(+c.monthly||0),0);return `<section class="col" data-col="${k}" aria-label="${l}" style="--k:${SC[k]}"><header>${l}<span>${a.length}${m?` · ${gbp(m)}`:''}</span></header>${a.map(c=>`<article class="card" draggable="true" data-card="${esc(c.id)}"><button class="name" data-open="${esc(c.id)}">${esc(c.name)}</button><p>${esc([c.company,c.service].filter(Boolean).join(', '))}</p><div class="meta"><span>${c.monthly!=null?gbp(c.monthly)+'/mo':c.oneOff!=null?gbp(c.oneOff)+' one-off':'<span class="mute">No fee</span>'}</span><span class="mute">${esc(k==='new'?ago(c.created):c.source||'')}</span></div><select id="st-${esc(c.id)}" data-stage="${esc(c.id)}" aria-label="Stage for ${esc(c.name)}">${opt(STAGE,k)}</select></article>`).join('')}</section>`}).join('')}</div>`},
tasks(){
  const a=list('tasks'), o=sortTasks(a.filter(t=>!t.done)), d=a.filter(t=>t.done).slice(-15), T=day(), late=o.filter(t=>t.due&&t.due<T), now_=o.filter(t=>t.due===T), next=o.filter(t=>!t.due||t.due>T);
  return `${head('Tasks',`${o.length} open, ${late.length?late.length+' overdue':'nothing overdue'}.`)}<form id="taskform" class="bar"><input id="t-title" placeholder="What needs doing?" aria-label="Task" required><select id="t-contact" aria-label="Lead">${opt(list('contacts').sort((a,b)=>a.name<b.name?-1:1).map(c=>[c.id,c.name]),'','No lead')}</select><input id="t-due" type="date" aria-label="Due" value="${day()}"><button class="btn main">Add task</button></form>${[['Overdue',late],['Today',now_],['Coming up',next],['Done',d]].filter(x=>x[1].length).map(([l,x])=>pn(l,x.length,x.map(taskRow).join(''))).join('')||'<p class="mute">All done.</p>'}`},
campaigns(){
  const cs=list('contacts'), cp=list('campaigns').sort((a,b)=>(+b.spend||0)-(+a.spend||0));
  const R=cp.map(k=>{const l=cs.filter(c=>c.campaign===k.name), b=l.filter(c=>(c.peak??IDX[c.stage])>=2), w=l.filter(c=>c.stage==='won');return{...k,l:l.length,b:b.length,w:w.length,m:w.reduce((s,c)=>s+(+c.monthly||0),0)}});
  const T=R.reduce((t,r)=>({s:t.s+(+r.spend||0),l:t.l+r.l,b:t.b+r.b,w:t.w+r.w,m:t.m+r.m}),{s:0,l:0,b:0,w:0,m:0}), dash='<span class="mute">None</span>', per=(a,b)=>b?gbp(a/b):dash;
  const cells=(r,sp)=>`<td class="n" data-l="Leads">${r.l}</td><td class="n" data-l="Per lead">${per(sp,r.l)}</td><td class="n" data-l="Calls">${r.b}</td><td class="n" data-l="Per call">${per(sp,r.b)}</td><td class="n" data-l="Clients">${r.w}</td><td class="n" data-l="Per client">${per(sp,r.w)}</td><td class="n" data-l="Won a month">${gbp(r.m)}</td>`;
  const tr=r=>`<tr><td data-l="Campaign"><b style="font-weight:600">${esc(r.name)}</b></td><td data-l="Platform" class="mute">${esc(r.platform)}</td><td class="n" data-l="Spend (£)"><input type="number" min="0" id="sp-${esc(r.id)}" data-spend="${esc(r.id)}" value="${esc(r.spend??'')}" aria-label="Spend on ${esc(r.name)} in pounds"></td>${cells(r,r.spend)}</tr>`;
  return `${head('Campaigns','Type spend in for now. Meta and Google fill it in once they are connected.')}${kpi([['Spend',gbp(T.s),pl(R.length,'campaign')],['Leads',T.l,'from ads'],['Cost per lead',T.l?gbp(T.s/T.l):'None yet'],['Cost per call',T.b?gbp(T.s/T.b):'None yet',pl(T.b,'call')+' booked'],['Cost per client',T.w?gbp(T.s/T.w):'None yet',pl(T.w,'client')+' won'],['Won',gbp(T.m),'a month in fees']])}<form id="campform" class="bar"><input id="k-name" placeholder="Campaign name, matching utm_campaign" aria-label="Campaign name" required><select id="k-plat" aria-label="Platform">${opt(['Meta','Google','LinkedIn','TikTok'],'Meta')}</select><button class="btn">Add campaign</button></form>${R.length?`<div class="scroll"><table class="stack nw"><thead><tr><th>Campaign</th><th>Platform</th>${['Spend (£)','Leads','Per lead','Calls','Per call','Clients','Per client','Won a month'].map(h=>`<th class="n">${h}</th>`).join('')}</tr></thead><tbody>${R.map(tr).join('')}<tr class="tot"><td data-l="">Total, ${pl(R.length,'campaign')}</td><td data-l=""></td><td class="n" data-l="Spend (£)">${gbp(T.s)}</td>${cells(T,T.s)}</tr></tbody></table></div>`:'<p class="mute">Add a campaign, then choose it on a lead to see what each client costs.</p>'}`},
agents(){
  const ap=list('approvals'), p=ap.filter(a=>a.status==='pending'), done=ap.filter(a=>a.status!=='pending').sort((a,b)=>a.at<b.at?1:-1).slice(0,8);
  return `${head('Agents','They add leads, notes and tasks by themselves. Client messages always wait for you here.')}${pn('Waiting for your yes',p.length,p.map(askRow).join('')||'<p class="mute">No requests waiting.</p>')}
  ${pn('Your agents',list('agents').length,`<div class="agents">${list('agents').sort((a,b)=>a.name<b.name?-1:1).map(a=>`<div class="agent"><div class="row"><span class="st" style="--k:${a.off?'var(--c0)':'var(--c3)'}">${a.off?'Paused':'Ready'}</span><code class="end">${esc(a.key)}</code></div><div><h3>${esc(a.name)}</h3><p class="small mute">${esc(a.job)}</p></div><p class="small mute">${a.runs?`${pl(a.runs,'update')}, last ${esc(when(a.last))}`:'No updates sent yet'}</p><label>Stage changes<select id="md-${esc(a.id)}" data-mode="${esc(a.id)}">${opt([['ask','Ask me first'],['auto','Move by itself'],['off','Pause this agent']],a.off?'off':a.mode)}</select></label></div>`).join('')||'<p class="mute agent" style="grid-column:1/-1">No agents yet. They appear here once Grok Bot is connected.</p>'}</div>`)}
  ${done.length?pn('Recent decisions',done.length,done.map(a=>`<div class="it"><div class="grow">${esc(a.title)}</div><span class="st" style="--k:${a.status==='approved'?'var(--c3)':'var(--c0)'}">${a.status==='approved'?'Approved':'Rejected'}${a.kind==='message'&&a.status==='approved'?', not sent':''}</span></div>`).join('')):''}`},
connections(){
  const C=[['Website forms','Every sterlingwork.co.uk enquiry becomes a lead with its ad source attached.','Nothing to buy. Your site posts to the CRM.','First'],['Meta Ads','Instant-form leads arrive in seconds, spend fills in daily, and won clients go back to Meta.','System user token, pixel ID and Conversions API token.','First'],['Calendly','A booking moves the lead to Call booked and adds the time.','Personal access token on a plan that includes webhooks.','First'],['Grok Bot','Agents read and update leads through your own MCP connector.','A key per agent, made by the CRM.','First'],['Google Ads','Daily spend by campaign, and won clients sent back as conversions.','Developer token, which Google has to approve, plus a Google login.','Next'],['Gmail','Approved messages send from hello@sterlingwork.co.uk and replies land on the lead.','Google Workspace login.','Next'],['Claude','Lead summaries, call prep and a Monday report.','Claude API key.','Next'],['Stripe','Paid invoices show real income per client and per campaign.','Restricted, read-only key.','Later']];
  return `${head('Connections',"Nothing is connected yet. Keys go in the private settings on Vercel, never in the CRM.")}<div class="scroll"><table class="stack"><thead><tr><th>App</th><th>What it does</th><th>What you'll need</th><th>Order</th></tr></thead><tbody>${C.map(c=>`<tr><td data-l="App"><div class="who">${av(c[0])}<b style="font-weight:600;white-space:nowrap">${c[0]}</b></div></td><td data-l="What it does">${c[1]}</td><td data-l="What you'll need" class="mute">${c[2]}</td><td data-l="Order"><span class="st" style="--k:${c[3]==='First'?'var(--hot)':'var(--c0)'}">${c[3]}</span></td></tr>`).join('')}</tbody></table></div>`}
};
const recLog=c=>(c.log||[]).map(l=>`<div class="log" style="--k:${LK[l.type]||'var(--c0)'}"><p>${esc((LT[l.type]||'')+l.text)}</p><p class="mute">${esc(l.by)}, ${esc(when(l.at))}</p></div>`).join('')||'<p class="mute">Nothing logged yet.</p>';
const recTasks=()=>{const a=sortTasks(list('tasks').filter(t=>t.contact===open));return a.length?pn('Tasks',a.filter(t=>!t.done).length+' open',a.map(taskRow).join('')):''};
const typing=el=>{const a=document.activeElement;return a&&el.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='checkbox'&&a.value!==a.defaultValue};
let down=false, chg=false; // hold redraws mid-click and mid-Tab so the next field isn't replaced under the user
document.addEventListener('change',()=>{chg=true;setTimeout(()=>{chg=false;if(dirty)draw()},0)},true);
function keepFocus(el,fn){const a=document.activeElement, id=a&&el.contains(a)?a.id:'';fn();if(id)$(id)?.focus({preventScroll:true})}
function draw(force){
  if(COLS.some(c=>!ready[c]))return;
  const p=list('approvals').filter(a=>a.status==='pending').length, sm=list('contacts').filter(c=>c.sample).length;
  const cnt={leads:list('contacts').filter(c=>c.stage==='new').length,tasks:list('tasks').filter(t=>!t.done&&t.due&&t.due<=day()).length,agents:p};
  $('nav').innerHTML=NAV.map(([l,v])=>`${l||v[0]==='setup'?`<span class="lb">${l||'Settings'}</span>`:''}${v.map(k=>`<a href="#${k}" title="${LBL[k]}"${k===view?' aria-current="page"':''}>${ic(k)}<span>${LBL[k]}</span>${cnt[k]?`<b class="${k==='agents'?'on':''}" aria-label="${cnt[k]} ${{leads:'new',tasks:'due',agents:'waiting'}[k]}">${cnt[k]}</b>`:''}</a>`).join('')}`).join('');
  $('flag').hidden=!sm&&!mem;$('flagtext').textContent=(mem?"Your records can't be reached, so changes won't save. ":'')+(sm?`${sm} sample leads count in every total.`:'');$('clearbtn').hidden=!sm;
  const m=$('main');
  if(!force&&(down||chg||typing(m)||document.querySelector('.card.drag')))dirty=true;
  else{dirty=false;const x=$('board')?.scrollLeft||0;keepFocus(m,()=>{m.innerHTML=(V[view]||V.today)()});if($('board'))$('board').scrollLeft=x}
  if($('rec').open)drawRec();
}
addEventListener('pointerdown',()=>{down=true},true);for(const x of ['pointerup','pointercancel','dragend'])addEventListener(x,()=>{down=false;setTimeout(()=>{if(dirty)draw()},0)},true);
addEventListener('focusout',()=>setTimeout(()=>{if(dirty)draw()},60));
function show(id){open=id;drafts.note='';$('recbody').innerHTML='';$('recbody').dataset.id='';drawRec();if(!$('rec').open)$('rec').showModal();$('rec').scrollTop=0}
function route(){const h=location.hash.slice(1);if(V[h]&&h!==view){rep=null;drill=null}view=V[h]?h:'today';draw(true);scrollTo(0,0);navOpen(false)}
function navOpen(on){document.body.classList.toggle('nav',on);$('menu').setAttribute('aria-expanded',on);if(on)$('nav').querySelector('[aria-current]')?.focus()}
$('menu').onclick=()=>navOpen(!document.body.classList.contains('nav'));$('veil').onclick=()=>navOpen(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('nav')){navOpen(false);$('menu').focus()}});$('nav').addEventListener('click',e=>{if(e.target.closest('a'))navOpen(false)});
function openAdd(){$('f-service').innerHTML=opt(SERVICES,'','Not set');$('f-source').innerHTML=opt(SOURCES,'Referral');$('f-campaign').innerHTML=opt(list('campaigns').map(k=>k.name),'','None');$('addbox').showModal();$('f-name').focus()}
function csv(t){const out=[];let r=[],f='',q=false;t=t.replace(/^\uFEFF/,'');for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);out.push(r);r=[];f=''}else f+=c}r.push(f);out.push(r);return out.filter(r=>r.some(x=>x.trim()))}
async function doImport(){
  const R=csv($('i-text').value);if(R.length<2){$('i-msg').textContent='Choose a file or paste at least a header row and one lead.';return}
  const h=R[0].map(x=>x.trim().toLowerCase().replace(/ .*|\(.*/,'')), known=['name','company','email','phone','service','source','campaign','stage','monthly'];
  if(!h.some(x=>['name','company','email'].includes(x))){$('i-msg').textContent='The first row needs a name, company or email column.';return}
  if(R.length>501){$('i-msg').textContent='Import up to 500 leads at a time.';return}
  let a=0,u=0;$('i-go').disabled=true;
  for(const r of R.slice(1)){const d={};h.forEach((k,i)=>{if(known.includes(k))d[k]=(r[i]||'').trim()});if(d.monthly)d.monthly=d.monthly.replace(/[£,\s]/g,'');if(d.stage){const s=STAGE.find(s=>s.some(x=>x.toLowerCase()===d.stage.toLowerCase()));d.stage=s?s[0]:'new'}if(!d.name&&!d.company&&!d.email)continue;d.quiet=true;const o=addLead(d,'CSV import');o.result==='created'?a++:u++;await chain['contacts/'+o.id]}
  $('i-go').disabled=false;$('i-text').value='';$('i-file').value='';$('i-msg').textContent='';$('impbox').close();say(`${a} added, ${u} updated`);
}
async function clearSample(){
  const gone=[];for(const c of COLS)for(const x of list(c))if(x.sample){const {id,...d}=x;gone.push([c,id,d])}
  for(const [c,id] of gone)save(c,id,null);
  say(`${gone.length} sample records removed`,()=>gone.forEach(([c,id,d])=>save(c,id,d)));
}
const act={add:openAdd,import(){$('addbox').close();$('impbox').showModal()},doimport:doImport,clearsample:clearSample,
 lost(){showLost=!showLost;draw(true)},
 del(){const id=open,o=S.contacts[id];$('rec').close();save('contacts',id,null);say(`${o.name} deleted`,()=>save('contacts',id,o))},
 notetask(){const t=$('n-text').value.trim();if(!t){$('n-text').focus();return}$('n-text').value='';drafts.note='';save('tasks',uid('t'),{title:t.slice(0,300),contact:open,due:day(),done:false,by:'You'});say('Task added for today')}};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='undo'){$('toast').hidden=true;const f=undoFn;undoFn=null;if(f)f();return}
  if('close' in d)b.closest('dialog').close();
  else if(d.act)act[d.act]();
  else if(d.open)show(d.open);
  else if(d.called){const o=S.contacts[d.called];patch(d.called,{stage:'contacted',peak:Math.max(o.peak||0,1),firstContact:o.firstContact||now()},'call','First call made');say(`Call logged for ${o.name}`,()=>save('contacts',d.called,o))}
  else if(d.log){const t=$('n-text').value.trim();if(!t&&d.log==='note'){$('n-text').focus();return}const o=S.contacts[open];$('n-text').value='';drafts.note='';$('n-text').blur();const first=d.log!=='note'&&!o.firstContact?{firstContact:now(),...(o.stage==='new'?{stage:'contacted',peak:Math.max(o.peak||0,1)}:{})}:{};patch(open,first,d.log,t||(d.log==='call'?'Call made':'Email sent'));draw(true)}
  else if(d.ok||d.no){const id=d.ok||d.no,a=S.approvals[id];if(!a)return;const o=S.contacts[a.contact];save('approvals',id,{...a,status:d.ok?'approved':'rejected',decided:now()});if(d.ok&&o){if(a.kind==='move')move(a.contact,a.stage,a.agent,true);else patch(a.contact,{},'note','Message approved, not sent yet:\n'+a.detail,a.agent)}say(d.ok?'Approved':'Rejected',()=>{save('approvals',id,a);if(d.ok&&o)save('contacts',a.contact,o)})}
});
document.addEventListener('change',e=>{
  const t=e.target,d=t.dataset;
  if(d.stage)move(d.stage,t.value);
  else if(d.task){const o=S.tasks[d.task];if(o)save('tasks',d.task,{...o,done:t.checked})}
  else if(d.f){const o=S.contacts[open];if(!o)return;let v=t.value.trim();if(d.f==='tags'){patch(open,{tags:v.split(',').map(x=>x.trim()).filter(Boolean)});return}if(d.f.startsWith('x.')){patch(open,{x:{...(o.x||{}),[d.f.slice(2)]:t.type==='number'?(v===''?null:+v):v}});return}if(t.type==='number')v=v===''?null:Math.max(0,+v);if(d.f==='name'&&!v){t.value=o.name;return}if(t.type==='email'&&v&&!t.checkValidity()){t.reportValidity();return}if((o[d.f]??'')!==(v??''))patch(open,{[d.f]:v})}
  else if(d.spend){const o=S.campaigns[d.spend];if(o)save('campaigns',d.spend,{...o,spend:t.value===''?null:Math.max(0,+t.value)})}
  else if(d.mode){const o=S.agents[d.mode];if(o)save('agents',d.mode,{...o,off:t.value==='off',mode:t.value==='off'?o.mode:t.value})}
  else if(t.id==='i-file'&&t.files[0])t.files[0].text().then(x=>{$('i-text').value=x;$('i-msg').textContent='File read. Check the rows, then import.'});
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){F.q=t.value;$('rows').innerHTML=rows()}else if(t.id==='n-text')drafts.note=t.value;hot?.snapshot(state)});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target.id;
  if(f==='addform'){const g=k=>$('f-'+k).value.trim(), r=addLead({name:g('name'),company:g('company'),email:g('email'),phone:g('phone'),service:g('service'),source:g('source'),campaign:g('campaign'),monthly:g('monthly'),note:g('note')});e.target.reset();$('addbox').close();say(r.result==='created'?'Lead added':'That email was already here, so the lead was updated')}
  if(f==='taskform'){save('tasks',uid('t'),{title:$('t-title').value.trim(),contact:$('t-contact').value||null,due:$('t-due').value||null,done:false,by:'You'});draw(true);$('t-title').focus()}
  if(f==='campform'){const n=$('k-name').value.trim();if(list('campaigns').some(k=>k.name===n)){say('There is already a campaign with that name');return}save('campaigns',uid('k'),{name:n,platform:$('k-plat').value,spend:null});draw(true)}
});
let dragId=null;
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('.card');if(!c)return;dragId=c.dataset.card;c.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId)});
document.addEventListener('dragover',e=>{const c=e.target.closest?.('.col');if(!dragId||!c)return;e.preventDefault();document.querySelectorAll('.col.over').forEach(x=>x!==c&&x.classList.remove('over'));c.classList.add('over')});
document.addEventListener('drop',e=>{const c=e.target.closest?.('.col');if(!dragId||!c)return;e.preventDefault();const id=dragId;dragId=null;document.querySelector('.card.drag')?.classList.remove('drag');c.classList.remove('over');move(id,c.dataset.col)});
document.addEventListener('dragend',()=>{dragId=null;document.querySelectorAll('.drag,.over').forEach(x=>x.classList.remove('drag','over'));if(dirty)draw()});
$('rec').addEventListener('close',()=>{open=null;drafts.note='';document.body.append($('toast'));draw(true)});
for(const i of ['addbox','impbox'])$(i).addEventListener('close',()=>document.body.append($('toast')));
addEventListener('hashchange',route);
setInterval(()=>{quiet();if(view==='today'&&!$('rec').open&&!document.hidden)draw()},60000);

/* keep the place and unsaved text when a new version loads */
const hot=self.claude?.hot, FI=['name','company','email','phone','service','source','campaign','monthly','note'];
const state=()=>({open,drafts,F,showLost,rep,add:$('addbox').open?Object.fromEntries(FI.map(k=>[k,$('f-'+k).value])):null});
let back=null;
function restore(){const d=back;back=null;if(!d)return;if(d.open&&S.contacts[d.open]){const n=d.drafts?.note;show(d.open);if(n){$('n-text').value=n;drafts.note=n}}if(d.add){openAdd();for(const k of FI)$('f-'+k).value=d.add[k]??''}}
async function start(d){
  if(d&&d.F){back=d;Object.assign(F,d.F);rep=d.rep||null;drafts=d.drafts||{};showLost=!!d.showLost}
  hot?.snapshot(state);
  const h=location.hash.slice(1);view=V[h]?h:'today';
  try{db=self.claude?.use?await claude.use('db'):null}catch(e){db=null}
  if(!db){mem=true;COLS.forEach(c=>ready[c]=true);draw(true);return}
  const slow=setTimeout(()=>{const l=$('loading');if(l)l.textContent="Your records can't be reached yet. Still trying."},10000);
  for(const c of COLS)db.collection(c).limit(1000).onSnapshot(s=>{
    if(s.metadata.fromCache&&!s.docs.length&&!ready[c])return;
    const n={};for(const x of s.docs)n[x.id]=x.data();
    for(const k in pend)if(pend[k]&&k.startsWith(c+'/')){const id=k.slice(c.length+1);if(S[c][id])n[id]=S[c][id];else delete n[id]}
    S[c]=n;ready[c]=true;if(COLS.every(x=>ready[x])){clearTimeout(slow);draw();restore();if(!s.metadata.fromCache)quiet()}
  },e=>{clearTimeout(slow);if(!ready[c]){const l=$('loading');if(l)l.textContent="Your records couldn't be opened. Reload the page to try again."}else say('Live updates stopped. Reload the page to carry on.')});
}
