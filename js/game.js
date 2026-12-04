/* Goblins' Guild — rules */
(function (root) {
  const D = root.GGData;
  const { AXES, AXIS, CATS, ITEMS, TOOLS, INSPECTORS, AREAS, EVENTS, RUMORS, MORNING, CONFIG } = D;

  const state = {
    current: null,
  };

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }
  function choice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function sample(arr, n) {
    const a = [...arr];
    const out = [];
    while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
    return out;
  }
  function unlockedCats(day) {
    return Object.keys(CATS).filter((id) => day >= CATS[id].minDay);
  }
  function inspectorById(id) {
    return INSPECTORS.find((i) => i.id === id);
  }
  function areaById(id) {
    return AREAS.find((a) => a.id === id);
  }
  function itemsOf(cat, kind) {
    return D.ITEM_LIST.filter((it) => it.cat === cat && it.kind === kind);
  }
  function realId(cat) {
    return itemsOf(cat, "real")[0].id;
  }

  function blankState() {
    return {
      v: CONFIG.version,
      day: 1,
      gold: CONFIG.startGold,
      ap: CONFIG.startAp,
      nextAp: 0,
      bagLevel: 0,
      bag: [],
      tools: { paint: 1, lead: 1, perfume: 0, hardener: 0, ink: 0, dryer: 0, slime: 0, filings: 0, coat: 0 },
      workbench: false,
      suspicion: 8,
      heat: {},
      injury: 0,
      stink: false,
      visits: {},
      block: null,
      contract: null,
      offers: [],
      slots: [],
      phase: "morning",
      prepTab: "deliver",
      log: [],
      known: {},
      met: {},
      pending: null,
      selItem: null,
      selTool: null,
      selAxis: null,
      rentalLeft: 1,
      lodgingDiscount: 0,
      ate: false,
      skipped: false,
      facedAudit: false,
      dodgeNote: "",
      seq: 1,
      stats: { fakes: 0, reals: 0, caught: 0, crafted: 0, earned: 0, peak: CONFIG.startGold, days: 1 },
      endless: false,
      ending: null,
      receipt: null,
      tip: "",
      detailUid: null,
    };
  }

  function bagMax(s) {
    return CONFIG.bagSize[s.bagLevel];
  }

  function pushLog(s, text) {
    s.log.unshift(text);
    s.log = s.log.slice(0, 14);
  }

  function addSuspicion(s, n) {
    const prev = s.suspicion;
    s.suspicion = clamp(s.suspicion + n, 0, 100);
    if (prev < 60 && s.suspicion >= 60) maybeBlock(s);
    if (prev < 90 && s.suspicion >= 90) pushLog(s, "監査の足音が、階段の数と一致しはじめた。");
  }

  function maybeBlock(s) {
    if (s.block) return;
    const pool = AREAS.filter((a) => a.tier === "safe" && s.day >= a.minDay);
    if (!pool.length) return;
    const area = choice(pool);
    s.block = { areaId: area.id, until: s.day + 2 };
    pushLog(s, area.name + "が、今日から一時封鎖された。");
  }

  function previewLodge(s) {
    let c = CONFIG.lodging;
    if (s.endless) c += Math.max(0, s.day - CONFIG.winDay) * 8;
    if (s.stink) c += CONFIG.stinkFee;
    if (s.lodgingDiscount) c = Math.max(0, c - s.lodgingDiscount);
    return c;
  }

  function rumorText(s) {
    const bucket = s.suspicion >= 80 ? "high" : s.suspicion >= 50 ? "mid" : s.suspicion >= 25 ? "low" : "calm";
    const lines = RUMORS[bucket];
    let text = lines[s.day % lines.length];
    const hot = Object.entries(s.heat).filter(([, v]) => v >= 2);
    if (hot.length) text += " " + CATS[hot[0][0]].heat;
    if (s.block && s.day < s.block.until) {
      const area = areaById(s.block.areaId);
      if (area) text += " " + area.name + "は塞がれている。";
    }
    return text;
  }

  function forecast(s) {
    const schedule = [
      { day: 8, text: "リザードマンのサザが牙を味見しに来る。匂い・硬さ・魔力。" },
      { day: 12, text: "眼鏡のオーク・グロックが魔鉄の物理四種を見る。魔力は見ない。" },
      { day: 15, text: "デュラハンのカロンが血紅草を本監査する。たまに全項目。" },
    ];
    return schedule
      .filter((e) => s.day < e.day && e.day - s.day <= 2 && !s.endless)
      .map((e) => "あと" + (e.day - s.day) + "日：" + e.text);
  }

  function resolveInspector(id, s) {
    const src = inspectorById(id);
    const view = {
      id: src.id,
      name: src.name,
      title: src.title,
      tier: src.tier,
      axes: [...src.axes],
      greedy: !!src.greedy,
      drunk: src.drunk || 0,
      elite: !!src.elite,
      line: src.line,
      hint: src.hint || "",
      pass: src.pass,
      fail: src.fail,
      extra: null,
      strict: false,
      auditAll: false,
      countSlack: !!src.countSlack,
    };
    if (id === "bon") view.axes = sample(AXES, Math.random() < 0.45 ? 1 : 2);
    if (src.tier === "low" && s.suspicion >= 50) {
      const pool = AXES.filter((a) => !view.axes.includes(a));
      if (pool.length) {
        view.extra = choice(pool);
        view.axes.push(view.extra);
        view.strict = true;
      }
    }
    if (id === "dullahan") view.auditAll = Math.random() < (src.fullCheck || 0);
    return view;
  }

  function basePay(day, count) {
    let three = day < 5 ? 190 : day < 10 ? 240 : day < 15 ? 280 : 340;
    if (day > CONFIG.winDay) three += (day - CONFIG.winDay) * 6;
    if (count === 2) return Math.round(three * 0.74);
    if (count === 4) return Math.round(three * 1.28);
    return three;
  }

  function makeContract(s, spec) {
    const ins = resolveInspector(spec.ins, s);
    const count = spec.count;
    const minCount = ins.countSlack ? Math.max(1, count - 1) : count;
    let pay = spec.pay || basePay(s.day, count);
    if (ins.tier === "elite" && !spec.pay) pay = Math.round(pay * 1.2);
    let cut = false;
    if ((s.heat[spec.cat] || 0) >= 3) {
      pay = Math.round(pay * 0.8);
      cut = true;
    }
    return {
      cat: spec.cat,
      count,
      minCount,
      pay,
      cut,
      title: spec.title,
      inspector: ins,
      emergency: !!spec.emergency,
    };
  }

  function randomOffer(s, usedCat, usedIns) {
    const cats = unlockedCats(s.day).filter((c) => !usedCat.has(c));
    const cat = (cats.length ? cats : unlockedCats(s.day))[0] ? choice(cats.length ? cats : unlockedCats(s.day)) : "ore";
    let tierRoll = Math.random();
    let tier = "low";
    if (s.day >= 11) tier = tierRoll < 0.18 ? "elite" : tierRoll < 0.72 ? "mid" : "low";
    else if (s.day >= 7) tier = tierRoll < 0.62 ? "mid" : "low";
    else if (s.day >= 4) tier = tierRoll < 0.4 ? "mid" : "low";
    const eliteFrom = { lizard: 9, orc: 13, dullahan: 99, shira: 99 };
    let pool = INSPECTORS.filter((i) => {
      if (i.tier !== tier) return false;
      if ((i.minDay || 1) > s.day) return false;
      if (usedIns.has(i.id)) return false;
      if (i.id === "shira" || i.id === "dullahan") return false;
      if (i.elite && s.day < (eliteFrom[i.id] || 99) && !s.endless) return false;
      return true;
    });
    if (!pool.length) pool = INSPECTORS.filter((i) => i.tier === "low" && !usedIns.has(i.id));
    if (!pool.length) pool = INSPECTORS.filter((i) => i.tier === "low");
    const ins = choice(pool);
    const count = s.day < 5 ? 2 : s.day < 8 ? choice([2, 3, 3]) : choice([3, 3, 3, 4]);
    const titles = {
      ore: ["折れた矛の補充", "黒鉄が足りない朝", "鍛冶課の催促"],
      herb: ["止血が追いつかない", "赤い汁を集めろ", "医療班の欠品"],
      fang: ["報奨用の牙", "本数合わせの牙", "討伐証明の穴埋め"],
      scale: ["盾の継ぎ", "熱い鱗を", "防具課の継ぎ足し"],
      shroom: ["鍋が弱い", "毒厨の欠品", "紫の汁が要る"],
      crystal: ["炉が咳き込んでる", "濁っててもいいから", "当直の燃料"],
    };
    return makeContract(s, {
      cat,
      count,
      ins: ins.id,
      title: choice(titles[cat] || ["雑務"]),
    });
  }

  function storyOffer(s) {
    const d = s.day;
    if (d === 2) return makeContract(s, { cat: "fang", count: 2, ins: "kami", title: "噛んで確かめる牙" });
    if (d === 3) return makeContract(s, { cat: "ore", count: 2, ins: "poya", title: "痺れれば合格" });
    if (d === 4) return makeContract(s, { cat: "herb", count: 2, ins: "kirei", title: "色と匂いの二重チェック" });
    if (d === 6) return makeContract(s, { cat: "herb", count: 3, ins: "bon", title: "数えるのが遅い納品" });
    if (d === 8) return makeContract(s, { cat: "fang", count: 3, ins: "lizard", title: "視察：牙の味見", pay: 300 });
    if (d === 12) return makeContract(s, { cat: "ore", count: 3, ins: "orc", title: "監査：魔鉄の物理", pay: 340 });
    if (d === 15) return makeContract(s, { cat: "herb", count: 3, ins: "dullahan", title: "本監査：血紅草", pay: 380 });
    return null;
  }

  function dayOne() {
    const s = state.current;
    return [
      makeContract(s, { cat: "ore", count: 2, ins: "gori", title: "折れた矛の補充", pay: 150 }),
      makeContract(s, { cat: "herb", count: 2, ins: "hana", title: "止血の赤", pay: 150 }),
      makeContract(s, { cat: "fang", count: 2, ins: "guzu", title: "白く見えればいい牙", pay: 150 }),
    ];
  }

  function generateOffers(s) {
    if (s.suspicion >= 90) {
      const cat = choice(unlockedCats(s.day));
      const offer = makeContract(s, {
        cat,
        count: 3,
        ins: "shira",
        title: "緊急監査：全数",
        pay: 360,
        emergency: true,
      });
      s.met[offer.inspector.id] = true;
      return [offer];
    }
    if (s.day === 1 && !s.endless) return dayOne().map((o) => (s.met[o.inspector.id] = true, o));
    const offers = [];
    const story = !s.endless ? storyOffer(s) : null;
    if (story) offers.push(story);
    const usedCat = new Set(offers.map((o) => o.cat));
    const usedIns = new Set(offers.map((o) => o.inspector.id));
    let guard = 0;
    while (offers.length < 3 && guard++ < 30) {
      const o = randomOffer(s, usedCat, usedIns);
      offers.push(o);
      usedCat.add(o.cat);
      usedIns.add(o.inspector.id);
    }
    offers.forEach((o) => {
      s.met[o.inspector.id] = true;
    });
    return offers;
  }

  function morningSetup(s) {
    if (s.day > 1) addSuspicion(s, -4);
    Object.keys(s.heat).forEach((k) => {
      s.heat[k] = Math.max(0, s.heat[k] - 1);
      if (!s.heat[k]) delete s.heat[k];
    });
    s.ap = s.nextAp || CONFIG.startAp;
    s.nextAp = 0;
    s.visits = {};
    s.contract = null;
    s.slots = [];
    s.skipped = false;
    s.facedAudit = false;
    s.dodgeNote = "";
    s.ate = false;
    s.bribed = false;
    s.selItem = null;
    s.selTool = null;
    s.selAxis = null;
    s.detailUid = null;
    s.pending = null;
    s.receipt = null;
    s.rentalLeft = s.day <= CONFIG.rentalUntil && !s.workbench ? 1 : 0;
    s.prepTab = "deliver";
    if (s.block && s.day >= s.block.until) s.block = null;
    s.offers = generateOffers(s);
    s.phase = "morning";
    const m = MORNING[s.day];
    if (!m && s.endless) {
      s.morningCache = {
        title: s.day + "日目の朝",
        body: ["宿の布団はまだある。監査のカレンダーは、もう誰も更新していない。", "宿代は日ごとに重くなる。引退するなら、夜の店で言え。"],
      };
    }
  }

  function makeItem(s, id) {
    const t = ITEMS[id];
    if (!t) return null;
    return {
      uid: "u" + s.seq++,
      id: t.id,
      name: t.name,
      cat: t.cat,
      kind: t.kind,
      real: t.kind === "real",
      axes: { look: t.axes.look, weight: t.axes.weight, smell: t.axes.smell, hardness: t.axes.hardness, magic: t.axes.magic },
      craftsLeft: t.kind === "real" ? 0 : 2,
      flavor: t.flavor,
      forged: false,
    };
  }

  function discover(s, item) {
    if (!s.known[item.id]) {
      s.known[item.id] = true;
      return true;
    }
    return false;
  }

  function giveItem(s, item) {
    if (!item) return;
    if (s.pending && s.pending.type === "overflow") {
      s.pending.queue = s.pending.queue || [];
      s.pending.queue.push(item);
      return;
    }
    if (s.bag.length >= bagMax(s)) {
      s.pending = { type: "overflow", item, queue: [] };
      return;
    }
    s.bag.push(item);
    const first = discover(s, item);
    pushLog(s, (item.real ? "本物の" : "") + item.name + "を袋に入れた。" + (first ? " 手帳に写した。" : ""));
  }

  function findItem(s, uid) {
    return s.bag.find((i) => i.uid === uid);
  }

  function depthOf(s, areaId) {
    return Math.min(2, s.visits[areaId] || 0);
  }

  function rollCat(area, s) {
    if (area.cat === "mixed") return choice(unlockedCats(s.day));
    if (area.also && Math.random() < 0.45) return area.also;
    return area.cat;
  }

  function rollTemplate(area, depth, s) {
    const cat = rollCat(area, s);
    const real = area.real[depth] || 0;
    const rare = area.rare[depth] || 0;
    const roll = Math.random();
    if (roll < real) return realId(cat);
    if (roll < real + rare) {
      const rares = itemsOf(cat, "rare");
      if (rares.length) return choice(rares).id;
    }
    const junk = itemsOf(cat, "junk");
    if (area.tier === "safe" && s.contract && s.contract.cat === cat && junk.length) {
      const axes = s.contract.inspector.axes;
      const ranked = junk
        .map((j) => ({ j, n: axes.filter((a) => j.axes[a]).length }))
        .sort((a, b) => b.n - a.n);
      const best = ranked[0].n;
      if (best > 0 && Math.random() < 0.7) {
        return choice(ranked.filter((x) => x.n === best).map((x) => x.j)).id;
      }
    }
    return choice(junk).id;
  }

  function canCraft(s) {
    return s.workbench || (s.day <= CONFIG.rentalUntil && s.rentalLeft > 0);
  }

  function previewAxes(item, tool, axis) {
    const axes = Object.assign({}, item.axes);
    const set = tool.set === "CHOOSE" ? axis : tool.set;
    if (!set) return null;
    axes[set] = true;
    (tool.break || []).forEach((b) => {
      axes[b] = false;
    });
    return axes;
  }

  function checkedAxes(contract) {
    if (contract.inspector.auditAll && contract.revealedAudit) return AXES.slice();
    return contract.inspector.axes.slice();
  }

  function missingAxes(item, axes) {
    return axes.filter((a) => !item.axes[a]);
  }

  function itemPasses(item, axes) {
    return axes.every((a) => item.axes[a]);
  }

  function newGame() {
    const s = blankState();
    state.current = s;
    morningSetup(s);
    save();
    return s;
  }

  function persistable(s) {
    return JSON.parse(JSON.stringify(s));
  }

  function save() {
    try {
      if (!state.current) return;
      localStorage.setItem("goblins-guild-v1", JSON.stringify(state.current));
    } catch (err) {
      /* ignore quota */
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem("goblins-guild-v1");
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.v !== CONFIG.version) return null;
      state.current = data;
      return data;
    } catch (err) {
      return null;
    }
  }

  function dismissMorning() {
    const s = state.current;
    s.phase = "contract";
    save();
  }

  function acceptContract(index) {
    const s = state.current;
    const offer = s.offers[index];
    if (!offer) return;
    s.contract = offer;
    s.slots = [];
    s.phase = "gather";
    s.facedAudit = offer.inspector.id === "dullahan" || offer.inspector.id === "shira" || offer.emergency;
    if ((s.day === 8 || s.day === 12) && !s.facedAudit && offer.inspector.tier !== "elite") {
      /* accepted a side job */
    }
    const storyIds = { 8: "lizard", 12: "orc", 15: "dullahan" };
    if (storyIds[s.day] && offer.inspector.id !== storyIds[s.day] && !s.endless) {
      s.dodgeNote = "side";
    }
    pushLog(s, offer.title + "を受けた。" + offer.inspector.name + "が見る。");
    save();
  }

  function skipDay() {
    const s = state.current;
    if (s.offers.length === 1 && s.offers[0].emergency) return;
    s.contract = null;
    s.skipped = true;
    s.phase = "gather";
    if (!s.endless && (s.day === 8 || s.day === 12 || s.day === 15)) s.dodgeNote = "skip";
    pushLog(s, "掲示板から目を逸らした。宿代は目を逸らさない。");
    save();
  }

  function gather(areaId, confirmed) {
    const s = state.current;
    const area = areaById(areaId);
    if (!area || s.phase !== "gather") return { ok: false, msg: "今は漁れない。" };
    if (s.day < area.minDay) return { ok: false, msg: "まだ入れない。" };
    if (s.block && s.block.areaId === areaId && s.day < s.block.until) return { ok: false, msg: area.name + "は塞がれている。" };
    if (area.id === "market") {
      s.pending = { type: "market" };
      save();
      return { ok: true };
    }
    if (s.ap < area.ap) return { ok: false, msg: "行動力が足りない。" };
    if (area.tier === "danger" && !confirmed) {
      s.pending = { type: "danger", areaId };
      save();
      return { ok: true };
    }
    s.ap -= area.ap;
    const depth = depthOf(s, areaId);
    s.visits[areaId] = (s.visits[areaId] || 0) + 1;
    if (area.fluff && area.fluff.length) pushLog(s, choice(area.fluff));
    const stinkP = (area.stink && area.stink[depth]) || 0;
    if (stinkP && Math.random() < stinkP) {
      s.stink = true;
      pushLog(s, "匂いが服に残った。宿が風呂代を足しそうだ。");
    }
    const eventP = (area.event && area.event[depth]) || 0;
    if (eventP && Math.random() < eventP) {
      const ev = pickEvent();
      s.pending = { type: "event", eventId: ev.id };
      pushLog(s, "想定外：" + ev.title);
      save();
      return { ok: true };
    }
    const injP = (area.injury && area.injury[depth]) || 0;
    if (injP && Math.random() < injP) {
      const level = depth >= 2 ? 2 : 1;
      s.injury = Math.max(s.injury, level);
      pushLog(s, level === 2 ? "ひどくやられた。治療費が重い。" : "怪我をした。夜に治療費が来る。");
    }
    const tpl = rollTemplate(area, depth, s);
    giveItem(s, makeItem(s, tpl));
    save();
    return { ok: true };
  }

  function pickEvent() {
    const pool = [];
    EVENTS.forEach((e) => {
      const w = e.weight || 1;
      for (let i = 0; i < w; i++) pool.push(e);
    });
    return choice(pool);
  }

  function applyEffects(s, effects) {
    const e = effects || {};
    if (e.gold) s.gold += e.gold;
    if (s.gold > s.stats.peak) s.stats.peak = s.gold;
    if (e.suspicion) addSuspicion(s, e.suspicion);
    if (e.stink) s.stink = true;
    if (e.clearStink) s.stink = false;
    if (e.injury) s.injury = Math.max(s.injury, e.injury);
    if (e.injuryChance && Math.random() < e.injuryChance) s.injury = Math.max(s.injury, 1);
    if (e.stinkChance && Math.random() < e.stinkChance) s.stink = true;
    if (e.ap) s.ap = clamp(s.ap + e.ap, 0, 7);
    if (e.lodgeOff) s.lodgingDiscount += e.lodgeOff;
    if (e.tip) s.tip = e.tip;
    if (e.tool) s.tools[e.tool] = (s.tools[e.tool] || 0) + 1;
    if (e.toolChance && Math.random() < 0.55) {
      const id = e.toolChance;
      s.tools[id] = (s.tools[id] || 0) + 1;
      pushLog(s, TOOLS[id].name + "を拾った。");
    }
    if (e.suspicionSwing) addSuspicion(s, Math.random() < 0.5 ? -6 : 8);
    if (e.hideRisk) {
      if (Math.random() < 0.45 && s.bag.length) {
        const lost = s.bag.splice(Math.floor(Math.random() * s.bag.length), 1)[0];
        s.slots = s.slots.filter((u) => u !== lost.uid);
        pushLog(s, "隠れた拍子に" + lost.name + "を落とした。");
      } else pushLog(s, "見つからずに済んだ。");
    }
    if (e.loseRandom && s.bag.length) {
      const lost = s.bag.splice(Math.floor(Math.random() * s.bag.length), 1)[0];
      s.slots = s.slots.filter((u) => u !== lost.uid);
      pushLog(s, lost.name + "を失った。");
    }
    if (e.scramble && s.bag.length) {
      const it = choice(s.bag.filter((i) => !i.real));
      if (it) {
        const a = choice(AXES);
        const b = choice(AXES.filter((x) => x !== a));
        it.axes[a] = !it.axes[a];
        it.axes[b] = !it.axes[b];
        it.forged = true;
        pushLog(s, it.name + "の印が入れ替わった。");
      } else pushLog(s, "本物には魔法が怯んで、何も起きなかった。");
    }
    const pools = [];
    if (e.item) pools.push(e.item);
    if (e.itemPool) {
      const cat = e.itemPool === "any" ? choice(unlockedCats(s.day)) : e.itemPool;
      const table = e.rare ? itemsOf(cat, "rare").concat(itemsOf(cat, "special")) : itemsOf(cat, "junk");
      const usable = table.length ? table : itemsOf(cat, "junk");
      if (usable.length) pools.push(choice(usable).id);
      if (e.itemPool2 && usable.length) pools.push(choice(usable).id);
    }
    if (e.realCat) {
      const cat = e.realCat === "any" ? choice(unlockedCats(s.day)) : e.realCat;
      pools.push(realId(cat));
    }
    pools.forEach((id) => giveItem(s, makeItem(s, id)));
  }

  function resolveEvent(index) {
    const s = state.current;
    if (!s.pending || s.pending.type !== "event") return { ok: false };
    const ev = EVENTS.find((e) => e.id === s.pending.eventId);
    const choiceObj = ev.choices[index];
    if (!choiceObj) return { ok: false };
    const cost = -Math.min(0, (choiceObj.effects && choiceObj.effects.gold) || 0);
    if (cost && s.gold < cost) return { ok: false, msg: "金が足りない。" };
    s.pending = null;
    applyEffects(s, choiceObj.effects);
    if (choiceObj.log) pushLog(s, choiceObj.log);
    save();
    return { ok: true };
  }

  function resolveOverflow(uid) {
    const s = state.current;
    if (!s.pending || s.pending.type !== "overflow") return;
    const item = s.pending.item;
    const queue = s.pending.queue ? s.pending.queue.slice() : [];
    if (uid === "new") {
      pushLog(s, item.name + "は、その場に置いてきた。");
    } else {
      s.bag = s.bag.filter((i) => i.uid !== uid);
      s.slots = s.slots.filter((u) => u !== uid);
      if (s.selItem === uid) s.selItem = null;
      s.bag.push(item);
      discover(s, item);
      pushLog(s, "入れ替えて" + item.name + "を持った。");
    }
    s.pending = null;
    while (queue.length) {
      const next = queue.shift();
      if (s.bag.length >= bagMax(s)) {
        s.pending = { type: "overflow", item: next, queue };
        break;
      }
      s.bag.push(next);
      discover(s, next);
      pushLog(s, next.name + "も袋に入れた。");
    }
    save();
  }

  function closePending() {
    const s = state.current;
    if (!s.pending) return;
    if (s.pending.type === "danger" || s.pending.type === "market" || s.pending.type === "buyreal" || s.pending.type === "trash" || s.pending.type === "help") {
      s.pending = null;
      save();
    }
  }

  function marketBuy(kind, cat) {
    const s = state.current;
    if (s.ap < 1) return { ok: false, msg: "行動力が足りない。" };
    if (kind === "junk") {
      if (s.gold < 32) return { ok: false, msg: "金が足りない。" };
      s.gold -= 32;
      s.ap -= 1;
      const table = itemsOf(cat, "junk");
      s.pending = null;
      giveItem(s, makeItem(s, choice(table).id));
      pushLog(s, "裏口でゴミを買った。");
      save();
      return { ok: true };
    }
    if (kind === "tool") {
      if (s.gold < 48) return { ok: false, msg: "金が足りない。" };
      const pool = Object.values(TOOLS).filter((t) => t.minDay <= s.day && t.id !== "coat");
      const tool = choice(pool);
      s.gold -= 48;
      s.ap -= 1;
      s.tools[tool.id] = (s.tools[tool.id] || 0) + 1;
      s.pending = null;
      pushLog(s, tool.name + "を裏口で買った。");
      save();
      return { ok: true };
    }
    return { ok: false };
  }

  function wash() {
    const s = state.current;
    if (!s.stink) return { ok: false, msg: "匂いは普通だ。" };
    if (s.gold < 15) return { ok: false, msg: "水浴び代が足りない。" };
    s.gold -= 15;
    s.stink = false;
    pushLog(s, "井戸で顔を洗った。宿の風呂代は消えそうだ。");
    save();
    return { ok: true };
  }

  function eat() {
    const s = state.current;
    if (s.ate) return { ok: false, msg: "もう昼は食べた。" };
    if (s.gold < 15) return { ok: false, msg: "屋台代が足りない。" };
    if (s.ap >= 7) return { ok: false, msg: "これ以上は動けない。" };
    s.gold -= 15;
    s.ap += 1;
    s.ate = true;
    pushLog(s, "串を食って、もう一回だけ動ける。");
    save();
    return { ok: true };
  }

  function openPrep() {
    const s = state.current;
    if (!s.contract) return { ok: false, msg: "依頼がない。" };
    s.phase = "prep";
    s.prepTab = canCraft(s) ? "craft" : "deliver";
    save();
    return { ok: true };
  }

  function backToGather() {
    const s = state.current;
    if (s.phase !== "prep") return;
    s.phase = "gather";
    save();
  }

  function setTab(tab) {
    state.current.prepTab = tab;
    save();
  }

  function craft() {
    const s = state.current;
    const item = findItem(s, s.selItem);
    const tool = TOOLS[s.selTool];
    if (!item || !tool) return { ok: false, msg: "品と道具を選んでくれ。" };
    if (!canCraft(s)) return { ok: false, msg: "作業台がない。" };
    if (item.real) return { ok: false, msg: "本物は加工しない。もったいないのではなく、割れる。" };
    if (item.craftsLeft <= 0) return { ok: false, msg: "これ以上いじると崩れる。" };
    if (s.ap < 1) return { ok: false, msg: "行動力が足りない。" };
    if (!s.tools[tool.id]) return { ok: false, msg: "その道具は持っていない。" };
    if (tool.set === "CHOOSE" && !s.selAxis) return { ok: false, msg: "どの印を通す？" };
    const next = previewAxes(item, tool, s.selAxis);
    const same = AXES.every((a) => next[a] === item.axes[a]);
    if (same) return { ok: false, msg: "何も変わらない。" };
    item.axes = next;
    item.craftsLeft -= 1;
    item.forged = true;
    s.tools[tool.id] -= 1;
    s.ap -= 1;
    if (!s.workbench) s.rentalLeft -= 1;
    s.stats.crafted += 1;
    s.slots = s.slots.filter((u) => u !== item.uid);
    pushLog(s, item.name + "に" + tool.name + "を使った。");
    save();
    return { ok: true };
  }

  function slot(uid) {
    const s = state.current;
    const item = findItem(s, uid);
    if (!s.contract || !item) return { ok: false };
    if (item.cat !== s.contract.cat) return { ok: false, msg: "品目が違う。" };
    if (s.slots.includes(uid)) return { ok: false };
    if (s.slots.length >= s.contract.count) return { ok: false, msg: "納品箱がいっぱいだ。" };
    s.slots.push(uid);
    save();
    return { ok: true };
  }

  function unslot(index) {
    const s = state.current;
    s.slots.splice(index, 1);
    save();
  }

  function confiscate(s) {
    const ids = new Set(s.slots);
    s.bag = s.bag.filter((i) => !ids.has(i.uid));
    s.slots = [];
  }

  function submit() {
    const s = state.current;
    const c = s.contract;
    if (!c) return { ok: false, msg: "依頼がない。" };
    if (s.slots.length < c.minCount) return { ok: false, msg: "まだ数が足りない。" };
    const items = s.slots.map((uid) => findItem(s, uid)).filter(Boolean);
    let axes = c.inspector.axes.slice();
    let revealed = false;
    if (c.inspector.auditAll) {
      axes = AXES.slice();
      revealed = true;
      c.revealedAudit = true;
    }
    const results = items.map((item) => {
      const failed = axes.filter((a) => !item.axes[a]);
      let pass = failed.length === 0;
      let drunkSave = false;
      if (!pass && c.inspector.drunk && Math.random() < c.inspector.drunk) {
        pass = true;
        drunkSave = true;
      }
      return { name: item.name, real: item.real, pass, drunkSave, failed };
    });
    const ok = results.every((r) => r.pass);
    const quote = choice(ok ? c.inspector.pass : c.inspector.fail);
    confiscate(s);
    if (!ok && c.emergency) {
      s.pending = {
        type: "result",
        ok: false,
        expelled: true,
        quote,
        title: c.inspector.name + "の判定",
        results,
        axes,
        revealed,
      };
      s.ending = { id: "expelled" };
      save();
      return { ok: true };
    }
    const lines = [];
    if (ok) {
      s.gold += c.pay;
      s.stats.earned += c.pay;
      if (s.gold > s.stats.peak) s.stats.peak = s.gold;
      const fakes = results.filter((r) => !r.real).length;
      const reals = results.length - fakes;
      s.stats.fakes += fakes;
      s.stats.reals += reals;
      let sus = fakes * (c.inspector.tier === "elite" ? 8 : 6);
      if (fakes === 0) sus = c.inspector.tier === "elite" ? -22 : -14;
      addSuspicion(s, sus);
      if (fakes) s.heat[c.cat] = (s.heat[c.cat] || 0) + fakes;
      lines.push("報酬 +" + c.pay + "G");
      if (fakes === 0) lines.push("全部本物だ。街の空気が少し綺麗になった。");
      else lines.push("通った。中身の嘘は、前線に乗る。");
      if (c.cut) lines.push("この課は値切ったうえでの金額だ。");
    } else {
      const fails = results.filter((r) => !r.pass).length;
      const fine = (c.inspector.tier === "elite" ? CONFIG.eliteFineBase : CONFIG.fineBase) + (c.inspector.tier === "elite" ? CONFIG.eliteFineEach : CONFIG.fineEach) * fails;
      s.gold -= fine;
      addSuspicion(s, 14);
      s.stats.caught += 1;
      lines.push("没収。罰金 -" + fine + "G");
      lines.push("箱の中身は戻らない。");
    }
    if (revealed) lines.push("カロンが、見ていない項目まで捲った。");
    results.forEach((r) => {
      if (r.drunkSave) lines.push(r.name + "は、酔い目で通された。");
    });
    s.pending = { type: "result", ok, expelled: false, quote, title: c.inspector.name + "の判定", results, axes, lines, revealed };
    save();
    return { ok: true };
  }

  function abandon() {
    const s = state.current;
    if (!s.contract || s.contract.emergency) return { ok: false, msg: "この依頼は捨てられない。" };
    s.gold -= CONFIG.abandonFine;
    addSuspicion(s, 6);
    s.slots = [];
    pushLog(s, "納品を放棄した。罰金" + CONFIG.abandonFine + "G。");
    s.pending = {
      type: "result",
      ok: false,
      expelled: false,
      abandon: true,
      quote: "親方が舌打ちした。",
      title: "放棄",
      results: [],
      lines: ["放棄の罰金 -" + CONFIG.abandonFine + "G", "品は袋に残っている。"],
      axes: [],
    };
    save();
    return { ok: true };
  }

  function bribeSleeve() {
    const s = state.current;
    const c = s.contract;
    if (!c || s.bribed) return { ok: false };
    if (!c.inspector.greedy || c.inspector.axes.length < 2) return { ok: false, msg: "この担当は受け取らない。" };
    if (s.gold < CONFIG.sleeve) return { ok: false, msg: "袖の下の金が足りない。" };
    s.gold -= CONFIG.sleeve;
    s.bribed = true;
    const items = s.slots.map((uid) => findItem(s, uid)).filter(Boolean);
    let drop = c.inspector.extra;
    if (!drop || !c.inspector.axes.includes(drop)) {
      const score = {};
      c.inspector.axes.forEach((a) => (score[a] = 0));
      items.forEach((it) => {
        c.inspector.axes.forEach((a) => {
          if (!it.axes[a]) score[a] += 1;
        });
      });
      drop = c.inspector.axes.slice().sort((a, b) => score[b] - score[a])[0];
    }
    c.inspector.axes = c.inspector.axes.filter((a) => a !== drop);
    pushLog(s, c.inspector.name + "が" + AXIS[drop].name + "から目を逸らした。");
    save();
    return { ok: true, msg: AXIS[drop].name + "を、見なかったことにした。" };
  }

  function beginSettle() {
    const s = state.current;
    if (s.ending && s.ending.id === "expelled") {
      s.phase = "ending";
      s.pending = null;
      save();
      return;
    }
    const lines = [];
    if (s.pending && s.pending.lines) lines.push(...s.pending.lines);
    s.pending = null;
    if (!s.endless && s.day === 15 && !s.facedAudit) {
      s.gold -= CONFIG.dodgeAuditFine;
      addSuspicion(s, 12);
      lines.push("本監査を避けた罰金 -" + CONFIG.dodgeAuditFine + "G");
    } else if (!s.endless && (s.day === 8 || s.day === 12) && s.dodgeNote) {
      addSuspicion(s, 6);
      lines.push("視察を避けた。次の監査が、少し近くなった。");
    }
    const heal = CONFIG.heal[s.injury] || 0;
    const lodge = previewLodge(s);
    if (heal) lines.push("治療費 -" + heal + "G");
    lines.push("宿代 -" + lodge + "G" + (s.stink ? "（悪臭で増し）" : ""));
    s.gold -= heal + lodge;
    s.lodgingDiscount = 0;
    s.injury = 0;
    s.stink = false;
    s.receipt = lines;
    if (s.gold > s.stats.peak) s.stats.peak = s.gold;
    if (s.gold < 0) {
      s.ending = { id: "broke" };
      s.phase = "ending";
    } else {
      s.phase = "shop";
    }
    save();
  }

  function shopStock(s) {
    const list = [];
    if (!s.workbench) list.push({ id: "bench", name: "偽装作業台", price: 200, desc: "ゴミの印を書き換える台。一度買えば朝も残る。" });
    Object.values(TOOLS).forEach((t) => {
      if (s.day < t.minDay) return;
      list.push({ id: "tool:" + t.id, name: t.name, price: t.price, desc: t.blurb + " 所持" + (s.tools[t.id] || 0) });
    });
    if (s.bagLevel < 2) {
      const next = s.bagLevel + 1;
      list.push({ id: "bag", name: "袋の継ぎ足し", price: CONFIG.bagPrice[next], desc: "所持上限が" + CONFIG.bagSize[next] + "になる。" });
    }
    list.push({ id: "tonic", name: "栄養ドリンク", price: CONFIG.tonicPrice, desc: s.nextAp ? "もう明日の分は飲んでる。" : "明日の行動力が6になる。" });
    list.push({ id: "bribe", name: "ギルドへの賄賂", price: CONFIG.bribeShop, desc: "親方の機嫌が戻り、街の噂が少し鎮まる。" });
    list.push({ id: "real", name: "密輸の本物", price: CONFIG.realPrice, desc: "カテゴリを選んで正規品を一つ。納品すれば噂は綺麗になる側。" });
    if (s.endless) list.push({ id: "retire", name: "引退する", price: 0, desc: "所持金が400G以上なら、看板を下ろせる。" });
    return list;
  }

  function buy(id) {
    const s = state.current;
    if (s.phase !== "shop") return { ok: false };
    if (id === "retire") {
      if (s.gold < 400) return { ok: false, msg: "引退資金が足りない。400Gは欲しい。" };
      s.ending = { id: "retire" };
      s.phase = "ending";
      save();
      return { ok: true };
    }
    if (id === "real") {
      s.pending = { type: "buyreal" };
      save();
      return { ok: true };
    }
    const stock = shopStock(s).find((x) => x.id === id);
    if (!stock) return { ok: false };
    if (id === "tonic" && s.nextAp) return { ok: false, msg: "明日の分はもうある。" };
    if (s.gold < stock.price) return { ok: false, msg: "金が足りない。" };
    s.gold -= stock.price;
    if (id === "bench") {
      s.workbench = true;
      pushLog(s, "作業台を買った。もう返却されない。");
    } else if (id.indexOf("tool:") === 0) {
      const tid = id.slice(5);
      s.tools[tid] = (s.tools[tid] || 0) + 1;
      pushLog(s, TOOLS[tid].name + "を買った。");
    } else if (id === "bag") {
      s.bagLevel += 1;
      pushLog(s, "袋が大きくなった。");
    } else if (id === "tonic") {
      s.nextAp = 6;
      pushLog(s, "明日はもう一回動ける。");
    } else if (id === "bribe") {
      addSuspicion(s, -CONFIG.bribeShopSus);
      pushLog(s, "菓子折りが、親方の机で消えた。");
    }
    save();
    return { ok: true };
  }

  function buyReal(cat) {
    const s = state.current;
    if (s.gold < CONFIG.realPrice) return { ok: false, msg: "金が足りない。" };
    if (s.bag.length >= bagMax(s)) return { ok: false, msg: "袋がいっぱいだ。" };
    s.gold -= CONFIG.realPrice;
    s.pending = null;
    giveItem(s, makeItem(s, realId(cat)));
    pushLog(s, "本物を、表の伝票なしで受け取った。");
    save();
    return { ok: true };
  }

  function sleep() {
    const s = state.current;
    s.day += 1;
    s.stats.days = s.day;
    if (!s.endless && s.day > CONFIG.winDay) {
      s.ending = { id: "survive" };
      s.phase = "ending";
      save();
      return;
    }
    morningSetup(s);
    save();
  }

  function continueEndless() {
    const s = state.current;
    s.endless = true;
    s.ending = null;
    s.phase = "shop";
    if (s.day > CONFIG.winDay && s.receipt) {
      /* already evening of day 15, send them to morning 16 */
    }
    s.day = CONFIG.winDay + 1;
    morningSetup(s);
    save();
  }

  function trashAsk(uid) {
    state.current.pending = { type: "trash", uid };
    save();
  }

  function trashConfirm() {
    const s = state.current;
    if (!s.pending || s.pending.type !== "trash") return;
    const uid = s.pending.uid;
    s.bag = s.bag.filter((i) => i.uid !== uid);
    s.slots = s.slots.filter((u) => u !== uid);
    if (s.selItem === uid) s.selItem = null;
    s.pending = null;
    pushLog(s, "袋から捨てた。");
    save();
  }

  function endingBlurb(s) {
    if (!s.ending) return { title: "", body: [] };
    if (s.ending.id === "broke") {
      return {
        title: "軒下の朝",
        body: [
          "宿代が払えず、泥靴亭の軒下で朝を迎えた。親方は『また来い』と言ったが、財布は先に凍結している。",
          "通した偽物 " + s.stats.fakes + "、本物 " + s.stats.reals + "、バレた回数 " + s.stats.caught + "。",
        ],
      };
    }
    if (s.ending.id === "expelled") {
      return {
        title: "鉱山送り",
        body: [
          "監査の机で嘘が割れた。翌朝、あなたの名前は採掘班の名簿の、いちばん汚い行にある。",
          "ギルドの椅子は、次の新顔が同じ靴で座る。",
        ],
      };
    }
    if (s.ending.id === "retire") {
      return {
        title: "看板を下ろす",
        body: [
          "あなたは袋を縫い閉じて、泥靴亭の鍵を親方に返した。所持金" + s.gold + "Gは、次の看板の足しになる。",
          "魔王軍は今日も、誰かのゴミで戦っている。",
        ],
      };
    }
    const rich = s.gold >= 700;
    const honest = s.stats.reals > s.stats.fakes;
    const king = s.stats.fakes >= 12;
    let title = "まだ椅子がある";
    let lead = "15日、あなたはまだギルドの椅子に座っている。魔王軍は今日も折れかけの剣で戦い、あなたは今日も宿に泊まれる。";
    if (rich) {
      title = "独立資金";
      lead = "宿代を払い終えても、袋の底が重い。裏路地に『なんでも屋』の看板を出す夢が、かなり具体的だ。所持金" + s.gold + "G。";
    } else if (honest) {
      title = "珍しく真面目";
      lead = "本物の方が多かった。兵士のボヤキが、少しだけ飯の話に戻っている。あなたはそれでもゴブリンだ。";
    } else if (king) {
      title = "嘘の物流";
      lead = "通したゴミの数は、もう個人の悪戯では済まない。前線はまだ戦い、街はまだあなたの名を正確には知らない。";
    }
    return {
      title,
      body: [lead, "通した偽物 " + s.stats.fakes + "、本物 " + s.stats.reals + "、加工 " + s.stats.crafted + "、バレ " + s.stats.caught + "、最高所持金 " + s.stats.peak + "G。"],
    };
  }

  function masterLine(s) {
    if (s.ending) return "";
    if (!s.workbench && s.day >= 4) return "作業台、まだ買わんのか。指で塗る気か。";
    if (s.gold < 80) return "その財布の音、腹の虫より悲しいぞ。";
    if (s.suspicion >= 70) return "上の連中が鼻を利かせてる。甘い物でも渡せ。";
    if (!s.endless && s.day >= 13) return "首なしが近い。本物を混ぜとけ。本気で言う。";
    if (s.day === 8) return "トカゲは舌で検査する。目は飾りだ。";
    if (s.day === 12) return "オークは魔力を見ない。見ないところ以外で勝負しろ。";
    return "今日もよく働け。宿代は先に机へ置け。";
  }

  function morningView(s) {
    if (s.morningCache) return s.morningCache;
    return MORNING[s.day] || { title: s.day + "日目", body: ["朝が来た。宿代も来た。"] };
  }

  root.GG = {
    state,
    CONFIG,
    AXES,
    AXIS,
    CATS,
    ITEMS,
    TOOLS,
    INSPECTORS,
    AREAS,
    EVENTS,
    newGame,
    load,
    save,
    dismissMorning,
    acceptContract,
    skipDay,
    gather,
    resolveEvent,
    resolveOverflow,
    closePending,
    marketBuy,
    wash,
    eat,
    openPrep,
    backToGather,
    setTab,
    craft,
    slot,
    unslot,
    submit,
    abandon,
    bribeSleeve,
    beginSettle,
    shopStock,
    buy,
    buyReal,
    sleep,
    continueEndless,
    trashAsk,
    trashConfirm,
    bagMax,
    previewLodge,
    rumorText,
    forecast,
    previewAxes,
    missingAxes,
    itemPasses,
    canCraft,
    depthOf,
    endingBlurb,
    masterLine,
    morningView,
    unlockedCats,
    findItem,
    areaById,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
