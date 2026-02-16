(function(){

  const $ = (id)=>document.getElementById(id);

  let DB = HADB.load();
  let activeTab = "Bugün";

  function save(){
    HADB.save(DB);
  }

  function render(){

    $("tabs").innerHTML = HAUI.tabs(activeTab);

    const state = buildState();

    if(activeTab==="Bugün"){
      $("view").innerHTML = HAUI.viewToday(state);
    }
    if(activeTab==="Müşteriler"){
      $("view").innerHTML = HAUI.viewCustomers(state);
    }
    if(activeTab==="Satış"){
      $("view").innerHTML = HAUI.viewSale(state);
    }
    if(activeTab==="Alış"){
      $("view").innerHTML = HAUI.viewBuy(state);
    }
    if(activeTab==="Dağıtım"){
      $("view").innerHTML = HAUI.viewDist(state);
    }
    if(activeTab==="Ayar"){
      $("view").innerHTML = HAUI.viewSettings(state);
    }

    bindEvents();
  }

  function buildState(){

    const {start,end} = HACALC.lastNDaysISO(DB.settings.windowDays);

    const perfByCustomer = DB.customers.map(c=>({
      id:c.id,
      name:c.name,
      gramSold:0,
      sarSold:0,
      cashTry:0,
      k22:0,
      k14:0
    }));

    const map = {};
    perfByCustomer.forEach(p=>map[p.id]=p);

    DB.sales.forEach(s=>{
      if(!map[s.customerId]) return;
      if(!HACALC.inWindow(s.dateISO,start,end,DB.settings.excludeSunday)) return;

      if(s.type==="gram") map[s.customerId].gramSold+=Number(s.qty);
      if(s.type==="sar") map[s.customerId].sarSold+=Number(s.qty);
    });

    DB.buys.forEach(b=>{
      if(!map[b.customerId]) return;
      if(!HACALC.inWindow(b.dateISO,start,end,DB.settings.excludeSunday)) return;

      if(b.type==="cash") map[b.customerId].cashTry+=Number(b.amount);
      if(b.type==="22k") map[b.customerId].k22+=Number(b.amount);
      if(b.type==="14k") map[b.customerId].k14+=Number(b.amount);
    });

    perfByCustomer.forEach(p=>{
      p.score = HACALC.scoreForCustomer(p,DB.settings);
    });

    const scores = perfByCustomer.map(p=>p.score);
    const shares = HACALC.clampShares(
      scores,
      DB.settings.minSharePct,
      DB.settings.maxSharePct
    );

    perfByCustomer.forEach((p,i)=>p.share=shares[i]||0);

    const totals = {
      gramSold: perfByCustomer.reduce((t,x)=>t+x.gramSold,0),
      sarSold: perfByCustomer.reduce((t,x)=>t+x.sarSold,0),
      cashTry: perfByCustomer.reduce((t,x)=>t+x.cashTry,0)
    };

    return {
      customers: DB.customers,
      sales: DB.sales,
      buys: DB.buys,
      settings: DB.settings,
      totals,
      cards: perfByCustomer.sort((a,b)=>b.share-a.share),
      distTotals: {},
      distTable: null
    };
  }

  function bindEvents(){

    document.querySelectorAll(".tab").forEach(btn=>{
      btn.onclick=()=>{
        activeTab = btn.dataset.tab;
        render();
      };
    });

    if($("c_add")){
      $("c_add").onclick=()=>{
        const name=$("c_name").value.trim();
        if(!name) return;
        DB.customers.push({id:HADB.uid(),name});
        save();
        render();
      };
    }

    document.querySelectorAll("[data-del]").forEach(btn=>{
      btn.onclick=()=>{
        DB.customers = DB.customers.filter(c=>c.id!==btn.dataset.del);
        save();
        render();
      };
    });

    if($("s_add")){
      $("s_add").onclick=()=>{
        DB.sales.push({
          id:HADB.uid(),
          ts:Date.now(),
          dateISO:new Date().toISOString().slice(0,10),
          customerId:$("s_c").value,
          type:$("s_t").value,
          qty:Number($("s_q").value||0)
        });
        save();
        render();
      };
    }

    if($("b_add")){
      $("b_add").onclick=()=>{
        DB.buys.push({
          id:HADB.uid(),
          ts:Date.now(),
          dateISO:new Date().toISOString().slice(0,10),
          customerId:$("b_c").value,
          type:$("b_t").value,
          amount:Number($("b_a").value||0)
        });
        save();
        render();
      };
    }

    if($("set_save")){
      $("set_save").onclick=()=>{
        DB.settings.gramPriceTry=Number($("set_gp").value||0);
        DB.settings.minSharePct=Number($("set_min").value||0);
        DB.settings.maxSharePct=Number($("set_max").value||0);
        save();
        render();
      };
    }
  }

  window.onload=()=>{
    $("dbPill").textContent="DB: OK";
    $("dbPill").classList.add("ok");
    render();
  };

})();
