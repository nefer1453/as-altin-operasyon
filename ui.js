(function(){

  const esc=(s)=>String(s??"")
    .replace(/[&<>"']/g,(m)=>({
      "&":"&amp;","<":"&lt;",">":"&gt;",
      '"':"&quot;","'":"&#39;"
    }[m]));

  const fmt=(n)=>{
    const x=Number(n||0);
    return (Math.round(x*100)/100).toLocaleString("tr-TR");
  };

  const pct=(x)=>(x*100).toFixed(2).replace(".",",")+"%";

  function tabs(active){
    const items=[
      "Bugün","Müşteriler",
      "Satış","Alış",
      "Dağıtım","Rapor",
      "Ayar"
    ];
    return items.map(n=>
      `<button class="tab ${active===n?"active":""}" data-tab="${n}">${n}</button>`
    ).join("");
  }

  function viewToday(state){
    return `
      <div class="card">
        <div class="row">
          <span class="badge">Son ${state.settings.windowDays} gün</span>
          <span class="badge">Min %${fmt(state.settings.minSharePct)}</span>
          <span class="badge">Max %${fmt(state.settings.maxSharePct)}</span>
        </div>

        <div class="row" style="margin-top:12px">
          <span class="badge g">Gram: ${fmt(state.totals.gramSold)}</span>
          <span class="badge g">Sar: ${fmt(state.totals.sarSold)}</span>
          <span class="badge">Nakit: ${fmt(state.totals.cashTry)} ₺</span>
        </div>
      </div>

      <div class="card" style="margin-top:12px">
        <h3>Müşteri Payları</h3>
        ${state.cards.map(c=>`
          <div style="margin:10px 0">
            <div style="display:flex;justify-content:space-between">
              <strong>${esc(c.name)}</strong>
              <span class="gold">${pct(c.share)}</span>
            </div>
            <div class="muted">
              Gram ${fmt(c.gramSold)} • 
              Sar ${fmt(c.sarSold)} • 
              Nakit ${fmt(c.cashTry)}₺
            </div>
          </div>
        `).join("") || `<div class="muted">Veri yok</div>`}
      </div>
    `;
  }

  function viewCustomers(state){
    return `
      <div class="card">
        <h3>Müşteriler</h3>

        <label>Yeni müşteri</label>
        <input id="c_name" placeholder="Örn: Candaş">
        <button id="c_add">Ekle</button>

        <hr>

        ${state.customers.map(c=>`
          <div style="display:flex;justify-content:space-between;margin:8px 0">
            <strong>${esc(c.name)}</strong>
            <button class="btn2" data-del="${c.id}" style="width:auto">Sil</button>
          </div>
        `).join("") || `<div class="muted">Henüz müşteri yok</div>`}
      </div>
    `;
  }

  function viewSale(state){
    return `
      <div class="card">
        <h3>Satış</h3>

        <label>Müşteri</label>
        <select id="s_c">
          ${state.customers.map(c=>
            `<option value="${c.id}">${esc(c.name)}</option>`
          ).join("")}
        </select>

        <label>Tip</label>
        <select id="s_t">
          <option value="gram">Gram</option>
          <option value="sar">Sarrafiye</option>
        </select>

        <label>Miktar</label>
        <input id="s_q" inputmode="decimal">

        <button id="s_add">Kaydet</button>
      </div>
    `;
  }

  function viewBuy(state){
    return `
      <div class="card">
        <h3>Alış</h3>

        <label>Müşteri</label>
        <select id="b_c">
          ${state.customers.map(c=>
            `<option value="${c.id}">${esc(c.name)}</option>`
          ).join("")}
        </select>

        <label>Tip</label>
        <select id="b_t">
          <option value="22k">22K</option>
          <option value="14k">14K</option>
          <option value="cash">Nakit</option>
        </select>

        <label>Miktar / Tutar</label>
        <input id="b_a" inputmode="decimal">

        <button id="b_add">Kaydet</button>
      </div>
    `;
  }

  function viewDist(state){
    return `
      <div class="card">
        <h3>Dağıtım</h3>

        <label>1 GR adet</label>
        <input id="d_1">

        <label>5 GR adet</label>
        <input id="d_5">

        <label>10 GR adet</label>
        <input id="d_10">

        <label>20 GR adet</label>
        <input id="d_20">

        <label>50 GR adet</label>
        <input id="d_50">

        <label>100 GR adet</label>
        <input id="d_100">

        <button id="d_run">Dağıt</button>

        ${state.distTable?`
          <hr>
          ${state.distTable.rows.map(r=>`
            <div style="margin:10px 0">
              <strong>${esc(r.name)}</strong>
              <div class="muted">
                1:${r.g1} • 5:${r.g5} • 10:${r.g10}
                • KG:${fmt(r.totalKg)}
              </div>
            </div>
          `).join("")}
        `:""}
      </div>
    `;
  }

  function viewSettings(state){
    const s=state.settings;
    return `
      <div class="card">
        <h3>Ayarlar</h3>

        <label>Gram Fiyatı (TRY)</label>
        <input id="set_gp" value="${s.gramPriceTry}">

        <label>Min Pay (%)</label>
        <input id="set_min" value="${s.minSharePct}">

        <label>Max Pay (%)</label>
        <input id="set_max" value="${s.maxSharePct}">

        <button id="set_save">Kaydet</button>
      </div>
    `;
  }

  window.HAUI={
    tabs,
    viewToday,
    viewCustomers,
    viewSale,
    viewBuy,
    viewDist,
    viewSettings
  };

})();
