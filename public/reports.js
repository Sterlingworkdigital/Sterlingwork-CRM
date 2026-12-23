/* Report engine: sources, fields, filters, grouping, charts, dashboards */
const PAL=[1,2,3,4,5,6].map(n=>`var(--c${n})`), REST='var(--c0)';
const cfg=()=>S.config.main||{}, setCfg=ch=>save('config','main',{...cfg(),...ch});
const prob=k=>k==='won'?100:k==='lost'?0:((cfg().prob||{})[k]??{new:5,contacted:10,booked:25,held:40,proposal:60}[k]??0);
const openSt=s=>s==='won'?'Won':s==='lost'?'Lost':'Open';
const toD=v=>{if(!v)return null;const d=/^\d{4}-\d\d-\d\d$/.test(v)?ld(v):new Date(v);return isNaN(d)?null:d};
const daysTo=v=>{const d=toD(v);return d?Math.round((ld(day(d))-ld(day()))/864e5):null};
const lastAt=c=>(c.log&&c.log[0]&&c.log[0].at)||c.created;
const yn=v=>v?'Yes':'No', num=v=>v==null||v===''||isNaN(+v)?null:+v;
const uniq=a=>[...new Set(a.filter(Boolean))];
const f_=(k,l,t,get,opts)=>({k,l,t,get,opts});
function baseDeal(){return [
 f_('name','Lead','text',c=>c.name),f_('company','Company','text',c=>c.company),f_('stage','Stage','choice',c=>SN[c.stage],()=>STAGE.map(s=>s[1])),f_('state','Open, won or lost','choice',c=>openSt(c.stage),()=>['Open','Won','Lost']),
 f_('service','Service','choice',c=>c.service,()=>uniq([...SERVICES,...list('contacts').map(c=>c.service)])),f_('source','Source','choice',c=>c.source,()=>uniq([...SOURCES,...list('contacts').map(c=>c.source)])),f_('campaign','Campaign','choice',c=>c.campaign,()=>uniq([...list('campaigns').map(c=>c.name),...list('contacts').map(c=>c.campaign)])),
 f_('tags','Tags','multi',c=>c.tags||[],()=>uniq(list('contacts').flatMap(c=>c.tags||[]))),
 f_('monthly','Monthly fee','money',c=>num(c.monthly)),f_('oneOff','One-off fee','money',c=>num(c.oneOff)),f_('year','First-year value','money',c=>num(c.monthly)==null&&num(c.oneOff)==null?null:(+c.monthly||0)*12+(+c.oneOff||0)),f_('likely','Likely monthly value','money',c=>num(c.monthly)==null?null:c.monthly*prob(c.stage)/100),f_('prob','Chance of winning (%)','num',c=>prob(c.stage)),
 f_('created','Added','date',c=>c.created),f_('closeDate','Expected close','date',c=>c.closeDate),f_('wonAt','Won on','date',c=>c.stage==='won'?c.wonAt:null),f_('last','Last activity','date',lastAt),
 f_('quiet','Days since last activity','num',c=>-daysTo(lastAt(c))),f_('age','Days since added','num',c=>-daysTo(c.created)),f_('speed','Minutes to first contact','num',c=>c.firstContact&&c.created?Math.max(0,Math.round((new Date(c.firstContact)-new Date(c.created))/6e4)):null),f_('cycle','Days to win','num',c=>c.stage==='won'&&c.wonAt?Math.max(0,Math.round((new Date(c.wonAt)-new Date(c.created))/864e5)):null),
 f_('email','Email','text',c=>c.email),f_('phone','Phone','text',c=>c.phone),f_('lostReason','Lost reason','text',c=>c.lostReason),
 ...(cfg().fields||[]).map(x=>f_('x.'+x.key,x.label,x.type,c=>x.type==='num'?num(c.x?.[x.key]):c.x?.[x.key],()=>x.opts||[]))]}
