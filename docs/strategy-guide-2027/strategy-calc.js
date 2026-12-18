/* Every sum in the strategy is done here, never by the AI. Also checks the data that comes back before anything is shown. */
(function(){
  var C={};
  C.money=function(n){ return '£'+Math.round(n).toLocaleString('en-GB'); };
  C.pence=function(p){ return '£'+(p/100).toLocaleString('en-GB',p%100?{minimumFractionDigits:2}:{}); };
  C.change=function(a,b){ return a>0?Math.round((b-a)/a*100):null; };
  /* sales: from a fee target back to the valuations it needs. Rates are planning assumptions, never a result. */
  C.funnel=function(o){ var comp=Math.ceil(o.fee/o.avg), ins=Math.ceil(comp/(o.comp/100)-1e-9), val=Math.ceil(ins/(o.conv/100)-1e-9); return {valuations:val,instructions:ins,completions:comp,fee:o.fee}; };
  /* what a service costs over the year: monthly ones for the months left, one-offs once, per-listing ones never added up */
  C.yearCost=function(s,months){ return s.pence==null?0:s.unit==='month'?s.pence*(months||12):s.unit==='one-off'?s.pence:0; };
  C.recCost=function(doc,cat,group){ var t=0; (doc.recs.groups||[]).forEach(function(g){ if(g.k===group) g.items.forEach(function(x){ var s=cat[x.key]; if(s&&s.spend==='business'&&!s.member) t+=C.yearCost(s); }); }); return t; };

  /* the returned strategy has to pass this before it is saved. Returns a list of problems; empty means fine. */
  C.check=function(doc,steps,cat,answers){ var out=[], bad=function(m){out.push(m)}; answers=answers||{};
    function txt(v,w){ if(!v||!String(v).trim()) bad(w+' is empty'); if(/<[a-z]/i.test(String(v))) bad(w+' contains code'); }
    if(!doc||!doc.summary||!doc.sections){ return ['The strategy is incomplete']; }
    (doc.summary.text||[]).length?doc.summary.text.forEach(function(t){txt(t,'Executive Summary')}):bad('Executive Summary is empty');
    steps.forEach(function(s){ var x=doc.sections[s.n]; if(!x||!(x.text||[]).length) bad('Section '+s.n+' is missing'); else x.text.forEach(function(t){txt(t,'Section '+s.n)}); });
    var seen={}, have=answers.entitlements||[];
    ((doc.recs||{}).groups||[]).forEach(function(g){ g.items.forEach(function(x){ var s=cat[x.key];
      if(!s) return bad('"'+x.key+'" is not a service we offer');
      if(seen[x.key]) bad(s.name+' is recommended twice'); seen[x.key]=g.k;
      if(g.k==='add'&&!s.member&&have.indexOf(x.key)>-1) bad('They already have '+s.name);
      txt(x.d,s.name); if(x.price||x.cost) bad('Prices come from the catalogue, not the AI ('+s.name+')'); }); });
    for(var k in seen) if(seen[k]==='add') (cat[k].covers||[]).forEach(function(c){ if(seen[c]==='add') bad(cat[k].name+' already includes '+cat[c].name); });
    if(answers.budget!=null&&doc.recs){ var t=C.recCost(doc,cat,'add')/100; if(t>answers.budget) bad('The recommended support costs '+C.money(t)+', more than the '+C.money(answers.budget)+' budget'); }
    var b=doc.sections['12']&&doc.sections['12'].budget; if(b){ var sum=b.rows.reduce(function(a,r){return a+r[1]},0); if(sum!==100) bad('The budget adds up to '+sum+'%'); if(answers.budget!=null&&b.total!==answers.budget) bad('The budget was changed'); }
    var f=doc.sections['03']&&doc.sections['03'].funnel; if(f&&f.calc){ var r=C.funnel(f.calc), v=f.steps.map(function(s){return s.n}); if(v[0]!==r.valuations||v[1]!==r.instructions||v[2]!==r.completions) bad('The business figures in Section 03 don\u2019t add up'); }
    (doc.consider||[]).forEach(function(k){ txt(k.d,'A consideration'); txt(k.do,'What to do about "'+k.t+'"'); });
    return out; };
  window.StrategyCalc=C;
})();
