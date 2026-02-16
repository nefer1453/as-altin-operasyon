(function(){
  const KEY="has_altin_operasyon_hybrid_v2";
  const nowISO=()=>new Date().toISOString();

  const empty=()=>({
    meta:{createdAt:nowISO(),updatedAt:nowISO()},
    settings:{
      gramPriceTry: 0,
      wGram: 0.55,
      wSarrafiye: 0.30,
      wCash: 0.15,
      windowDays: 7,
      excludeSunday: true,
      minSharePct: 1,
      maxSharePct: 35
    },
    customers:[], // {id,name}
    sales:[],     // {id,ts,dateISO,customerId,type:'gram'|'sar',qty}
    buys:[]       // {id,ts,dateISO,customerId,type:'22k'|'14k'|'cash',amount}
  });

  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(!raw) return empty();
      const obj=JSON.parse(raw);
      if(!obj || !obj.customers || !obj.sales || !obj.buys || !obj.settings) return empty();
      return obj;
    }catch(e){
      return empty();
    }
  }

  function save(db){
    db.meta.updatedAt=nowISO();
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function uid(){
    return Math.random().toString(16).slice(2)+Date.now().toString(16);
  }

  window.HADB={KEY,load,save,uid};
})();
