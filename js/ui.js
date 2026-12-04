/* Goblins' Guild — interface */
(function () {
  const G = window.GG;
  const app = document.getElementById("app");
  const ui = {
    mode: "title",
    bagOpen: false,
    codex: false,
    help: false,
    sound: false,
    lastPhase: "",
  };

  try {
    ui.sound = localStorage.getItem("goblins-guild-sound") === "1";
  } catch (err) {
    ui.sound = false;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function blip(kind) {
    if (!ui.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!ui.ctx) ui.ctx = new Ctx();
    const ctx = ui.ctx;
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    const freq = { ok: 690, bad: 160, coin: 920, click: 440 }[kind] || 440;
    o.type = kind === "bad" ? "sawtooth" : "square";
    o.frequency.value = freq;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.start(t);
    o.stop(t + 0.1);
    if (kind === "coin") {
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.connect(g2);
      g2.connect(ctx.destination);
      o2.frequency.value = 1240;
      o2.type = "square";
      g2.gain.setValueAtTime(0.03, t + 0.07);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o2.start(t + 0.07);
      o2.stop(t + 0.16);
    }
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => el.classList.remove("show"), 1700);
  }

  function actResult(res) {
    if (!res) return;
    if (res.msg) ui.flash = res.msg;
    if (res.ok === false && res.msg) blip("bad");
  }

  function portrait(id) {
    const kind = { lizard: "lizard", orc: "orc", dullahan: "dullahan", shira: "elf" }[id] || "goblin";
    const skin = {
      guzu: "#8bc34a",
      gori: "#5d9c32",
      hana: "#9ccc65",
      kami: "#7cb342",
      poya: "#c5e1a5",
      pika: "#dce775",
      kirei: "#e6ee9c",
      bon: "#aed581",
      gonzo: "#689f38",
      tenbin: "#7da453",
      yoi: "#c0ca33",
      wairo: "#9e9d24",
    }[id] || "#7cb342";
    if (kind === "orc") {
      return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#2a2118"/><circle cx="36" cy="38" r="20" fill="#6b7c3a"/><path d="M18 34c6-16 30-16 36 0" fill="#6b7c3a"/><rect x="22" y="34" width="28" height="8" rx="2" fill="#1b1b1b"/><circle cx="28" cy="38" r="3" fill="#d7f27a"/><circle cx="44" cy="38" r="3" fill="#d7f27a"/><path d="M24 50h8l-2 8zM40 50h8l-6 8z" fill="#efe6c9"/></svg>`;
    }
    if (kind === "lizard") {
      return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#14241c"/><ellipse cx="36" cy="40" rx="18" ry="16" fill="#2f9e8a"/><path d="M18 40l-8 6 8 2zM54 40l8 6-8 2z" fill="#2f9e8a"/><path d="M27 38h6M39 38h6" stroke="#061410" stroke-width="3"/><path d="M36 44l4 8-8 2z" fill="#e15b4c"/></svg>`;
    }
    if (kind === "dullahan") {
      return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#1b1a22"/><rect x="22" y="16" width="28" height="22" rx="4" fill="#4a5568"/><rect x="30" y="38" width="12" height="18" fill="#3d4454"/><circle cx="52" cy="50" r="10" fill="#c4b49a"/><circle cx="49" cy="48" r="1.5" fill="#222"/><circle cx="55" cy="48" r="1.5" fill="#222"/><path d="M48 54h8" stroke="#222"/></svg>`;
    }
    if (kind === "elf") {
      return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#24182a"/><circle cx="36" cy="38" r="16" fill="#e7d2c4"/><path d="M20 36l-10-2 8 10zM52 36l10-2-8 10z" fill="#e7d2c4"/><path d="M22 28c8-10 20-10 28 0" fill="#6b3fa0"/><circle cx="30" cy="38" r="2" fill="#2a1030"/><circle cx="42" cy="38" r="2" fill="#2a1030"/></svg>`;
    }
    const hat = id === "poya" || id === "pika" ? `<path d="M20 28h32l-4-10H24z" fill="#5d4037"/>` : "";
    const nose = id === "hana" ? `<ellipse cx="36" cy="42" rx="7" ry="5" fill="#c6784a"/>` : `<ellipse cx="36" cy="42" rx="4" ry="3" fill="#c6784a"/>`;
    return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#2a2118"/><circle cx="22" cy="34" r="8" fill="${skin}"/><circle cx="50" cy="34" r="8" fill="${skin}"/>${hat}<circle cx="36" cy="38" r="18" fill="${skin}"/>${nose}<circle cx="29" cy="36" r="2.2" fill="#1a140c"/><circle cx="43" cy="36" r="2.2" fill="#1a140c"/><path d="M30 48h12" stroke="#1a140c" stroke-width="2"/></svg>`;
  }

  function renderAxes(axesObj, hot, mode) {
    return `<div class="axes">${G.AXES.map((a) => {
      const on = !!(axesObj && axesObj[a]);
      const h = hot && hot.indexOf(a) >= 0;
      const info = G.AXIS[a];
      if (mode === "watch") {
        const label = info.name + (h ? "を見る" : "は見ない");
        return `<span class="ax ${h ? "watch" : "off"}" role="img" aria-label="${esc(label)}"><i>${info.icon}</i><b>${esc(info.name)}</b></span>`;
      }
      const label = info.name + (on ? " 合格側" : " 不足") + (h ? "、検査する" : "");
      return `<span class="ax ${on ? "on" : "off"} ${h ? "hot" : ""}" role="img" aria-label="${esc(label)}"><i>${info.icon}</i><b>${esc(info.name)}</b></span>`;
    }).join("")}</div>`;
  }

  function hotAxes(s) {
    if (!s.contract) return null;
    return s.contract.inspector.axes;
  }

  function badge(item, axes) {
    if (!axes) return "";
    if (G.itemPasses(item, axes)) return `<em class="tag ok">通りそう</em>`;
    if (axes.length > 1 && G.missingAxes(item, axes).length === 1) return `<em class="tag near">あと1</em>`;
    return `<em class="tag bad">不足</em>`;
  }

  function kindTag(item) {
    if (item.real) return `<em class="tag real">本物</em>`;
    if (item.kind === "rare") return `<em class="tag rare">上物</em>`;
    if (item.forged) return `<em class="tag forge">加工</em>`;
    return "";
  }

  function itemRow(item, s, mode) {
    const axes = hotAxes(s);
    const selected = s.selItem === item.uid ? " selected" : "";
    let action = "";
    if (mode === "deliver" && s.contract) {
      const slotted = s.slots.indexOf(item.uid) >= 0;
      if (item.cat !== s.contract.cat) action = `<span class="muted">別の品目</span>`;
      else if (slotted) action = `<span class="muted">箱の中</span>`;
      else action = `<button type="button" data-act="slot" data-uid="${item.uid}">箱へ入れる</button>`;
    } else if (mode === "craft") {
      action = item.real
        ? `<span class="muted">加工できない</span>`
        : `<button type="button" data-act="sel-item" data-uid="${item.uid}">${s.selItem === item.uid ? "選択中" : "選ぶ"}</button>`;
    } else {
      action = `<button type="button" class="ghost" data-act="trash" data-uid="${item.uid}">捨てる</button>`;
    }
    return `<article class="item${selected}${item.real ? " is-real" : ""}">
      <header><span class="cat">${G.CATS[item.cat].icon} ${esc(item.name)}</span>${kindTag(item)}${badge(item, item.cat === (s.contract && s.contract.cat) ? axes : null)}</header>
      ${renderAxes(item.axes, item.cat === (s.contract && s.contract.cat) ? axes : null)}
      <p class="flavor">${esc(item.flavor)}</p>
      <footer><span class="muted">加工残り ${item.craftsLeft}</span>${action}</footer>
    </article>`;
  }

  function quest(s) {
    if (!s.contract) return `<section class="quest quiet"><b>今日の依頼はない。</b><span>袋は明日に残る。宿代は残らない。</span></section>`;
    const c = s.contract;
    const cat = G.CATS[c.cat];
    const ins = c.inspector;
    return `<section class="quest">
      <div class="quest-top">
        ${portrait(ins.id)}
        <div>
          <p class="kicker">${esc(cat.client)} ・ ${esc(c.title)}</p>
          <h2>${cat.icon} ${esc(cat.name)} ×${c.count}${c.minCount < c.count ? ` <small>（${c.minCount}個でも通る）</small>` : ""}</h2>
          <p>${esc(ins.title)} <b>${esc(ins.name)}</b> ・ 報酬 ${c.pay}G${c.cut ? "（値切られ中）" : ""}</p>
        </div>
      </div>
      <p class="line">「${esc(ins.line)}」</p>
      ${renderAxes(null, ins.axes, "watch")}
      <p class="meta">袋の中で通りそう：${s.bag.filter((it) => it.cat === c.cat && G.itemPasses(it, ins.axes)).length} / ${c.count}</p>
      ${ins.strict ? `<p class="warn">上から目を光らせろと言われ、検査が一つ増えている。</p>` : ""}
      ${ins.hint ? `<p class="hint">${esc(ins.hint)}</p>` : ""}
    </section>`;
  }

  function header(s) {
    const steps = [
      ["morning", "朝"],
      ["contract", "依頼"],
      ["gather", "収集"],
      ["prep", "納品"],
      ["shop", "精算"],
    ];
    const phase = s.phase === "ending" ? "shop" : s.phase;
    const lodge = G.previewLodge(s);
    const heal = s.injury ? G.CONFIG.heal[s.injury] : 0;
    const forecasts = G.forecast(s);
    return `<header class="top">
      <div class="brand"><span>泥靴亭支部</span><strong>${s.endless ? "延長 " : ""}${s.day}日目</strong></div>
      <div class="stats">
        <div><b>${s.gold}G</b><small>所持</small></div>
        <div><b>宿${lodge}</b><small>${s.stink ? "悪臭込み" : "今夜"}</small></div>
        <div><b>${s.ap}</b><small>行動力</small></div>
        <div><b>${s.bag.length}/${G.bagMax(s)}</b><small>バッグ</small></div>
      </div>
      <p class="rumor">${esc(G.rumorText(s))}</p>
      ${heal ? `<p class="warn tight">けがの治療見込み ${heal}G</p>` : ""}
      ${forecasts.map((f) => `<p class="banner">${esc(f)}</p>`).join("")}
      ${s.tip ? `<p class="hint">${esc(s.tip)}</p>` : ""}
      <nav class="steps">${steps.map(([id, name]) => `<span class="${phase === id ? "now" : ""}">${name}</span>`).join("")}</nav>
      <div class="icon-row">
        <button type="button" data-act="help-open">ルール</button>
        <button type="button" data-act="codex-open">手帳</button>
        <button type="button" data-act="sound" aria-pressed="${ui.sound}">${ui.sound ? "音オン" : "音オフ"}</button>
        <button type="button" class="only-narrow" data-act="bag-toggle">バッグ</button>
      </div>
    </header>`;
  }

  function renderMorning(s) {
    const m = G.morningView(s);
    return `<section class="paper story">
      <p class="kicker">朝の申し送り</p>
      <h1>${esc(m.title)}</h1>
      ${m.body.map((p) => `<p>${esc(p)}</p>`).join("")}
      <button type="button" class="primary" data-act="dismiss-morning">掲示板を見る</button>
    </section>`;
  }

  function renderContract(s) {
    const emergency = s.offers.length === 1 && s.offers[0].emergency;
    const cards = s.offers.map((o, i) => {
      const cat = G.CATS[o.cat];
      const ins = o.inspector;
      return `<article class="card offer ${ins.tier}">
        ${portrait(ins.id)}
        <div class="offer-body">
          <p class="kicker">${esc(cat.client)}${o.emergency ? " ・ 拒否不可" : ""}</p>
          <h2>${esc(o.title)}</h2>
          <p class="need">${cat.icon} ${esc(cat.name)} を <b>${o.count}</b> 個${o.minCount < o.count ? `（${o.minCount}個でも可）` : ""}</p>
          <p>担当 <b>${esc(ins.name)}</b>（${esc(ins.title)}）</p>
          <p class="line">「${esc(ins.line)}」</p>
          ${renderAxes(null, ins.axes, "watch")}
          ${ins.hint ? `<p class="hint">${esc(ins.hint)}</p>` : ""}
          ${ins.strict ? `<p class="warn">警戒が強く、見る印が一つ多い。</p>` : ""}
          ${o.cut ? `<p class="warn">この課は苦情で報酬を値切っている。</p>` : ""}
          <p class="pay">報酬 <b>${o.pay}G</b></p>
          <button type="button" class="primary" data-act="accept" data-i="${i}">この依頼にする</button>
        </div>
      </article>`;
    }).join("");
    return `<section class="stack">
      <h1>今日の掲示板</h1>
      <p class="lead">${emergency ? "緊急監査だ。他の依頼は剥がされている。" : "一枚だけ剥がして、今日の仕事にする。さぼっても宿代は来る。"}</p>
      ${G.forecast(s).map((f) => `<p class="banner">${esc(f)}</p>`).join("")}
      ${cards}
      ${emergency ? "" : `<button type="button" class="ghost wide" data-act="skip">今日は依頼を受けない</button>`}
    </section>`;
  }

  function riskWord(p) {
    if (p >= 0.4) return "高";
    if (p >= 0.15) return "中";
    if (p > 0) return "低";
    return "ほぼなし";
  }

  function renderGather(s) {
    const areas = G.AREAS.map((area) => {
      const locked = s.day < area.minDay;
      const blocked = s.block && s.block.areaId === area.id && s.day < s.block.until;
      const depth = G.depthOf(s, area.id);
      const depthName = ["まだ浅い", "深追い・注意", "深追い・危険"][depth];
      const inj = (area.injury && area.injury[depth]) || 0;
      if (locked) {
        return `<article class="card area locked"><h3>${esc(area.name)}</h3><p>${area.minDay}日目に開く。${esc(area.blurb)}</p></article>`;
      }
      const tier = area.tier === "danger" ? "危険" : area.tier === "town" ? "店" : "安全";
      return `<article class="card area ${area.tier}${blocked ? " locked" : ""}">
        <header class="area-h"><h3>${esc(area.name)}</h3><span class="tag ${area.tier}">${tier}</span></header>
        <p>${esc(area.blurb)}</p>
        <p class="meta">行動力 ${area.ap} ・ ${depthName} ・ 怪我の気配 ${area.id === "market" ? "なし" : riskWord(inj)}</p>
        <button type="button" data-act="gather" data-area="${area.id}" ${blocked || s.ap < area.ap ? "disabled" : ""}>${blocked ? `${s.block.until}日目まで閉鎖` : area.id === "market" ? "裏口をのぞく" : `漁る（AP${area.ap}）`}</button>
      </article>`;
    }).join("");
    const logs = s.log.slice(0, 6).map((l) => `<li>${esc(l)}</li>`).join("");
    return `<section class="stack">
      ${quest(s)}
      <div class="row-actions">
        ${s.stink ? `<button type="button" data-act="wash">井戸で洗う 15G</button>` : ""}
        ${!s.ate ? `<button type="button" data-act="eat">屋台で食う 15G（AP+1）</button>` : ""}
      </div>
      ${s.rentalLeft > 0 ? `<p class="hint">借り物の作業台は今日あと${s.rentalLeft}回。3日目の夜に返却される。</p>` : ""}
      ${!s.workbench && s.day > G.CONFIG.rentalUntil ? `<p class="warn">作業台がない。夜の店で買わないと加工できない。</p>` : ""}
      <p class="hint">加工にも行動力を1使う。検査が複数なら、漁り切る前に納品へ戻れる。</p>
      <h2>漁る場所</h2>
      <div class="areas">${areas}</div>
      <details class="log"><summary>今日のメモ</summary><ul>${logs || "<li>まだ何もしていない。</li>"}</ul></details>
      <div class="actions">
        ${s.contract ? `<button type="button" class="primary" data-act="prep">偽装と納品へ</button>` : `<button type="button" class="primary" data-act="finish-day">宿に戻って精算</button>`}
      </div>
    </section>`;
  }

  function renderCraft(s) {
    const ownedTools = Object.values(G.TOOLS).filter((t) => s.tools[t.id]);
    const tools = ownedTools.map((t) => {
      const own = s.tools[t.id] || 0;
      return `<button type="button" class="tool ${s.selTool === t.id ? "selected" : ""}" data-act="sel-tool" data-tool="${t.id}">
        <b>${esc(t.name)}</b><small>所持 ${own} ・ ${esc(t.blurb)}</small>
      </button>`;
    }).join("");
    const shopNames = Object.values(G.TOOLS).filter((t) => !s.tools[t.id] && s.day >= t.minDay).map((t) => t.name).join("、");
    const item = G.findItem(s, s.selItem);
    const tool = G.TOOLS[s.selTool];
    let preview = "";
    if (item && tool && !item.real) {
      const next = G.previewAxes(item, tool, s.selAxis);
      const axes = hotAxes(s);
      let advice = "依頼がないので、印の変化だけ確認できる。";
      if (next && axes && item.cat === s.contract.cat) {
        const before = G.itemPasses(item, axes);
        const after = G.itemPasses({ axes: next }, axes);
        if (!before && after) advice = "この加工で、今日の検査を通る。";
        else if (before && !after) advice = "今は通りそうなのに、この加工で崩れる。";
        else if (after) advice = "合格のまま変わらない印が残る。";
        else advice = "まだ足りない：" + G.missingAxes({ axes: next }, axes).map((a) => G.AXIS[a].name).join("・");
      }
      preview = `<div class="preview">
        <p>加工後</p>
        ${next ? renderAxes(next, item.cat === (s.contract && s.contract.cat) ? hotAxes(s) : null) : "<p>無臭コーティングは、通したい印を選ぶ。</p>"}
        <p class="hint">${esc(advice)}</p>
      </div>`;
    }
    const axisPick = tool && tool.set === "CHOOSE" ? `<div class="axis-pick">${G.AXES.map((a) => `<button type="button" class="${s.selAxis === a ? "selected" : ""}" data-act="sel-axis" data-axis="${a}">${G.AXIS[a].icon}${G.AXIS[a].name}</button>`).join("")}</div>` : "";
    const rows = s.bag.map((it) => itemRow(it, s, "craft")).join("") || `<p class="muted">袋が空だ。</p>`;
    return `<div class="stack">
      <p class="lead">${G.canCraft(s) ? (s.workbench ? "作業台は自分のものだ。1回につき行動力1、道具1。" : `借り物の作業台。今日あと${s.rentalLeft}回。`) : "作業台がない。夜まで加工はできない。"} 一つの品は2回まで。基本の道具は、一つ直すと一つ壊れる。</p>
      <div class="tools">${tools || "<p class=\"muted\">使える道具がない。</p>"}</div>
      ${shopNames ? `<p class="muted">夜の店：${esc(shopNames)}</p>` : ""}
      ${axisPick}
      ${preview}
      <button type="button" class="primary" data-act="craft">加工する（AP1）</button>
      <div class="items">${rows}</div>
    </div>`;
  }

  function renderDeliver(s) {
    const c = s.contract;
    const slots = Array.from({ length: c.count }, (_, i) => {
      const uid = s.slots[i];
      const item = uid && G.findItem(s, uid);
      if (!item) return `<button type="button" class="slot empty" disabled>空き ${i + 1}</button>`;
      return `<button type="button" class="slot" data-act="unslot" data-i="${i}">${esc(item.name)}<small>タップで戻す</small>${badge(item, c.inspector.axes)}</button>`;
    }).join("");
    const rows = s.bag.map((it) => itemRow(it, s, "deliver")).join("") || `<p class="muted">袋が空だ。</p>`;
    const canBribe = c.inspector.greedy && c.inspector.axes.length >= 2 && !s.bribed;
    return `<div class="stack">
      <p class="lead">黄色い枠が検査だ。そこが全部緑なら通る。通った偽物も、あとで街の噂を悪くする。本物だけなら噂は綺麗になる。</p>
      <div class="slots">${slots}</div>
      <p class="meta">${s.slots.length} / ${c.count} 個${c.minCount < c.count ? `（${c.minCount}個から提出できる）` : ""}</p>
      <div class="actions">
        <button type="button" class="primary" data-act="submit">提出する</button>
        ${c.emergency ? "" : `<button type="button" class="danger" data-act="abandon">放棄（-${G.CONFIG.abandonFine}G）</button>`}
        ${canBribe ? `<button type="button" data-act="bribe">袖の下 ${G.CONFIG.sleeve}G</button>` : ""}
      </div>
      <div class="items">${rows}</div>
    </div>`;
  }

  function renderPrep(s) {
    const tab = s.prepTab;
    return `<section class="stack">
      ${quest(s)}
      <div class="tabs">
        <button type="button" class="${tab === "craft" ? "selected" : ""}" data-act="tab" data-tab="craft">偽装</button>
        <button type="button" class="${tab === "deliver" ? "selected" : ""}" data-act="tab" data-tab="deliver">納品</button>
      </div>
      ${tab === "craft" ? renderCraft(s) : renderDeliver(s)}
      <button type="button" class="ghost wide" data-act="back">まだ漁る</button>
    </section>`;
  }

  function renderShop(s) {
    const lines = (s.receipt || []).map((l) => `<li>${esc(l)}</li>`).join("");
    const stock = G.shopStock(s).map((item) => `<button type="button" class="shop" data-act="buy" data-id="${esc(item.id)}" ${item.id === "tonic" && s.nextAp ? "disabled" : ""}>
      <b>${esc(item.name)}</b>
      <small>${item.price ? item.price + "G ・ " : ""}${esc(item.desc)}</small>
    </button>`).join("");
    return `<section class="stack">
      <h1>精算と夜の店</h1>
      <p class="line">親方ゴブゾウ「${esc(G.masterLine(s))}」</p>
      <ul class="receipt">${lines}</ul>
      <p class="pay">手元に <b>${s.gold}G</b></p>
      <div class="shops">${stock}</div>
      <button type="button" class="primary wide" data-act="sleep">寝る。明日にする</button>
    </section>`;
  }

  function renderEnding(s) {
    const end = G.endingBlurb(s);
    const win = s.ending && (s.ending.id === "survive" || s.ending.id === "retire");
    return `<section class="paper story">
      <p class="kicker">${s.day}日目まで</p>
      <h1>${esc(end.title)}</h1>
      ${end.body.map((p) => `<p>${esc(p)}</p>`).join("")}
      ${(s.receipt || []).length ? `<ul class="receipt">${s.receipt.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
      <div class="actions">
        <button type="button" class="primary" data-act="new-game">もう一度はじめから</button>
        ${win ? `<button type="button" data-act="endless">まだ働く</button>` : ""}
      </div>
    </section>`;
  }

  function stage(s) {
    if (s.phase === "morning") return renderMorning(s);
    if (s.phase === "contract") return renderContract(s);
    if (s.phase === "gather") return renderGather(s);
    if (s.phase === "prep") return renderPrep(s);
    if (s.phase === "shop") return renderShop(s);
    if (s.phase === "ending") return renderEnding(s);
    return "";
  }

  function bagSheet(s) {
    const rows = s.bag.map((it) => itemRow(it, s, s.phase === "prep" ? s.prepTab : "bag")).join("") || `<p class="muted">空だ。ゴミでも本物でも、ここが明日への荷物になる。</p>`;
    const tools = Object.values(G.TOOLS).filter((t) => s.tools[t.id]).map((t) => `<li>${esc(t.name)} ×${s.tools[t.id]}</li>`).join("");
    return `<aside class="bag-sheet ${ui.bagOpen ? "open" : ""}">
      <header><h2>バッグ</h2><button type="button" class="only-narrow" data-act="bag-toggle">閉じる</button></header>
      <div class="sheet-body">
        <div class="items">${rows}</div>
        <h3>偽装道具</h3>
        <ul class="tool-list">${tools || "<li>まだない。</li>"}</ul>
        <p class="muted">${s.workbench ? "作業台は所持している。" : "作業台は未購入。"}</p>
      </div>
    </aside>`;
  }

  function modal(s) {
    const p = s.pending;
    if (!p) return "";
    if (p.type === "danger") {
      const area = G.areaById(p.areaId);
      return `<div class="modal"><div class="sheet paper">
        <h2>${esc(area.name)}に入る</h2>
        <p>危険地帯だ。怪我をすると夜に治療費（軽症45G、重症80G）が引かれる。深追いするほど本物と上物が増え、天井も不機嫌になる。</p>
        <div class="actions"><button type="button" class="primary" data-act="danger-yes" data-area="${area.id}">それでも行く</button><button type="button" data-act="close-pending">やめる</button></div>
      </div></div>`;
    }
    if (p.type === "event") {
      const ev = G.EVENTS.find((e) => e.id === p.eventId);
      return `<div class="modal"><div class="sheet paper">
        <p class="kicker">突発</p>
        <h2>${esc(ev.title)}</h2>
        <p>${esc(ev.text)}</p>
        <div class="choices">${ev.choices.map((c, i) => `<button type="button" data-act="event" data-i="${i}"><b>${esc(c.label)}</b><small>${esc(c.detail)}</small></button>`).join("")}</div>
      </div></div>`;
    }
    if (p.type === "overflow") {
      const item = p.item;
      const choices = s.bag.map((it) => `<button type="button" data-act="overflow" data-uid="${it.uid}">${esc(it.name)}を捨てて入れる</button>`).join("");
      return `<div class="modal"><div class="sheet paper">
        <h2>袋がいっぱい</h2>
        <p>${esc(item.name)}を拾ったが、入らない。</p>
        ${renderAxes(item.axes, null)}
        <div class="choices">${choices}<button type="button" class="ghost" data-act="overflow" data-uid="new">新しいのをその場に置く</button></div>
      </div></div>`;
    }
    if (p.type === "market") {
      const cats = G.unlockedCats(s.day).map((id) => `<button type="button" data-act="market-junk" data-cat="${id}">${G.CATS[id].icon} ${esc(G.CATS[id].name)}のゴミ 32G</button>`).join("");
      return `<div class="modal"><div class="sheet paper">
        <h2>夜の闇市・裏口</h2>
        <p>買うと行動力を1使う。怪我はしない。狙えるのは普通のゴミか、道具だ。</p>
        <div class="choices">${cats}<button type="button" data-act="market-tool">道具を一つ 48G</button><button type="button" class="ghost" data-act="close-pending">何も買わず戻る</button></div>
      </div></div>`;
    }
    if (p.type === "result") {
      const bits = (p.results || []).map((r) => `<li class="${r.pass ? "ok" : "bad"}">${esc(r.name)} ・ ${r.pass ? "合格" : "不合格"}${r.real ? " ・ 本物" : " ・ 偽物"}${r.drunkSave ? " ・ 酔い目" : ""}${r.failed && r.failed.length && !r.pass ? "（" + r.failed.map((a) => G.AXIS[a].name).join("・") + "）" : ""}</li>`).join("");
      return `<div class="modal"><div class="sheet paper">
        <p class="kicker">${p.ok ? "ハンコ" : p.expelled ? "監査失敗" : "差し戻し"}</p>
        <h2>${esc(p.title)}</h2>
        <p class="line">「${esc(p.quote)}」</p>
        ${p.axes && p.axes.length ? renderAxes(null, p.axes, "watch") : ""}
        <ul class="receipt">${bits}</ul>
        ${(p.lines || []).map((l) => `<p>${esc(l)}</p>`).join("")}
        <button type="button" class="primary" data-act="ack-result">${p.expelled ? "結末を見る" : "精算へ"}</button>
      </div></div>`;
    }
    if (p.type === "trash") {
      const item = G.findItem(s, p.uid);
      return `<div class="modal"><div class="sheet paper">
        <h2>捨てる？</h2>
        <p>${item ? esc(item.name) : "それ"}を袋から出す。戻ってこない。</p>
        <div class="actions"><button type="button" class="danger" data-act="trash-yes">捨てる</button><button type="button" data-act="close-pending">やめる</button></div>
      </div></div>`;
    }
    if (p.type === "buyreal") {
      const cats = G.unlockedCats(s.day).map((id) => `<button type="button" data-act="buy-real" data-cat="${id}">${G.CATS[id].icon} ${esc(G.CATS[id].name)} ${G.CONFIG.realPrice}G</button>`).join("");
      return `<div class="modal"><div class="sheet paper">
        <h2>密輸の本物</h2>
        <p>正規品は五つの印がすべて緑。納品に混ぜれば、その個数だけ噂は悪化しない。</p>
        <div class="choices">${cats}<button type="button" class="ghost" data-act="close-pending">やめる</button></div>
      </div></div>`;
    }
    return "";
  }

  function helpOverlay() {
    if (!ui.help) return "";
    return `<div class="modal"><div class="sheet paper scroll-sheet">
      <h2>泥靴亭のルール</h2>
      <ol class="rules">
        <li>1日は、朝の話、依頼、収集、偽装と納品、精算の順に進む。</li>
        <li>担当の黄色い枠が全部緑なら、その品は合格。一つでも欠ければ不合格。</li>
        <li>必要数の全部が合格なら報酬。一つでも落ちると没収と罰金。中身は戻らない。</li>
        <li>本物は五つの印が全部緑。採るには危険地帯で怪我をしやすい。納品すると噂が良くなる。</li>
        <li>偽物で通しても金は入る。通った嘘は前線に届き、街の噂が悪くなる。数字は出さない。</li>
        <li>噂が悪化すると、下っ端の検査が増え、場所が塞がり、報酬を値切られ、最後は緊急監査になる。</li>
        <li>賄賂、本物だけの納品、何もしない日は、噂を少し鎮める。日が変わると、ほんの少しだけ風化する。</li>
        <li>加工は品ごとに2回まで。基本道具は一つの印を直し、別の印を壊す。高級コーティングだけ副作用がない。</li>
        <li>同じ場所を連続で漁ると深追いになる。上物と怪我が増える。</li>
        <li>算数が弱い担当は1個少なくても通す。酔った担当はたまに見落とす。デュラハンはたまに全項目を見る。</li>
        <li>袋の中身は翌日に残る。エリートの前に、合うゴミか本物を貯めろ。</li>
        <li>夜の精算で所持金がマイナスなら野宿で終わり。15日の朝を越えれば一区切り。</li>
      </ol>
      <button type="button" class="primary" data-act="help-close">閉じる</button>
    </div></div>`;
  }

  function codexOverlay(s) {
    if (!ui.codex) return "";
    const cats = Object.keys(G.CATS).map((cid) => {
      const all = G.GG_ITEMS ? null : null;
      const list = Object.values(G.ITEMS).filter((it) => it.cat === cid && s.known[it.id]);
      const total = Object.values(G.ITEMS).filter((it) => it.cat === cid).length;
      const body = list.map((it) => `<article class="item"><header><span>${esc(it.name)}</span>${it.kind === "real" ? `<em class="tag real">本物</em>` : ""}</header>${renderAxes(it.axes, null)}<p class="flavor">${esc(it.flavor)}</p></article>`).join("") || `<p class="muted">まだ拾っていない。</p>`;
      return `<section><h3>${G.CATS[cid].icon} ${esc(G.CATS[cid].name)} <small>${list.length}/${total}</small></h3>${body}</section>`;
    }).join("");
    const people = G.INSPECTORS.filter((i) => s.met[i.id]).map((i) => `<article class="card mini">${portrait(i.id)}<div><b>${esc(i.name)}</b><p>${esc(i.title)}</p><p>${i.id === "bon" ? "見る印はその日に決まる。" : i.axes.map((a) => G.AXIS[a].name).join("・")}</p><p class="flavor">「${esc(i.line)}」</p></div></article>`).join("") || `<p class="muted">まだ誰とも会っていない。</p>`;
    return `<div class="modal"><div class="sheet paper scroll-sheet">
      <h2>ギルド手帳</h2>
      <p>拾った品の印は、捨ててもここから消えない。</p>
      ${cats}
      <h3>会った担当</h3>
      ${people}
      <button type="button" class="primary" data-act="codex-close">閉じる</button>
    </div></div>`;
  }

  function titleScreen() {
    const has = !!G.state.current;
    return `<section class="title-screen">
      <p class="kicker">魔王軍・雑用ギルド</p>
      <h1>ゴブリンズ・ギルド</h1>
      <p class="poster">検品は、見るゴブリン次第。</p>
      <p>本物だけ納品すると治療費で詰む。ゴミを、担当の目に合わせて通せ。15日、宿代を払い続けろ。</p>
      <div class="actions">
        <button type="button" class="primary" data-act="new-game">新規に着任する</button>
        ${has ? `<button type="button" data-act="continue">続きから</button>` : ""}
        <button type="button" class="ghost" data-act="help-open">ルールを読む</button>
      </div>
    </section>`;
  }

  function debugBar(s) {
    if (location.hash !== "#debug") return "";
    return `<div class="debug"><button type="button" data-act="debug-gold">+200G</button><button type="button" data-act="debug-sus">警戒+25</button><span>警戒${s.suspicion}</span></div>`;
  }

  function render() {
    const y = ui.lastPhase && G.state.current && ui.lastPhase === G.state.current.phase ? window.scrollY : 0;
    if (G.state.current) ui.lastPhase = ui.mode === "title" ? "" : G.state.current.phase;
    if (ui.mode === "title" || !G.state.current) {
      app.innerHTML = `<div class="shell title-shell">${titleScreen()}</div>${helpOverlay()}<div id="toast"></div><div id="err"></div>`;
      return;
    }
    const s = G.state.current;
    app.innerHTML = `<div class="shell">
      ${header(s)}
      <main class="stage">${stage(s)}</main>
      ${bagSheet(s)}
      ${debugBar(s)}
    </div>
    <div class="bag-bar only-narrow"><button type="button" data-act="bag-toggle">バッグ ${s.bag.length}/${G.bagMax(s)}</button></div>
    <div class="scrim only-narrow ${ui.bagOpen ? "on" : ""}" data-act="bag-toggle"></div>
    ${modal(s)}${helpOverlay()}${codexOverlay(s)}
    <div id="toast"></div><div id="err"></div>`;
    if (y) requestAnimationFrame(() => window.scrollTo(0, y));
  }

  function allowedDuringPending(act, pending) {
    if (["sound", "help-open", "help-close", "codex-open", "codex-close", "bag-toggle"].indexOf(act) >= 0) return true;
    const map = {
      danger: ["danger-yes", "close-pending"],
      event: ["event"],
      overflow: ["overflow"],
      market: ["market-junk", "market-tool", "close-pending"],
      result: ["ack-result"],
      trash: ["trash-yes", "close-pending"],
      buyreal: ["buy-real", "close-pending"],
    };
    return (map[pending.type] || []).indexOf(act) >= 0;
  }

  function onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    const s = G.state.current;
    if (s && s.pending && ui.mode === "play" && !allowedDuringPending(act, s.pending)) return;
    if (act === "help-open") {
      ui.help = true;
      render();
      return;
    }
    if (act === "help-close") {
      ui.help = false;
      render();
      return;
    }
    if (act === "codex-open") {
      ui.codex = true;
      render();
      return;
    }
    if (act === "codex-close") {
      ui.codex = false;
      render();
      return;
    }
    if (act === "sound") {
      ui.sound = !ui.sound;
      try { localStorage.setItem("goblins-guild-sound", ui.sound ? "1" : "0"); } catch (err) { /* ignore */ }
      blip("click");
      render();
      return;
    }
    if (act === "bag-toggle") {
      ui.bagOpen = !ui.bagOpen;
      render();
      return;
    }
    if (act === "new-game") {
      ui.mode = "play";
      ui.codex = false;
      ui.help = false;
      ui.bagOpen = false;
      G.newGame();
      blip("ok");
      render();
      return;
    }
    if (act === "continue") {
      if (!G.state.current) G.load();
      ui.mode = "play";
      blip("click");
      render();
      return;
    }
    if (!s) return;
    if (act === "dismiss-morning") G.dismissMorning();
    else if (act === "accept") {
      G.acceptContract(Number(el.dataset.i));
      blip("click");
    } else if (act === "skip") G.skipDay();
    else if (act === "gather") actResult(G.gather(el.dataset.area, false));
    else if (act === "danger-yes") {
      const id = el.dataset.area;
      s.pending = null;
      actResult(G.gather(id, true));
      blip("click");
    } else if (act === "close-pending") G.closePending();
    else if (act === "event") {
      const res = G.resolveEvent(Number(el.dataset.i));
      actResult(res);
      if (res && res.ok) blip("click");
    } else if (act === "overflow") G.resolveOverflow(el.dataset.uid);
    else if (act === "market-junk") actResult(G.marketBuy("junk", el.dataset.cat));
    else if (act === "market-tool") actResult(G.marketBuy("tool"));
    else if (act === "wash") actResult(G.wash());
    else if (act === "eat") actResult(G.eat());
    else if (act === "prep") actResult(G.openPrep());
    else if (act === "finish-day") {
      if (!s.contract) G.beginSettle();
    } else if (act === "back") G.backToGather();
    else if (act === "tab") G.setTab(el.dataset.tab);
    else if (act === "sel-item") {
      s.selItem = el.dataset.uid;
      G.save();
    } else if (act === "sel-tool") {
      s.selTool = el.dataset.tool;
      s.selAxis = null;
      G.save();
    } else if (act === "sel-axis") {
      s.selAxis = el.dataset.axis;
      G.save();
    } else if (act === "craft") {
      const res = G.craft();
      actResult(res);
      if (res && res.ok) blip("ok");
    } else if (act === "slot") {
      const res = G.slot(el.dataset.uid);
      actResult(res);
      if (res && res.ok) blip("click");
    } else if (act === "unslot") G.unslot(Number(el.dataset.i));
    else if (act === "submit") {
      const res = G.submit();
      actResult(res);
      if (res && res.ok) blip(s.pending && s.pending.ok ? "ok" : "bad");
    } else if (act === "abandon") actResult(G.abandon());
    else if (act === "bribe") {
      const res = G.bribeSleeve();
      actResult(res);
      if (res && res.ok) blip("coin");
    } else if (act === "ack-result") {
      G.beginSettle();
      blip("coin");
    } else if (act === "buy") {
      const res = G.buy(el.dataset.id);
      actResult(res);
      if (res && res.ok) blip("coin");
    } else if (act === "buy-real") actResult(G.buyReal(el.dataset.cat));
    else if (act === "sleep") {
      G.sleep();
      blip("click");
      window.scrollTo(0, 0);
    } else if (act === "endless") G.continueEndless();
    else if (act === "trash") G.trashAsk(el.dataset.uid);
    else if (act === "trash-yes") G.trashConfirm();
    else if (act === "debug-gold") {
      s.gold += 200;
      G.save();
    } else if (act === "debug-sus") {
      s.suspicion = Math.min(100, s.suspicion + 25);
      G.save();
    }
    render();
    if (ui.flash) {
      const msg = ui.flash;
      ui.flash = null;
      toast(msg);
    }
  }

  document.getElementById("app").addEventListener("click", onClick);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    ui.bagOpen = false;
    ui.help = false;
    ui.codex = false;
    render();
  });
  window.addEventListener("error", (e) => {
    const d = document.getElementById("err");
    if (d) d.textContent = e.message || "エラー";
  });

  G.load();
  render();
})();
