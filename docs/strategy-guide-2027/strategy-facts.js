/* What the AI is given, and the parts of the finished strategy it never writes.
   strategyFacts(A, S, o) turns the worksheet answers into:
     who    sales or lettings, new or established
     qa     every question with its answer, by section
     sums   every sum already done, in words (the only figures the AI may quote besides the agent's own)
     parts  the figures, funnel, budget and review dates, ready for strategy-doc.js
     issues anything the figures themselves show up
   No page needed, so the test profiles can be run through it too. A = answers, S = GUIDE.sections, o = {day: "First Monday", themes: [...]}. */
(function(root){
  var C=root.StrategyCalc;
  function num(v){ var x=parseFloat(String(v==null?'':v).replace(/[^0-9.]/g,'')); return isNaN(x)?NaN:x; }
  function has(v){ return v!=null&&String(v).trim()!==''; }
  function t(v){ return String(v==null?'':v).replace(/\s+/g,' ').trim(); }
  function pct(a,b){ return Math.round(a/b*100); }
  var DUE=[['dq1','2027-03-31','Q1 strategy review'],['dq2','2027-06-30','Q2 strategy review'],['dq3','2027-09-30','Q3 strategy review'],['dyear','2027-12-31','Annual strategy review']];
  var ROLE={now:'existing',later:'future',both:'both'}, ROLE_T={now:'captures existing demand',later:'builds future demand',both:'captures existing demand and builds future demand'};
  root.strategyFacts=function(A,S,o){ o=o||{};
    var by={}; S.forEach(function(s){by[s.n]=s}); var isNew=A['01.mode']==='new', lets=A['03.mode']==='lettings', qa=[], sums=[], parts={sections:{}}, m=C.money;
    function sec(n){ var x=qa.filter(function(q){return q.n===n})[0]; if(!x){ x={n:n,title:by[n].title,items:[]}; qa.push(x); } return x.items; }
    function put(n,q,a){ if(has(a)) sec(n).push([t(q),t(a)]); }
    S.forEach(function(s){ sec(s.n); });

    // 01: where they are now
    var s1=by['01'], labs=isNew?s1.newFigures:s1.figures, pre=isNew?'01.fn.':'01.fo.', F=labs.map(function(l,j){ var v=A[pre+j]; if(has(v)) put('01',l+(isNew?' (so far)':' (2026)'),v); return num(v); });
    (isNew?s1.newQuestions:s1.questions).forEach(function(q,j){ put('01',q,A[(isNew?'01.u':'01.o')+j]); });
    var val=F[0], ins=F[1], comp=isNew?F[2]:F[3], fee=isNew?F[3]:F[4], inc=isNew?NaN:F[5], fig=[], W=lets?['landlord valuations attended','instructions won','lets completed']:['valuations attended','instructions won','sales completed'];
    if(val>=0) fig.push([String(val),W[0]]); if(ins>=0) fig.push([String(ins),W[1]]); if(comp>=0) fig.push([String(comp),W[2]]);
    if(inc>0) fig.push([m(inc),'gross fee income']); if(fee>0) fig.push([m(fee),isNew?'average agreed fee':'average fee']);
    if(isNew&&F[4]>0) fig.push([m(F[4]),'current pipeline']); if(isNew&&F[5]>0) fig.push([m(F[5]),'forecast average fee','plan']);
    if(!(inc>0)&&!isNew&&comp>0&&fee>0){ inc=comp*fee; fig.push([m(inc),'gross fee income','calc']); }
    var conv0=val>0&&ins>=0?pct(ins,val):NaN;
    if(conv0>=0&&val>=10){ fig.push([conv0+'%','valuations to instructions','calc']); sums.push((isNew?'So far ':'Last year ')+conv0+'% of attended valuations became instructions ('+ins+' of '+val+').'); }
    else if(conv0>=0) sums.push(ins+' of the '+val+' valuations attended '+(isNew?'so far ':'')+'became instructions. That is too few to rely on as a rate.');
    if(!isNew&&F[2]>0&&isNaN(conv0)){ conv0=F[2]; fig.push([F[2]+'%','valuations to instructions']); }
    var cr0=ins>0&&comp>=0?pct(comp,ins):NaN; if(cr0>=0&&ins>=10){ fig.push([cr0+'%','completions against instructions','calc']); sums.push(comp+' completions against '+ins+' instructions is '+cr0+'%. These are totals for the year and are not necessarily the same transactions, so it is a planning ratio and not a confirmed conversion rate.'); }
    if(fig.length) parts.sections['01']={figures:fig};

    // 02, 04 to 07, 11: questions as written
    ['02','04','05','06','07','11'].forEach(function(n){ by[n].questions.forEach(function(q,j){ put(n,q,A[n+'.q'+j]); }); });

    // 03: ambition, calculator and objectives
    var s3=by['03'], ck=lets?'03.l.':'03.c.', keys=lets?['cur','tgt','lost','lo0','lo1','ppl','v0','i0','ref']:['fee','avg','comp','conv','ref'], cl=lets?s3.calcLet:s3.calcSales, qs=lets?s3.letQuestions:s3.questions, q3=lets?'03.lq':'03.q', ob=lets?'03.lob.':'03.ob.', N={};
    keys.forEach(function(k,j){ put('03',cl[j],A[ck+k]); N[k]=num(A[ck+k]); });
    qs.forEach(function(q,j){ if(j!==2) put('03',q,A[q3+j]); });
    var objs=[]; for(var r=0;r<5;r++){ var v=[0,1,2,3].map(function(j){return t(A[ob+r+'.'+j])}); if(v[0]) objs.push({name:v[0],now:v[1],target:v[2],by:v[3],k:'13.'+(lets?'l':'s')+r+'.'}); }
    objs.forEach(function(x,i){ sec('03').push(['Marketing objective '+(i+1),x.name+'. Starting point: '+(x.now||'not given')+'. Target: '+(x.target||'not given')+'. Deadline: '+(x.by||'not given')+'.']);
      var a=num(x.now), b=num(x.target), c=C.change(a,b); if(c!=null&&!isNaN(c)&&!(isNew&&a<10)) sums.push('"'+x.name+'" goes from '+a+' to '+b+', a change of '+(c>0?'+':'')+c+'% ('+(Math.round(b/a*10)/10)+' times the starting point).'); });
    var stats=[];
    if(!lets&&N.fee>0){ stats.push([m(N.fee),'gross fee income']); if(inc>0){ var g=C.change(inc,N.fee); sums.push('The fee income target of '+m(N.fee)+' is '+(g>=0?g+'% more':Math.abs(g)+'% less')+' than '+m(inc)+' last year.'); }
      if(N.avg>0){ var cN=Math.ceil(N.fee/N.avg-1e-9); stats.push([String(cN),'completions']); sums.push('At an average fee of '+m(N.avg)+', '+m(N.fee)+' needs '+cN+' completions.');
        if(N.comp>0&&N.conv>0){ var f=C.funnel({fee:N.fee,avg:N.avg,comp:N.comp,conv:N.conv}); stats.push([String(f.instructions),'instructions'],[String(f.valuations),'attended valuations']);
          sums.push('At the rates they have assumed ('+N.conv+'% of valuations becoming instructions, and completions at '+N.comp+'% of instructions), that is '+f.instructions+' instructions and '+f.valuations+' attended valuations in 2027.');
          if(N.ref>=0){ var mk=Math.max(0,f.valuations-N.ref); sums.push('They expect '+N.ref+' valuations from existing contacts and referrals, so marketing has to bring in the other '+mk+', about '+Math.ceil(mk/12)+' a month.'); }
          if(val>0&&!isNew) sums.push('Last year they attended '+val+' valuations, so '+f.valuations+' is '+(Math.round(f.valuations/val*10)/10)+' times as many ('+(C.change(val,f.valuations)>0?'+':'')+C.change(val,f.valuations)+'%).');
          if(ins>0&&!isNew) sums.push('Instructions go from '+ins+' to '+f.instructions+' ('+(C.change(ins,f.instructions)>0?'+':'')+C.change(ins,f.instructions)+'%).');
          parts.sections['03']={funnel:{calc:{fee:N.fee,avg:N.avg,conv:N.conv,comp:N.comp},steps:[{n:f.valuations,l:'attended valuations'},{n:f.instructions,l:'instructions'},{n:f.completions,l:'completions'}],
            rates:[[N.conv+'%','of valuations become instructions (planning assumption)'],[N.comp+'%','completions against instructions (planning assumption)'],[m(N.avg),'average fee for each completion']],result:[m(N.fee),'gross fee income target'],
            note:'These are planning estimates, based on the figures and rates I\u2019ve entered. They aren\u2019t a forecast, and the sales I complete in 2027 won\u2019t all come from instructions won in the same year.'}}; } }
      if(conv0>0&&N.conv>0&&val>=10&&N.conv!==conv0) sums.push('They assume '+N.conv+'% of valuations will become instructions. Last year it was '+conv0+'%.'); }
    // Lettings (Danielle, 23 Dec): managed and let-only together; the rate is last year's instructions against valuations; landlords can bring more than one property.
    if(lets&&(N.tgt>0||N.lo1>0)){ var lost=N.lost>0?N.lost:0, lo1=N.lo1>0?N.lo1:0, ppl=N.ppl>0?N.ppl:1, nw=0;
      if(N.tgt>0){ stats.push([String(N.tgt),'managed properties']);
        if(N.cur>=0){ var net=N.tgt-N.cur; nw=Math.max(0,net+lost); sums.push('The managed portfolio goes from '+N.cur+' to '+N.tgt+', net growth of '+net+(N.cur>0?' ('+C.change(N.cur,N.tgt)+'%)':'')+'. Allowing for '+lost+' properties lost in a typical year, that needs '+nw+' new managed properties.'); } }
      if(lo1>0) sums.push('They want '+lo1+' let-only properties in 2027'+(N.lo0>=0?', against '+N.lo0+' in 2026':'')+'.');
      var win=nw+lo1, rate=N.v0>0&&N.i0>0?Math.min(100,Math.round(N.i0/N.v0*100)):NaN;
      if(win>0){ stats.push([String(win),'properties to win']);
        if(rate>0){ var ll=Math.ceil(win/ppl-1e-9), lv=Math.ceil(ll/(rate/100)-1e-9); stats.push([String(lv),'landlord valuations']);
          sums.push('That is '+win+' properties to win ('+nw+' managed, '+lo1+' let-only)'+(ppl>1?', from about '+ll+' landlords at '+ppl+' properties each on average':'')+'. In 2026, '+N.i0+' of their '+N.v0+' landlord valuations were instructed ('+rate+'%), so at that rate they need '+lv+' landlord valuations in 2027'+(lv>N.v0?' ('+(Math.round(lv/N.v0*10)/10)+' times as many as in 2026)':lv<N.v0?', fewer than the '+N.v0+' in 2026':', the same as in 2026')+'.');
          if(N.ref>=0){ var ml=Math.max(0,lv-N.ref); sums.push('They expect '+N.ref+' of those from existing contacts and referrals, so marketing has to bring in the other '+ml+', about '+Math.ceil(ml/12)+' a month.'); }
          var steps=[{n:lv,l:'landlord valuations'}], rates=[[rate+'%','of landlord valuations instructed in 2026']];
          if(ppl>1){ steps.push({n:ll,l:'landlords instructed'}); rates.push([String(ppl),'properties per landlord on average']); }
          steps.push({n:win,l:'new properties ('+nw+' managed, '+lo1+' let-only)'}); if(lost) rates.push([String(lost),lost===1?'managed property I expect to lose during the year':'managed properties I expect to lose during the year']);
          parts.sections['03']={funnel:{steps:steps,rates:rates,result:N.tgt>0?[N.tgt+' managed properties',(N.cur>=0?'up from '+N.cur+' at the start of the year':'by the end of the year')+(lo1?', and '+lo1+' let-only properties':'')]:[lo1+' let-only properties','in 2027'],
            note:'These are planning estimates, based on the figures I\u2019ve entered. They aren\u2019t a forecast.'}}; } } }
    if(stats.length) parts.stats=stats;

    // 08 priorities
    put('08',by['08'].questions[0],A['08.q0']); [1,2,3,4].forEach(function(i){ if(has(A['08.p'+i])) sec('08').push(['Strategic priority '+i,t(A['08.p'+i])+'. Business outcome it supports: '+(t(A['08.o'+i])||'not given')+'.']); });
    put('08','Continue',A['08.cont']); put('08','Invest more',A['08.more']); put('08','Stop or pause',A['08.stop']); put('08',by['08'].questions[3]||'Anything else',A['08.q3']);
    // 09 channels
    var ch=A['09.ch']||{}, names=Object.keys(ch); if(names.length) sec('09').push(['Channels chosen, and the job of each',names.map(function(k){return k+' ('+ROLE_T[ch[k]]+')'}).join('; ')]); by['09'].questions.forEach(function(q,j){ put('09',q,A['09.q'+j]); });
    // 10 content pillars
    (A['10.th']||[]).forEach(function(k){ sec('10').push(['Content pillar: '+k,'What it should achieve: '+(t(A['10.job.'+k])||'not given')]); }); by['10'].questions.forEach(function(q,j){ put('10',q,A['10.q'+j]); });
    // 12 money and time
    var tot=num(A['12.c.total']), hrs=num(A['12.c.hours']), rows=(A['12.rows']||[]).filter(function(w){return w.p>0&&t(w.c)}), sp=rows.reduce(function(a,w){return a+w.p},0);
    put('12','Annual marketing budget (£)',A['12.c.total']); put('12','Hours a week for marketing',A['12.c.hours']); rows.forEach(function(w){ sec('12').push(['Budget share: '+t(w.c),w.p+'%'+(tot>0?' ('+m(tot*w.p/100)+')':'')]); }); by['12'].questions.forEach(function(q,j){ put('12',q,A['12.q'+j]); });
    if(tot>0){ sums.push('The budget of '+m(tot)+' a year is '+m(tot/12)+' a month, about '+m(tot/52)+' a week.'+(!lets&&N.fee>0?' It is '+(Math.round(tot/N.fee*1000)/10)+'% of the fee income target.':'')); rows.forEach(function(w){ sums.push(t(w.c)+' is '+w.p+'% of the budget: '+m(tot*w.p/100)+' a year, '+m(tot*w.p/1200)+' a month.'); });
      if(rows.length&&sp===100) parts.sections['12']={budget:{total:tot,hours:hrs>0?hrs:0,rows:rows.map(function(w){return [t(w.c),w.p]})}}; }
    else if(tot===0) sums.push('They have said they will not be spending money on marketing in 2027.');
    if(hrs>0) sums.push(hrs+(hrs===1?' hour':' hours')+' a week is about '+Math.round(hrs*52/12)+' hours a month'+(names.length?', spread across '+names.length+' channels':'')+'.');
    // 13 measures
    objs.forEach(function(x,i){ var g=function(k){return t(A[x.k+k])}; sec('13').push(['Measuring objective '+(i+1)+' ('+x.name+')','How: '+(g('how')||'not given')+'. Where: '+(g('src')||'not given')+'. Who records it: '+(g('who')||'not given')+'. Reviewed: '+(g('often')||'not given')+'.']); }); by['13'].questions.forEach(function(q,j){ put('13',q,A['13.q'+j]); });
    // 14 reviews
    var day=t(o.day), tl=[]; if(day){ tl.push(['Every month','Performance review: '+day.charAt(0).toLowerCase()+day.slice(1)]); sec('14').push(['Monthly performance review',day]); }
    DUE.forEach(function(q){ var v=A['14.'+q[0]]; if(v==null) v=q[1]; if(!v) return; var d=new Date(v+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}); tl.push([d,q[2]]); sec('14').push([q[2],d]); });
    by['14'].questions.forEach(function(q,j){ put('14',q,A['14.q'+j]); }); if(tl.length) parts.sections['14']={timeline:tl};

    return { who:{path:lets?'lettings':'sales',stage:isNew?'new':'established'}, qa:qa, sums:sums, parts:parts, channels:names.map(function(k){return [k,ROLE[ch[k]]]}), objectives:objs.map(function(x){return {name:x.name,now:x.now,target:x.target,by:x.by}}), budget:isNaN(tot)?null:tot, hours:isNaN(hrs)?null:hrs };
  };

  /* Claude's words (the shape set in worker/src/strategy.js) and our figures, put together into what strategy-doc.js draws.
     Figures, dates, targets and channel types always come from the agent's answers, whatever Claude sent. */
  var TITLES={have:'Already working for you',add:'Recommended additional support',later:'Consider as your business develops'};
  function tidy(v){ return typeof v==='string'?v.replace(/\s*\u2014\s*/g,', ').trim():Array.isArray(v)?v.map(tidy):v&&typeof v==='object'?Object.keys(v).reduce(function(a,k){a[k]=tidy(v[k]);return a},{}):v; }
  root.strategyBuild=function(raw,f,who){ raw=tidy(raw); who=who||{}; var X={}, P=f.parts.sections, O=f.objectives;
    function ob(n){ return O[n-1]; } function nn(v){ return v||'To establish'; }
    function S2(n,o){ X[n]=Object.assign({},P[n]||{},o); Object.keys(X[n]).forEach(function(k){ var v=X[n][k]; if(v==null||v===''||(Array.isArray(v)&&!v.length)) delete X[n][k]; }); }
    function lists(a){ return a.filter(function(x){return x[1]&&x[1].length}); }
    S2('01',{text:raw.s01.text,lists:lists([['Foundations to build on',raw.s01.foundations],['Challenges to address',raw.s01.challenges]])});
    S2('02',{text:raw.s02.text,implies:raw.s02.implies.map(function(r){return [r.see,r.means]})});
    S2('03',{text:raw.s03.text,objectives:raw.s03.objectives.filter(function(r){return ob(r.number)}).map(function(r){var o=ob(r.number);return [r.name,nn(o.now),nn(o.target),o.by||'a date to be decided']})});
    S2('04',{text:raw.s04.text,places:raw.s04.places.map(function(r){return [r.name,r.label,r.reason]})});
    S2('05',{text:raw.s05.text,audiences:raw.s05.audiences.map(function(a){return {t:a.name,tag:a.label,rows:a.rows.map(function(r){return [r.label,r.text]})}})});
    S2('06',{statement:raw.s06.statement,text:raw.s06.text,evidence:raw.s06.evidence.map(function(r){return [r.claim,r.proof]})});
    S2('07',{text:raw.s07.text,messages:raw.s07.messages,voice:raw.s07.voice});
    S2('08',{text:raw.s08.text,priorities:raw.s08.priorities.map(function(r){return {t:r.title,d:r.why,out:r.outcome}}),columns:lists([['Continue',raw.s08.carry_on],['Invest more',raw.s08.invest_more],['Stop or pause',raw.s08.stop_or_pause]])});
    S2('09',{text:raw.s09.text,matrix:f.channels.map(function(c){ var r=raw.s09.matrix.filter(function(m){return m.channel.toLowerCase()===c[0].toLowerCase()})[0]; return r&&[c[0],r.reaches,r.does,c[1]]; }).filter(Boolean)});
    S2('10',{text:raw.s10.text,themes:raw.s10.themes.map(function(r){return {t:r.name,lead:r.lead,d:r.purpose,ex:r.examples}})});
    S2('11',{text:raw.s11.text,journey:raw.s11.journey.map(function(r){return r.focus?[r.stage,r.need,r.approach,1]:[r.stage,r.need,r.approach]})});
    S2('12',{text:raw.s12.text,lists:lists([['What I already have',raw.s12.have],['Where I need support',raw.s12.need]])});
    var named={}; raw.s03.objectives.forEach(function(r){named[r.number]=r.name});   // the row is named after its objective, so the figures always belong to it
    S2('13',{text:raw.s13.text,score:raw.s13.score.filter(function(r){return ob(r.number)}).map(function(r){var o=ob(r.number);return [named[r.number]||o.name,nn(o.now),nn(o.target),r.where,r.review]}),after:raw.s13.after});
    S2('14',{text:raw.s14.text,lists:lists([['What would prompt a change',raw.s14.prompts],['What I\u2019ll write down when I make one',raw.s14.record]])});
    var doc={name:who.name||'',agency:who.agency||'',period:'January to December 2027',date:who.date||new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),
      summary:{text:raw.summary.text,focus:raw.summary.focus},sections:X,
      recs:{text:[raw.recs.text],from:raw.recs.from,groups:['have','add','later'].map(function(g){return {k:g,t:TITLES[g],items:raw.recs.items.filter(function(i){return i.group===g}).map(function(i){return {key:i.key,d:i.why,s:i.supports,b:i.budget,o:(who.own||{})[i.key]||''}})}}).filter(function(g){return g.items.length})},
      consider:raw.consider.map(function(c){return {t:c.title,d:c.noticed,do:c.action,n:c.section}})};
    if(f.parts.stats) doc.summary.stats=f.parts.stats;
    return doc; };

  /* every figure Claude wrote has to be one it was given. Small plain numbers ("three villages", "2 posts") are left alone. */
  var FIG=/£?\d[\d,]*(?:\.\d+)?\s?(?:%|k\b|million\b|m\b)?/gi;
  function figs(s){ return (String(s).match(FIG)||[]).map(function(x){ var n=parseFloat(x.replace(/[^\d.]/g,'')); if(/k$/i.test(x)) n*=1e3; if(/(m|million)$/i.test(x)) n*=1e6; return {s:x.trim(),n:n,unit:/[£%]/.test(x)}; }); }
  root.strategyFigures=function(raw,f,checks){ var ok={}, out=[], seen={};
    if(/million/i.test(JSON.stringify(f.qa))) ok[1e6]=1;
    figs(JSON.stringify([f.qa,f.sums,f.parts,checks||[]])).forEach(function(x){ok[x.n]=1; ok[x.n*1e3]=1; /* 350-600k */ });
    (function walk(v,w){ if(typeof v==='string') figs(v).forEach(function(x){ if(ok[x.n]||(!x.unit&&(x.n<=12||(x.n>=2024&&x.n<=2028)))||seen[x.s]) return; seen[x.s]=1; out.push('"'+x.s+'" ('+w+') isn\u2019t a figure they gave or one that was worked out for them'); });
      else if(v&&typeof v==='object') Object.keys(v).forEach(function(k){ walk(v[k],w||({consider:'considerations',recs:'recommendations',summary:'Executive Summary'}[k])||'section '+k.slice(1)); }); })(raw,'');
    return out; };
  /* and it has to have covered what they chose: each objective and channel, once */
  root.strategyCover=function(raw,f){ var out=[];
    f.objectives.forEach(function(o,i){ if(!raw.s03.objectives.some(function(r){return r.number===i+1})) out.push('Marketing objective '+(i+1)+' is missing from section 03'); });
    f.channels.forEach(function(c){ if(!raw.s09.matrix.some(function(r){return r.channel.toLowerCase()===c[0].toLowerCase()})) out.push('The channel "'+c[0]+'" is missing from section 09, or its name was changed'); });
    raw.s09.matrix.forEach(function(r){ if(!f.channels.some(function(c){return c[0].toLowerCase()===r.channel.toLowerCase()})) out.push('"'+r.channel+'" in section 09 isn\u2019t a channel they chose'); });
    if(/\u2014/.test(JSON.stringify(raw))) out.push('It uses em dashes'); if(/!/.test(JSON.stringify(raw))) out.push('It uses exclamation marks');
    return out; };
})(typeof window==='undefined'?globalThis:window);