const DEFSCORE=[{f:'phone',op:'filled',v:'',p:10},{f:'source',op:'is',v:'Referral',p:25},{f:'source',op:'is',v:'Google Ads',p:15},{f:'monthly',op:'gte',v:'700',p:20},{f:'quiet',op:'gte',v:'7',p:-20}];
function scoreOf(c){const F=baseDeal(), why=[], reach=Math.min(4,c.peak??IDX[c.stage]??0)*8;if(reach)why.push([`Reached ${STAGE[Math.min(4,c.peak??0)][1].toLowerCase()}`,reach]);for(const r of cfg().score||DEFSCORE){const f=F.find(x=>x.k===r.f);if(f&&test(f,r,c))why.push([`${f.l} ${opLabel(f,r)}`,+r.p||0])}return{n:Math.max(0,Math.min(100,20+why.reduce((s,w)=>s+w[1],0))),why}}
const SRC={
 deals:{l:'Leads and deals',date:'created',cols:['name','company','stage','service','monthly','created'],rows:()=>list('contacts'),fields:()=>[...baseDeal(),f_('score','Lead score','num',c=>scoreOf(c).n)],open:c=>c.id},
 reached:{l:'Stages reached',date:'created',cols:['name','rs','source','campaign'],rows:()=>list('contacts').flatMap(c=>STAGE.slice(0,Math.min(5,c.peak??0)+1).map((s,i)=>({...c,rs:i}))),fields:()=>[f_('rs','Stage reached','choice',c=>STAGE[c.rs][1],()=>STAGE.slice(0,6).map(s=>s[1])),...baseDeal()],open:c=>c.id},
 activity:{l:'Activity',date:'at',cols:['at','kind','text','lead','by'],rows:()=>list('contacts').flatMap(c=>(c.log||[]).map(a=>({...a,c}))),fields:()=>[f_('kind','Type','choice',a=>({note:'Note',call:'Call',email:'Email',stage:'Stage change',system:'Update'}[a.type]||a.type),()=>['Note','Call','Email','Stage change','Update']),f_('at','Date','date',a=>a.at),f_('text','What happened','text',a=>a.text),f_('by','Who','choice',a=>a.by,()=>uniq(list('contacts').flatMap(c=>(c.log||[]).map(a=>a.by)))),f_('lead','Lead','text',a=>a.c.name),f_('stage','Stage now','choice',a=>SN[a.c.stage],()=>STAGE.map(s=>s[1])),f_('source','Source','choice',a=>a.c.source,()=>SOURCES)],open:a=>a.c.id},
 tasks:{l:'Tasks',date:'due',cols:['title','due','state','lead'],rows:()=>list('tasks'),fields:()=>[f_('title','Task','text',t=>t.title),f_('due','Due','date',t=>t.due),f_('state','Status','choice',t=>t.done?'Done':t.due&&t.due<day()?'Overdue':'Open',()=>['Open','Overdue','Done']),f_('by','Added by','choice',t=>t.by,()=>uniq(list('tasks').map(t=>t.by))),f_('lead','Lead','text',t=>S.contacts[t.contact]?.name)],open:t=>t.contact},
 campaigns:{l:'Campaigns',cols:['name','platform','spend','leads','cpl','won','cpc'],rows:()=>{const cs=list('contacts');return list('campaigns').map(k=>{const l=cs.filter(c=>c.campaign===k.name);return{...k,leads:l.length,booked:l.filter(c=>(c.peak??0)>=2).length,won:l.filter(c=>c.stage==='won').length,mon:l.filter(c=>c.stage==='won').reduce((s,c)=>s+(+c.monthly||0),0)}})},fields:()=>[f_('name','Campaign','text',k=>k.name),f_('platform','Platform','choice',k=>k.platform,()=>['Meta','Google','LinkedIn','TikTok']),f_('spend','Spend','money',k=>num(k.spend)),f_('leads','Leads','num',k=>k.leads),f_('booked','Calls booked','num',k=>k.booked),f_('won','Clients won','num',k=>k.won),f_('mon','Monthly fees won','money',k=>k.mon),f_('cpl','Cost per lead','money',k=>k.leads&&num(k.spend)!=null?k.spend/k.leads:null),f_('cpb','Cost per booked call','money',k=>k.booked&&num(k.spend)!=null?k.spend/k.booked:null),f_('cpc','Cost per client','money',k=>k.won&&num(k.spend)!=null?k.spend/k.won:null)],open:()=>null},
 quotes:{l:'Quotes',date:'created',cols:['no','lead','status','monthly','oneOff','created'],rows:()=>list('quotes'),fields:()=>[f_('no','Quote','text',q=>q.no),f_('lead','Lead','text',q=>S.contacts[q.contact]?.name),f_('status','Status','choice',q=>q.status,()=>['Draft','Sent','Accepted','Declined']),f_('monthly','Monthly total','money',q=>qTotal(q).m),f_('oneOff','One-off total','money',q=>qTotal(q).o),f_('created','Created','date',q=>q.created),f_('expires','Valid until','date',q=>q.expires)],open:q=>q.contact}
};
/* filters, shared by reports, lead views, scoring and automations */
const OPS={text:[['has','contains'],['is','is'],['not','is not'],['filled','is filled in'],['blank','is empty']],choice:[['is','is'],['not','is not'],['filled','is filled in'],['blank','is empty']],multi:[['is','include'],['not','do not include'],['filled','are set'],['blank','are empty']],num:[['gte','at least'],['lte','at most'],['eq','is exactly'],['filled','is filled in'],['blank','is empty']],date:[['lastn','in the last (days)'],['nextn','in the next (days)'],['tm','is this month'],['lm','is last month'],['tq','is this quarter'],['ty','is this year'],['gte','on or after'],['lte','on or before'],['filled','is filled in'],['blank','is empty']]};
OPS.money=OPS.num;const NOVAL=['filled','blank','tm','lm','tq','ty'];
const opLabel=(f,r)=>{const o=(OPS[f.t]||OPS.text).find(o=>o[0]===r.op);return (o?o[1]:'')+(NOVAL.includes(r.op)?'':' '+r.v)};
function test(f,r,row){
  let v=f.get(row);const has=Array.isArray(v)?v.length>0:v!=null&&v!=='';
  if(r.op==='blank')return !has;if(r.op==='filled')return has;
  if(!NOVAL.includes(r.op)&&(r.v===''||r.v==null))return true;
  if(r.op==='not')return Array.isArray(v)?!v.includes(r.v):String(v??'').toLowerCase()!==String(r.v).toLowerCase();
  if(!has)return false;
  if(f.t==='multi')return v.includes(r.v);
  if(f.t==='num'||f.t==='money')return r.op==='gte'?v>=+r.v:r.op==='lte'?v<=+r.v:v===+r.v;
  if(f.t==='date'){const d=toD(v), n=new Date(), k=daysTo(v);if(!d)return false;const q=x=>x.getFullYear()*4+Math.floor(x.getMonth()/3), m=x=>x.getFullYear()*12+x.getMonth();return r.op==='lastn'?k<=0&&k>-Math.max(1,+r.v):r.op==='nextn'?k>=0&&k<=+r.v:r.op==='tm'?m(d)===m(n):r.op==='lm'?m(d)===m(n)-1:r.op==='tq'?q(d)===q(n):r.op==='ty'?d.getFullYear()===n.getFullYear():r.op==='gte'?day(d)>=r.v:day(d)<=r.v}
  return r.op==='has'?String(v).toLowerCase().includes(String(r.v).toLowerCase()):String(v).toLowerCase()===String(r.v).toLowerCase();
}
const passes=(F,fl,any,row)=>{const a=(fl||[]).map(r=>[F.find(f=>f.k===r.f),r]).filter(x=>x[0]);return !a.length||(any?a.some(([f,r])=>test(f,r,row)):a.every(([f,r])=>test(f,r,row)))};
function filterUI(sc,F,arr,extra){
  return (arr||[]).map((r,i)=>{const f=F.find(x=>x.k===r.f)||F[0], id=`fl-${sc}-${i}`, d=k=>`data-fl="${esc(sc)}|${i}|${k}" id="${esc(id)}-${k}"`, o=f.opts?f.opts():null, nv=NOVAL.includes(r.op);
    const v=nv?'<span class="v0"></span>':(f.t==='choice'||f.t==='multi')?`<select ${d('v')} aria-label="Value">${opt(uniq([...(o||[]),r.v]),r.v,'Choose')}</select>`:`<input ${d('v')} aria-label="Value" value="${esc(r.v)}" type="${f.t==='date'&&['gte','lte'].includes(r.op)?'date':f.t==='text'?'text':'number'}">`;
    return `<div class="fl${extra?' flp':''}"><select ${d('f')} aria-label="Field">${opt(F.map(x=>[x.k,x.l]),f.k)}</select><select ${d('op')} aria-label="Condition">${opt(OPS[f.t]||OPS.text,r.op)}</select>${v}${extra?`<input type="number" ${d('p')} value="${esc(r.p)}" aria-label="Points">`:''}<button type="button" data-flx="${esc(sc)}|${i}" id="${esc(id)}-x" aria-label="Remove this condition">&times;</button></div>`}).join('');
}
const SCOPES={rep:{get:()=>rep.def.filters||[],set:a=>{rep.def.filters=a;rep.dirty=true},F:()=>SRC[rep.def.src].fields()},lead:{get:()=>F.conds,set:a=>{F.conds=a;F.view=''},F:()=>SRC.deals.fields()},score:{get:()=>cfg().score||DEFSCORE,set:a=>setCfg({score:a}),F:baseDeal}};
const scope=k=>k.startsWith('r:')?{get:()=>S.rules[k.slice(2)]?.conds||[],set:a=>{const id=k.slice(2);save('rules',id,{...S.rules[id],conds:a})},F:()=>SRC.deals.fields()}:SCOPES[k];

