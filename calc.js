(function(){
  const asNum=(v)=>{
    const n=Number(String(v??"").replace(",", "."));
    return Number.isFinite(n)?n:0;
  };
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const dayMs=24*60*60*1000;

  function lastNDaysISO(n){
    const end=new Date(); 
    end.setHours(23,59,59,999);
    const start=new Date(end.getTime()-(n-1)*dayMs); 
    start.setHours(0,0,0,0);
    return {start,end};
  }

  function inWindow(dateISO,start,end,excludeSunday){
    const d=new Date(dateISO+"T00:00:00");
    if(d<start || d>end) return false;
    if(excludeSunday && d.getDay()===0) return false;
    return true;
  }

  function scoreForCustomer(perf,settings){
    const wG=asNum(settings.wGram);
    const wS=asNum(settings.wSarrafiye);
    const wC=asNum(settings.wCash);
    const gp=asNum(settings.gramPriceTry);

    const gram=asNum(perf.gramSold);
    const sar=asNum(perf.sarSold);
    const cashTry=asNum(perf.cashTry);

    const cashAsGram = gp>0 ? (cashTry/gp) : 0;

    const score = gram*wG + sar*wS + cashAsGram*wC;
    return score>0 ? score : 0;
  }

  function clampShares(scores,minPct,maxPct){
    const minS = clamp(asNum(minPct)/100,0,1);
    const maxS = clamp(asNum(maxPct)/100,0,1);

    let sum = scores.reduce((t,x)=>t+x,0);
    let shares = (sum>0)? scores.map(s=>s/sum) : scores.map(()=>0);

    shares = shares.map(s=> (s>0 && s<minS)?0:s);

    sum = shares.reduce((t,x)=>t+x,0);
    shares = (sum>0)? shares.map(s=>s/sum) : shares;

    let changed=true, guard=0;
    while(changed && guard<20){
      guard++;
      changed=false;
      let excess=0;

      for(let i=0;i<shares.length;i++){
        if(shares[i]>maxS){
          excess += (shares[i]-maxS);
          shares[i]=maxS;
          changed=true;
        }
      }

      if(!changed) break;

      const eligible = shares.map((s,i)=>({i,s}))
        .filter(x=>x.s>0 && x.s<maxS);

      const eligSum = eligible.reduce((t,x)=>t+x.s,0);

      if(excess>0 && eligible.length){
        if(eligSum>0){
          for(const e of eligible){
            shares[e.i]+= excess*(e.s/eligSum);
          }
        }else{
          const add=excess/eligible.length;
          for(const e of eligible){
            shares[e.i]+=add;
          }
        }
      }
    }

    shares = shares.map(s=> (s>0 && s<minS)?0:s);
    sum = shares.reduce((t,x)=>t+x,0);
    shares = (sum>0)? shares.map(s=>s/sum) : shares;

    return shares;
  }

  function apportion(total,weights){
    total=Math.max(0,Math.floor(asNum(total)));
    const sumW = weights.reduce((t,x)=>t+asNum(x),0);

    if(total===0) return weights.map(()=>0);

    if(sumW<=0){
      const base=Math.floor(total/weights.length);
      let rem=total-base*weights.length;
      return weights.map(()=> base + (rem-->0?1:0));
    }

    const exact = weights.map(w=> total*(asNum(w)/sumW));
    const base = exact.map(x=>Math.floor(x));
    let used = base.reduce((t,x)=>t+x,0);
    let rem = total-used;

    const frac = exact.map((x,i)=>({i,f:x-Math.floor(x)}))
      .sort((a,b)=>b.f-a.f);

    for(let k=0;k<frac.length && rem>0;k++){
      base[frac[k].i]++;
      rem--;
    }

    return base;
  }

  window.HACALC={
    asNum,lastNDaysISO,inWindow,
    scoreForCustomer,clampShares,apportion
  };
})();