/* run a report */
const isN=f=>f.t==='num'||f.t==='money';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function bucket(d,by){const y=d.getFullYear(),m=d.getMonth();
  if(by==='year')return[y+'',y+''];if(by==='quarter'){const q=Math.floor(m/3)+1;return[`${y}-${q}`,`Q${q} ${y}`]}
  if(by==='week'){const x=new Date(y,m,d.getDate()-((d.getDay()+6)%7));return[day(x),`w/c ${x.getDate()} ${MON[x.getMonth()]}`]}
  if(by==='day')return[day(d),`${d.getDate()} ${MON[m]}`];return[`${y}-${pad(m+1)}`,`${MON[m]} ${y}`]}
function keys(f,by,row){
  const v=f.get(row);if(v==null||v===''||(Array.isArray(v)&&!v.length))return[['~','Not set']];
  if(f.t==='multi')return v.map(x=>[x,x]);
  if(f.t==='date'){const d=toD(v);return d?[bucket(d,by)]:[['~','Not set']]}
  if(isN(f)){const s=f.t==='money'?250:f.k==='score'||f.k==='prob'?20:10,b=Math.floor(v/s)*s,p=f.t==='money'?gbp:String;return[[String(b+1e6).padStart(9,'0'),`${p(b)} to ${p(b+s-1)}`]]}
  const o=f.opts?f.opts().indexOf(v):-1;return[[o>=0?String(o).padStart(4,'0'):'z'+v,String(v)]];
}
function run(def,xdate){
  const src=SRC[def.src]||SRC.deals,F=src.fields(),by=k=>F.find(f=>f.k===k);
  let rows=src.rows().filter(r=>passes(F,def.filters,def.any,r));
  if(xdate&&src.date){const f=by(src.date);rows=rows.filter(r=>test(f,xdate,r))}
  const g1=by(def.g1),g2=by(def.g2),m=by(def.m),agg=m?def.agg||'count':'count';
  const val=a=>{if(agg==='count')return a.length;const n=a.map(m.get).filter(x=>x!=null);if(!n.length)return agg==='sum'?0:null;const s=n.reduce((x,y)=>x+y,0);return agg==='sum'?s:agg==='avg'?s/n.length:agg==='min'?Math.min(...n):Math.max(...n)};
  const money=agg!=='count'&&m.t==='money',fmt=v=>v==null?'None':money?gbp(v):Number(v).toLocaleString('en-GB',{maximumFractionDigits:1});
  const mLabel=agg==='count'?'Number of '+({deals:'leads',reached:'leads',activity:'activities'}[def.src]||def.src):({sum:'Total',avg:'Average',min:'Lowest',max:'Highest'}[agg]+' '+m.l.toLowerCase());
  const R={src,F,rows,g1,g2:g1?g2:null,m,agg,val,fmt,mLabel,total:val(rows),groups:[],cols:[]};
  if(g1){
    const G=new Map(),C=new Map();
    for(const r of rows)for(const [k,l] of keys(g1,def.g1by||'month',r)){if(!G.has(k))G.set(k,{k,l,rows:[],c:new Map()});const g=G.get(k);g.rows.push(r);if(g2)for(const [ck,cl] of keys(g2,def.g2by||'month',r)){C.set(ck,cl);if(!g.c.has(ck))g.c.set(ck,[]);g.c.get(ck).push(r)}}
    if(def.src==='reached'&&def.g1==='rs')STAGE.slice(0,6).forEach((s,i)=>{const k=String(i).padStart(4,'0');if(!G.has(k)&&rows.length)G.set(k,{k,l:s[1],rows:[],c:new Map()})});
    if(g1.t==='date'){ // fill empty periods so time runs evenly along the axis
      const by=def.g1by||'month',D=rows.map(r=>toD(g1.get(r))).filter(Boolean).sort((a,b)=>a-b);
      if(D.length){const d=new Date(D[0].getFullYear(),by==='day'||by==='week'?D[0].getMonth():Math.floor(D[0].getMonth()/3)*(by==='quarter'?3:0)+(by==='month'?D[0].getMonth():0),by==='day'||by==='week'?D[0].getDate():1),end=bucket(D[D.length-1],by)[0];
        for(let i=0;i<400;i++){const [k,l]=bucket(d,by);if(k>end)break;if(!G.has(k))G.set(k,{k,l,rows:[],c:new Map()});by==='day'?d.setDate(d.getDate()+1):by==='week'?d.setDate(d.getDate()+7):by==='month'?d.setMonth(d.getMonth()+1):by==='quarter'?d.setMonth(d.getMonth()+3):d.setFullYear(d.getFullYear()+1)}}}
    R.groups=[...G.values()].map(g=>({...g,v:val(g.rows)}));
    const nat=(a,b)=>a.k<b.k?-1:1;R.groups.sort(def.sort==='high'?(a,b)=>(b.v??-1e18)-(a.v??-1e18)||nat(a,b):def.sort==='low'?(a,b)=>(a.v??1e18)-(b.v??1e18)||nat(a,b):nat);
    R.cols=[...C].map(([k,l])=>({k,l})).sort(nat);
  }
  return R;
}
/* charts: every mark carries a tooltip and opens the rows behind it */
const mk=(g,c,style,txt)=>`<button class="mk" data-dr="${esc(g.k)}${c?'|'+esc(c.k):''}" data-tip="${esc(txt)}" aria-label="${esc(txt)}" style="${style}"></button>`;
const legend=(a,v)=>`<div class="leg${v?' v':''}">${a.map(x=>`<span><i style="background:${x.c}"></i>${esc(x.l)}${x.v!=null?`<b>${esc(x.v)}</b>`:''}</span>`).join('')}</div>`;
const nice=m=>{if(m<=0)return 1;const p=10**Math.floor(Math.log10(m));return [1,2,2.5,5,10].map(x=>x*p).find(x=>x>=m)};
function chart(def,R){
  const t=def.chart||'bar', none='<p class="mute">Nothing matches yet. Change the filters, or add some records.</p>';
  if(t==='metric')return `<div><p class="big">${esc(R.fmt(R.total))}</p><p class="mute">${esc(R.mLabel)}</p></div>`;
  if(t==='gauge'){const g=+def.target||0,p=g?Math.min(100,(R.total||0)/g*100):0;return `<div><p class="big">${esc(R.fmt(R.total))}</p><div class="meter" role="img" aria-label="${Math.round(p)}% of target"><i style="width:${p}%"></i></div><p class="mute">${g?`${Math.round((R.total||0)/g*100)}% of ${esc(R.fmt(g))}. ${esc(R.mLabel)}`:'Set a target to see progress'}</p></div>`}
  if(t==='table')return table(def,R,8);
  if(!R.rows.length)return none;if(!R.g1)return '<p class="mute">Choose what to group rows by to see a chart.</p>';
  let G=R.groups;const mx=Math.max(...G.map(g=>g.v||0),0)||1, S2=R.g2&&['count','sum'].includes(R.agg);
  let C=R.cols;const stg=R.g2?.k==='stage'||R.g2?.k==='rs',top=stg?C:C.slice(0,6), col=c=>{if(stg)return SC[(STAGE.find(s=>s[1]===c.l)||[])[0]]||REST;const i=top.findIndex(x=>x.k===c.k);return i<0?REST:PAL[i]}, tipT=(g,c,v)=>`${g.l}${c?', '+c.l:''}\n${R.mLabel}: ${R.fmt(v)}`;
  const lg=R.g2&&C.length>1?legend([...top.map(c=>({l:c.l,c:col(c)})),...(C.length>top.length?[{l:'Everything else',c:REST}]:[])]):'';
  const seg=(g,f)=>S2?C.map(c=>[c,g.c.has(c.k)?R.val(g.c.get(c.k)):0]).filter(x=>x[1]>0).map(([c,v])=>f(c,v,col(c))).join(''):(g.v>0?f(null,g.v,'var(--c1)'):'');
  if(t==='bar')return `${S2?lg:''}<div>${G.slice(0,30).map(g=>`<div class="hb"><span>${esc(g.l)}</span><div><div class="t" style="width:${Math.max(0,(g.v||0)/mx*78)}%">${seg(g,(c,v,k)=>mk(g,c,`flex:${v} 1 0;background:${k}`,tipT(g,c,v)))}</div><b>${esc(R.fmt(g.v))}</b></div></div>`).join('')}</div>${G.length>30?'<p class="mute small">Showing the first 30 groups.</p>':''}`;
  if(t==='column'){G=G.slice(-36);const lab=G.length<=14;return `${S2?lg:''}<div class="scroll"><div class="cols">${G.map(g=>`<div>${lab||g.v===mx?`<b>${esc(R.fmt(g.v))}</b>`:''}${seg(g,(c,v,k)=>mk(g,c,`height:${v/mx*150}px;background:${k}`,tipT(g,c,v)))}</div>`).join('')}</div><div class="colx">${G.map(g=>`<span>${esc(g.l)}</span>`).join('')}</div></div>`}
  if(t==='line'){
    G=G.filter(g=>g.k!=='~');if(!G.length)return none;const sets=S2?top.map(c=>({c,k:col(c),v:G.map(g=>g.c.has(c.k)?R.val(g.c.get(c.k)):0)})):[{c:null,k:'var(--c1)',v:G.map(g=>g.v||0)}];
    const hi=nice(Math.max(...sets.flatMap(s=>s.v))||1),x=i=>G.length<2?50:i/(G.length-1)*100;
    return `${S2?lg:''}<div class="ln">${[0,.5,1].map(q=>`<div class="g" style="bottom:${q*100}%"><span>${esc(R.fmt(hi*q))}</span></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${sets.map(s=>`<polyline points="${s.v.map((v,i)=>`${x(i)},${100-v/hi*100}`).join(' ')}" fill="none" style="stroke:${s.k}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>${sets.map(s=>s.v.map((v,i)=>mk(G[i],s.c,`left:${x(i)}%;top:${100-v/hi*100}%;--k:${s.k};background:none`,tipT(G[i],s.c,v)).replace('class="mk"','class="mk dot"')).join('')).join('')}</div><div class="lnx"><span>${esc(G[0].l)}</span>${G.length>1?`<span>${esc(G[G.length-1].l)}</span>`:''}</div>${S2&&C.length>top.length?'<p class="small mute">Showing the first 6 lines.</p>':''}`}
  if(t==='donut'){
    const P=G.filter(g=>g.v>0), sum=P.reduce((s,g)=>s+g.v,0);if(!sum)return none;const big=[...P].sort((a,b)=>b.v-a.v), keep=P.length>6?big.slice(0,5):P, rest=P.length>6?big.slice(5).reduce((s,g)=>s+g.v,0):0;
    const parts=[...keep.map((g,i)=>({g,l:g.l,v:g.v,c:PAL[i]})),...(rest?[{g:null,l:'Everything else',v:rest,c:REST}]:[])];let at=0;const L=2*Math.PI*40,gap=parts.length>1?1.6:0;
    return `<div class="don"><svg viewBox="0 0 100 100" role="img" aria-label="${esc(R.mLabel)}">${parts.map(p=>{const w=p.v/sum*L,h=`<circle cx="50" cy="50" r="40" fill="none" style="stroke:${p.c};cursor:pointer" stroke-width="14" stroke-dasharray="${Math.max(.5,w-gap)} ${L}" stroke-dashoffset="${-at}" transform="rotate(-90 50 50)" data-tip="${esc(`${p.l}\n${R.fmt(p.v)}, ${Math.round(p.v/sum*100)}%`)}"${p.g?` data-dr="${esc(p.g.k)}"`:''}/>`;at+=w;return h}).join('')}<text x="50" y="55" text-anchor="middle" style="fill:var(--ink);font-weight:600;font-size:${R.fmt(sum).length>6?11:14}px">${esc(R.fmt(sum))}</text></svg>${legend(parts.map(p=>({l:p.l,c:p.c,v:R.fmt(p.v)})),true)}</div>`}
  if(t==='funnel'){let prev=null;return `<div class="fnl">${G.map(g=>{const p=prev==null?'':prev?Math.round((g.v||0)/prev*100)+'%':'';prev=g.v||0;return `<div><span>${esc(g.l)}</span><div class="bx">${mk(g,null,`width:${(g.v||0)/mx*100}%`,tipT(g,null,g.v)+(p?`\n${p} of the step before`:''))}</div><span><b>${esc(R.fmt(g.v))}</b> <em>${p}</em></span></div>`}).join('')}</div>`}
  return none;
}
const show1=(f,r)=>{const v=f.get(r);if(v==null||v===''||(Array.isArray(v)&&!v.length))return '<span class="mute">Not set</span>';return esc(f.t==='money'?gbp(v):f.t==='date'?(/T/.test(v)?when(v):toD(v)?.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})):f.t==='multi'?v.join(', '):f.t==='num'?v.toLocaleString('en-GB',{maximumFractionDigits:1}):v)};
function detail(R,rows,cols,max){
  const F=cols.map(k=>R.F.find(f=>f.k===k)).filter(Boolean);if(!F.length)return '<p class="mute">Choose at least one column.</p>';if(!rows.length)return '<p class="mute">No records match.</p>';
  return `<div class="scroll"><table class="stack"><thead><tr>${F.map(f=>`<th${isN(f)?' class="n"':''}>${esc(f.l)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,max).map(r=>{const id=R.src.open(r);return `<tr>${F.map((f,i)=>`<td data-l="${esc(f.l)}"${isN(f)?' class="n"':''}>${i===0&&id&&S.contacts[id]?`<button class="name" data-open="${esc(id)}">${show1(f,r)}</button>`:show1(f,r)}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>${rows.length>max?`<p class="mute small">Showing ${max} of ${rows.length}. Export to see them all.</p>`:''}`;
}
function table(def,R,max=200){
  if(!R.g1)return detail(R,sortRows(def,R),def.cols?.length?def.cols:R.src.cols,max);
  if(!R.rows.length)return '<p class="mute">No records match.</p>';
  const c=R.g2?R.cols:[], cell=(k,v)=>`<td class="n" data-l="${esc(k)}">${esc(v)}</td>`;
  return `<div class="scroll"><table class="stack"><thead><tr><th>${esc(R.g1.l)}</th>${c.map(x=>`<th class="n">${esc(x.l)}</th>`).join('')}${R.agg!=='count'&&!c.length?'<th class="n">Records</th>':''}<th class="n">${c.length?'Total':esc(R.mLabel)}</th></tr></thead><tbody>${R.groups.slice(0,max).map(g=>`<tr><td data-l="${esc(R.g1.l)}"><button class="name" data-dr="${esc(g.k)}">${esc(g.l)}</button></td>${c.map(x=>cell(x.l,g.c.has(x.k)?R.fmt(R.val(g.c.get(x.k))):'0')).join('')}${R.agg!=='count'&&!c.length?cell('Records',g.rows.length):''}${cell(c.length?'Total':R.mLabel,R.fmt(g.v))}</tr>`).join('')}<tr class="tot"><td data-l="">Total</td>${c.map(x=>cell(x.l,R.fmt(R.val(R.rows.filter(r=>keys(R.g2,def.g2by||'month',r).some(k=>k[0]===x.k)))))).join('')}${R.agg!=='count'&&!c.length?cell('Records',R.rows.length):''}<td class="n" data-l="Total"><b>${esc(R.fmt(R.total))}</b></td></tr></tbody></table></div>`;
}
const sortRows=(def,R)=>{const f=R.F.find(x=>x.k===def.sortBy)||R.F.find(x=>x.k===R.src.date)||R.F[0],s=def.sort==='low'?1:-1;return [...R.rows].sort((a,b)=>{let x=f.get(a),y=f.get(b);if(x==null||x==='')return 1;if(y==null||y==='')return -1;return x<y?-s:x>y?s:0})};

const CH=[['bar','Bars'],['column','Columns'],['line','Line'],['donut','Donut'],['funnel','Funnel'],['metric','Single number'],['gauge','Progress to a target'],['table','Table only']];
const STARTERS=[
 ['Sales funnel','How many leads reach each stage',{src:'reached',g1:'rs',chart:'funnel'}],
 ['Leads by source and stage','Which channels produce leads that move',{src:'deals',g1:'source',g2:'stage',chart:'bar',sort:'high'}],
 ['New leads by week','Is lead flow growing?',{src:'deals',g1:'created',g1by:'week',chart:'column'}],
 ['Open pipeline by stage','Monthly fees still to be won',{src:'deals',filters:[{f:'state',op:'is',v:'Open'}],g1:'stage',agg:'sum',m:'monthly',chart:'bar'}],
 ['Cost per client by campaign','Which ads actually win clients',{src:'campaigns',g1:'name',agg:'max',m:'cpc',chart:'bar',sort:'low'}],
 ['Quiet deals','Open deals with no activity for 5 days',{src:'deals',filters:[{f:'state',op:'is',v:'Open'},{f:'quiet',op:'gte',v:'5'}],cols:['name','company','stage','monthly','last','quiet'],chart:'table',sortBy:'quiet',sort:'high'}],
 ['Why deals are lost','Lost leads with the reason',{src:'deals',filters:[{f:'state',op:'is',v:'Lost'}],cols:['name','service','source','monthly','lostReason'],chart:'table'}],
 ['My activity','Calls, notes and emails this month',{src:'activity',filters:[{f:'at',op:'tm',v:''}],g1:'kind',chart:'donut'}]];
const describe=d=>{const F=(SRC[d.src]||SRC.deals).fields(),n=k=>F.find(f=>f.k===k)?.l.toLowerCase();return `${(SRC[d.src]||SRC.deals).l}${d.g1&&n(d.g1)?`, by ${n(d.g1)}`:''}${d.g2&&n(d.g2)?` and ${n(d.g2)}`:''}`};
V.reports=()=>{
  if(!rep){const a=list('reports').sort((a,b)=>a.name.localeCompare(b.name));return `${head('Reports','Group any records two ways, chart them, then click a bar to see who is behind it.','<button class="btn main" data-act="newrep" id="newrep">New report</button>')}${a.length?`<div class="scroll" style="margin-bottom:12px"><table class="stack"><thead><tr><th>Report</th><th>Based on</th><th>Shown as</th><th class="n">Records</th></tr></thead><tbody>${a.map(r=>`<tr><td data-l="Report"><button class="name" data-rep="${esc(r.id)}">${esc(r.name)}</button></td><td data-l="Based on" class="mute">${esc(describe(r))}</td><td data-l="Shown as">${esc((CH.find(c=>c[0]===(r.chart||'bar'))||CH[0])[1])}</td><td class="n" data-l="Records">${run(r).rows.length}</td></tr>`).join('')}</tbody></table></div>`:''}${pn('Start from a common question','',`<div class="starts">${STARTERS.map((s,i)=>`<button data-start="${i}"><b>${s[0]}</b><span class="small mute">${s[1]}</span></button>`).join('')}</div>`)}`}
  const d=rep.def,R=run(d),F=R.F,O=F.map(f=>[f.k,f.l]),D=[['day','Day'],['week','Week'],['month','Month'],['quarter','Quarter'],['year','Year']],s=(k,o,l,b,v)=>`<label>${l}<select id="rp-${k}" data-rp="${k}">${opt(o,v??d[k],b)}</select></label>`;
  const nums=F.filter(isN).map(f=>[f.k,f.l]),dt=k=>F.find(f=>f.k===d[k])?.t==='date',dr=drill&&R.g1?R.groups.find(g=>g.k===drill[0]):null,drows=dr?(drill[1]!=null?dr.c.get(drill[1])||[]:dr.rows):null;
  return `<div class="head"><div><button class="link small mute" data-act="backrep" id="backrep">All reports</button><h1>${esc(d.name||'New report')}</h1><p>${R.rows.length.toLocaleString('en-GB')} records. ${esc(R.mLabel)}: ${esc(R.fmt(R.total))}.</p></div><div class="row"><button class="btn main" data-act="saverep" id="saverep">${rep.id?(rep.dirty?'Save changes':'Saved'):'Save report'}</button><button class="btn" data-act="exprep" id="exprep">Export CSV</button><button class="btn" data-act="copyrep" id="copyrep">Duplicate</button>${rep.id?'<button class="btn" data-act="delrep" id="delrep">Delete</button>':''}</div></div>
  <div class="build"><div class="ctl"><label>Report name<input id="rp-name" data-rp="name" value="${esc(d.name||'')}" placeholder="New report"></label>${s('src',Object.entries(SRC).map(([k,v])=>[k,v.l]),'Report on')}
  <fieldset><legend>Group and count</legend>${dt('g1')?`<div class="pair">${s('g1',O,'Group rows by','No grouping')}${s('g1by',D,'Each',null,d.g1by||'month')}</div>`:s('g1',O,'Group rows by','No grouping')}${d.g1?(dt('g2')?`<div class="pair">${s('g2',O,'Then across by','Nothing')}${s('g2by',D,'Each',null,d.g2by||'month')}</div>`:s('g2',O,'Then across by','Nothing')):''}<div class="pair">${s('agg',[['count','Count records'],['sum','Total'],['avg','Average'],['min','Lowest'],['max','Highest']],'Show')}${(d.agg||'count')!=='count'?s('m',nums,'Of','Choose'):'<span></span>'}</div></fieldset>
  <fieldset><legend>Filters</legend>${filterUI('rep',F,d.filters)}${(d.filters||[]).length>1?s('any',[['','All of these'],['1','Any of these']],'Match'):''}<button class="btn" data-fladd="rep" id="fladd-rep">Add filter</button></fieldset>
  <fieldset><legend>Display</legend>${s('chart',CH,'Chart',null,d.chart||'bar')}${d.chart==='gauge'?`<label>Target<input id="rp-target" data-rp="target" type="number" value="${esc(d.target||'')}"></label>`:''}<div class="pair">${s('sort',d.g1?[['','Natural order'],['high','Highest first'],['low','Lowest first']]:[['high','High to low'],['low','Low to high']],'Order')}${d.g1?'<span></span>':s('sortBy',O,'Sort by','Date')}</div><details id="colpick"${rep.cols?' open':''}><summary>Columns (${(d.cols||R.src.cols).length})</summary>${F.map(f=>`<label class="chk"><input type="checkbox" id="rc-${esc(f.k)}" data-rc="${esc(f.k)}"${(d.cols||R.src.cols).includes(f.k)?' checked':''}>${esc(f.l)}</label>`).join('')}</details></fieldset>
  <button class="btn" data-act="todash" id="todash">Add to a dashboard</button></div>
  <div class="prev">${d.chart==='table'?'':`<section class="pn" aria-label="Chart"><div class="in" style="display:block;padding:14px">${chart(d,R)}</div></section>`}${table(d,R)}${dr?`<section id="drill" style="margin-top:14px"><div class="row" style="margin-bottom:8px"><h2 class="grow">${esc(dr.l)}${drill[1]!=null?', '+esc(R.cols.find(c=>c.k===drill[1])?.l):''}: ${drows.length}</h2><button class="btn xs" data-act="undrill" id="undrill">Close</button></div>${detail(R,drows,d.cols||R.src.cols,200)}</section>`:''}</div></div>`;
};
let dash=null,dedit=false,drange='';
const RANGE=[['','All time'],['lastn:7','Last 7 days'],['lastn:30','Last 30 days'],['lastn:90','Last 90 days'],['tm','This month'],['tq','This quarter'],['ty','This year']];
const curDash=()=>{const a=list('dashboards').sort((x,y)=>(x.order||0)-(y.order||0));return a.find(d=>d.id===dash)||a[0]};
const isM=w=>S.reports[w.r]?.chart==='metric';
const strip=(d,xd)=>{const m=(d.items||[]).filter(isM);return m.length?`<div class="kpis ks">${m.map(w=>{const r=S.reports[w.r],R=run(r,xd);return `<button data-rep="${esc(w.r)}"><span class="lb">${esc(r.name)}</span><b>${esc(R.fmt(R.total))}</b><span class="sb">${esc(R.mLabel)}</span></button>`}).join('')}</div>`:''};
V.dashboards=()=>{
  const d=curDash();if(!d)return head('Dashboards','Put your saved reports side by side on one page.','<button class="btn main" data-act="newdash">Make a dashboard</button>');
  const [op,v]=drange.split(':'),xd=drange?{op,v}:null,rs=list('reports').sort((a,b)=>a.name.localeCompare(b.name));
  return `<div class="head"><div>${dedit?`<label>Dashboard name<input id="dn" data-dn="${esc(d.id)}" value="${esc(d.name)}"></label>`:`<h1>${esc(d.name)}</h1><p>${pl((d.items||[]).length,'report')}. Click any figure to open it.</p>`}</div><div class="row"><select id="dpick" aria-label="Dashboard" style="width:auto">${opt(list('dashboards').sort((x,y)=>(x.order||0)-(y.order||0)).map(x=>[x.id,x.name]),d.id)}</select><select id="drange" aria-label="Dates" style="width:auto">${opt(RANGE,drange)}</select><button class="btn" data-act="newdash" id="newdash">New dashboard</button><button class="btn${dedit?' main':''}" data-act="dedit" id="dedit">${dedit?'Done':'Edit'}</button></div></div>
  ${dedit?`<div class="row" style="margin-bottom:12px"><select id="wadd" aria-label="Add a report" style="width:auto;max-width:100%">${opt(rs.map(r=>[r.id,r.name]),'','Add a report')}</select><button class="btn" data-act="deldash" id="deldash">Delete this dashboard</button></div>`:''}
  ${dedit?'':strip(d,xd)}<div class="dash">${(d.items||[]).map((w,i)=>{if(!dedit&&isM(w))return '';const r=S.reports[w.r];if(!r)return dedit?`<section class="wid"><p class="mute">This report was deleted.</p><button class="btn xs" data-w="${i}|x">Remove</button></section>`:'';const R=run(r,xd);return `<section class="wid w${w.w||3}"><button class="name" data-rep="${esc(w.r)}">${esc(r.name)}</button>${dedit?`<div class="row"><button class="btn xs" data-w="${i}|-1" id="wl${i}" aria-label="Move earlier">&larr;</button><button class="btn xs" data-w="${i}|1" id="wr${i}" aria-label="Move later">&rarr;</button><select id="ws${i}" data-ws="${i}" aria-label="Width" style="width:auto">${opt([['2','Third'],['3','Half'],['6','Full']],String(w.w||3))}</select><button class="btn xs" data-w="${i}|x" id="wx${i}">Remove</button></div>`:''}<div>${chart(r,R)}</div></section>`}).join('')||'<p class="mute">This dashboard is empty. Choose Edit, then add a report.</p>'}</div>`;
};
const csvText=a=>a.map(r=>r.map(v=>{v=String(v??'');if(/^[=+\-@]/.test(v)&&isNaN(+v)&&!/^\+[\d ]+$/.test(v))v="'"+v;return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
async function saveFile(filename,data,what){const dl=self.claude?.use?await claude.use('downloads'):null;try{if(dl)await dl.save({filename,data});else{await navigator.clipboard.writeText(data);say(what+' copied. Paste it where you need it.')}}catch(e){say("The download didn't go through. Try it again.")}}
const slug=s=>String(s||'report').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'report';
const openRep=(id,def)=>{rep={id,def:structuredClone(def),dirty:!id};drill=null;if(view!=='reports'){view='reports';location.hash='reports'}draw(true);scrollTo(0,0)};
Object.assign(act,{
 newrep(){openRep(null,{name:'',src:'deals',g1:'stage',chart:'bar',filters:[]})},
 backrep(){const go=()=>{rep=null;drill=null;draw(true)};if(rep.dirty&&rep.id){const old=rep;go();say('Changes left unsaved',()=>{rep=old;draw(true)})}else go()},
 saverep(){const {name,...d}=rep.def;const id=rep.id||uid('r'),n=(name||'').trim()||describe(rep.def);rep={id,def:{...rep.def,name:n},dirty:false};save('reports',id,{...d,name:n});draw(true);say('Report saved')},
 copyrep(){openRep(null,{...rep.def,name:(rep.def.name||'Report')+' copy'});say('Working on a copy. Save it to keep it.')},
 delrep(){const id=rep.id,o=S.reports[id];rep=null;save('reports',id,null);draw(true);say(`${o.name} deleted`,()=>save('reports',id,o))},
 undrill(){drill=null;draw(true)},
 exprep(){const d=rep.def,R=run(d);let a;if(R.g1)a=[[R.g1.l,...R.cols.map(c=>c.l),R.g2?'Total':R.mLabel],...R.groups.map(g=>[g.l,...R.cols.map(c=>g.c.has(c.k)?R.val(g.c.get(c.k)):0),g.v??''])];else{const F=(d.cols||R.src.cols).map(k=>R.F.find(f=>f.k===k)).filter(Boolean);a=[F.map(f=>f.l),...sortRows(d,R).map(r=>F.map(f=>{const v=f.get(r);return Array.isArray(v)?v.join('; '):v??''}))]}saveFile(slug(d.name)+'-'+day()+'.csv',csvText(a),'Report')},
 todash(){if(!rep.id||rep.dirty)act.saverep();const d=curDash(),id=d?d.id:uid('d'),o=d?S.dashboards[id]:{name:'My dashboard',order:1,items:[]};save('dashboards',id,{...o,items:[...(o.items||[]),{r:rep.id,w:3}]});say(`Added to ${o.name}`,()=>save('dashboards',id,d?o:null))},
 newdash(){const id=uid('d');dash=id;dedit=true;save('dashboards',id,{name:'New dashboard',order:Date.now(),items:[]});draw(true);$('dn').select()},
 dedit(){dedit=!dedit;draw(true)},
 deldash(){const id=curDash().id,o=S.dashboards[id];dedit=false;dash=null;save('dashboards',id,null);draw(true);say(`${o.name} deleted`,()=>save('dashboards',id,o))}});
const updDash=f=>{const {id}=curDash(),o=S.dashboards[id],it=structuredClone(o.items||[]);f(it);save('dashboards',id,{...o,items:it})};
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-dr]');
  if(m){const w=m.closest('.wid');if(w){const b=w.querySelector('[data-rep]');openRep(b.dataset.rep,S.reports[b.dataset.rep])}const s=m.dataset.dr,i=s.indexOf('|');drill=i<0?[s]:[s.slice(0,i),s.slice(i+1)];draw(true);$('drill')?.scrollIntoView({block:'nearest'});return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.rep)openRep(d.rep,S.reports[d.rep]);
  else if(d.start){const s=STARTERS[d.start];openRep(null,{name:s[0],...s[2]})}
  else if(d.w){const [i,a]=d.w.split('|');updDash(it=>{const x=it.splice(+i,1)[0];if(a!=='x')it.splice(Math.max(0,+i+ +a),0,x)});draw(true)}
  else if(d.fladd){const s=scope(d.fladd),f=s.F()[0];s.set([...s.get(),{f:f.k,op:(OPS[f.t]||OPS.text)[0][0],v:'',...(d.fladd==='score'?{p:10}:{})}]);draw(true)}
  else if(d.flx){const [k,i]=d.flx.split('|'),s=scope(k);s.set(s.get().filter((_,j)=>j!==+i));draw(true)}
});
document.addEventListener('change',e=>{
  const t=e.target,d=t.dataset;
  if(d.fl){const [k,i,p]=d.fl.split('|'),s=scope(k),a=structuredClone(s.get()),r=a[i];if(!r)return;r[p]=t.value;if(p==='f'){const f=s.F().find(x=>x.k===t.value);r.op=(OPS[f.t]||OPS.text)[0][0];r.v=''}if(p==='op')if(NOVAL.includes(r.op))r.v='';s.set(a);draw()}
  else if(d.rp){const k=d.rp;rep.def[k]=t.value;rep.dirty=true;drill=null;if(k==='src'){const n=rep.def.name;rep.def={name:n,src:t.value,filters:[],chart:'bar',g1:SRC[t.value].fields().find(f=>f.t==='choice')?.k||''}}if(k==='agg'&&t.value!=='count'&&!rep.def.m)rep.def.m=SRC[rep.def.src].fields().find(isN)?.k||'';draw()}
  else if(d.rc){const R=SRC[rep.def.src],c=rep.def.cols||[...R.cols];rep.def.cols=t.checked?[...c,d.rc]:c.filter(x=>x!==d.rc);rep.dirty=true;rep.cols=true;draw()}
  else if(d.dn)save('dashboards',d.dn,{...S.dashboards[d.dn],name:t.value.trim()||'Dashboard'});
  else if(d.ws)updDash(it=>{it[d.ws].w=+t.value});
  else if(t.id==='dpick'){dash=t.value;draw()}
  else if(t.id==='drange'){drange=t.value;draw()}
  else if(t.id==='wadd'&&t.value){const v=t.value;updDash(it=>it.push({r:v,w:3}))}
});
const tipEl=$('tip');
function tipOn(e){const m=e.target.closest?.('[data-tip]');if(!m){tipEl.hidden=true;return}tipEl.textContent=m.dataset.tip;tipEl.hidden=false;const r=m.getBoundingClientRect(),x=e.type==='focusin'?r.left+r.width/2:e.clientX,y=e.type==='focusin'?r.top:e.clientY;tipEl.style.left=Math.max(8,Math.min(innerWidth-tipEl.offsetWidth-8,x+12))+'px';tipEl.style.top=Math.max(8,y-tipEl.offsetHeight-10)+'px'}
document.addEventListener('pointermove',tipOn);document.addEventListener('focusin',tipOn);addEventListener('scroll',()=>{tipEl.hidden=true},true);
