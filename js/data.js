/* Goblins' Guild — content */
(function (root) {
  const AXES = ["look", "weight", "smell", "hardness", "magic"];

  const AXIS = {
    look: { icon: "👁️", name: "見た目" },
    weight: { icon: "⚖️", name: "重さ" },
    smell: { icon: "👃", name: "匂い" },
    hardness: { icon: "🪨", name: "硬さ" },
    magic: { icon: "✨", name: "魔力" },
  };

  const CATS = {
    ore: {
      name: "魔鉄鉱",
      client: "鍛冶課",
      icon: "⛏️",
      heat: "鍛冶課が「すぐ折れる」と机を叩いている。",
      minDay: 1,
    },
    herb: {
      name: "血紅草",
      client: "医療班",
      icon: "🌿",
      heat: "医療班が「傷が塞がらん」と泣いている。",
      minDay: 1,
    },
    fang: {
      name: "魔獣の牙",
      client: "討伐係",
      icon: "🦴",
      heat: "討伐係の報奨が、牙の真贋で揉めてる。",
      minDay: 1,
    },
    scale: {
      name: "竜鱗",
      client: "防具課",
      icon: "🛡️",
      heat: "盾が紙だと、防具課が笑い者にされている。",
      minDay: 5,
    },
    shroom: {
      name: "闇キノコ",
      client: "毒厨",
      icon: "🍄",
      heat: "毒の効きが弱いと、厨房が鍋を鳴らしている。",
      minDay: 6,
    },
    crystal: {
      name: "濁り魔晶",
      client: "魔導炉",
      icon: "💎",
      heat: "魔導炉が咳き込んで、当直が怒っている。",
      minDay: 7,
    },
  };

  function ax(bits) {
    return {
      look: bits[0] === "1",
      weight: bits[1] === "1",
      smell: bits[2] === "1",
      hardness: bits[3] === "1",
      magic: bits[4] === "1",
    };
  }

  function item(id, cat, kind, name, bits, flavor) {
    return { id, cat, kind, name, axes: ax(bits), flavor };
  }

  const ITEM_LIST = [
    item("ore_real", "ore", "real", "魔鉄鉱", "11111", "断面が黒く、持つと指先が痺れる。正規品。"),
    item("ore_stone", "ore", "junk", "ただの石ころ", "01010", "重い。硬い。話はそこまで。"),
    item("ore_rust", "ore", "junk", "錆びた鉄くず", "00110", "血のような錆の匂い。歯ごたえはある。"),
    item("ore_mud", "ore", "junk", "黒く塗った泥団子", "10000", "乾くとひび割れる。今日はまだ黒い。"),
    item("ore_slag", "ore", "junk", "鉱滓スラグ", "01100", "ずっしりして、硫黄臭い。"),
    item("ore_chip", "ore", "junk", "魔石のクズ", "00011", "硬い粒が、微かにビリビリする。"),
    item("ore_coal", "ore", "junk", "ススだらけの石炭", "10100", "見た目は黒い。鼻を突く。軽い。"),
    item("ore_tar", "ore", "junk", "黒いタール", "10100", "色と硫黄の匂い。手につくと一日後悔する。"),
    item("ore_spark", "ore", "junk", "光る鉱屑", "10001", "見た目だけ魔鉄。指先が少し痺れる。"),
    item("ore_crust", "ore", "junk", "固めた泥鉄", "10010", "黒くて硬い。中身は乾いた泥。"),
    item("ore_plate", "ore", "junk", "打ち直した端材", "11010", "見た目と重さと硬さはある。匂いは鉄ではなく油。"),
    item("ore_almost", "ore", "rare", "磨き込んだ偽魔鉄", "11110", "物理は完璧。魔力だけが、すっぽり抜けている。"),
    item("ore_deal", "ore", "special", "行商の「魔鉄」", "11010", "ツヤと重さと硬さだけ本物顔。匂いは粘土。"),

    item("herb_real", "herb", "real", "血紅草", "11111", "切れば赤い汁。匂いも重さも、医療班の記憶どおり。"),
    item("herb_weed", "herb", "junk", "その辺の雑草", "01110", "重く、青臭く、茎が硬い。色はただの緑。"),
    item("herb_shroom", "herb", "junk", "赤い毒キノコ", "10010", "赤い。硬い。食べると別の問題が起きる。"),
    item("herb_cloth", "herb", "junk", "赤い布の切れ端", "11000", "染みた布。見た目と重さだけそれらしい。"),
    item("herb_tea", "herb", "junk", "出がらしの薬草", "00110", "香りと筋は残っている。見た目はしなしな。"),
    item("herb_leaf", "herb", "junk", "魔粉のかかった葉", "10001", "きらきらして、指が痺れる。"),
    item("herb_root", "herb", "junk", "水っぽい根", "01101", "重く、青臭く、なぜか微かに魔力が乗る。"),
    item("herb_petal", "herb", "junk", "染みた花弁", "10100", "色と匂いだけ、血紅草の記憶に近い。"),
    item("herb_almost", "herb", "rare", "血のついた魔草", "10101", "色と匂いと魔力は血紅草。手応えが軽い。"),
    item("herb_bundle", "herb", "special", "束ねた代用草", "11100", "見た目・重さ・匂いまで揃えた束。硬さが甘い。"),

    item("fang_real", "fang", "real", "魔獣の牙", "11111", "根元に魔力のススが残る。討伐係の本命。"),
    item("fang_bone", "fang", "junk", "動物の骨の欠片", "10100", "白くて、獣臭い。硬さは普通の骨。"),
    item("fang_shell", "fang", "junk", "白くて硬い貝殻", "10010", "牙に見える。海の匂いではなく、乾いた音。"),
    item("fang_wood", "fang", "junk", "削った木片", "00010", "頑張って尖らせた。それだけ。"),
    item("fang_stone", "fang", "junk", "石を削った牙", "01010", "重い。噛むと石の音がする。"),
    item("fang_fake", "fang", "junk", "光る模造牙", "10001", "屋台の玩具。光と、安っぽい魔力。"),
    item("fang_heavy", "fang", "junk", "鉛入りの骨", "11100", "見た目も重さも匂いも牙。中身は鉛。"),
    item("fang_almost", "fang", "rare", "魔獣の乳歯", "10111", "重さだけ子供の歯。他は十分に魔獣。"),
    item("fang_treat", "fang", "special", "味のついた大骨", "10110", "犬が磨いた。見た目・匂い・硬さが揃う。"),

    item("scale_real", "scale", "real", "竜の鱗片", "11111", "縁が熱い。防具課が黙って受け取るやつ。"),
    item("scale_fish", "scale", "junk", "干からびた魚の鱗", "10100", "乾いた魚の匂い。光だけは鱗。"),
    item("scale_tin", "scale", "junk", "ブリキのかけら", "11010", "叩くと高い音。見た目と重さと硬さは及第。"),
    item("scale_paint", "scale", "junk", "剥がれた塗膜", "10000", "盾の塗装。鱗に見える角度がある。"),
    item("scale_slate", "scale", "junk", "薄い石片", "01010", "層になって剥がれた石。硬い。"),
    item("scale_film", "scale", "junk", "光るフィルム", "10001", "誰かの実験残骸。きらきらして痺れる。"),
    item("scale_salt", "scale", "junk", "塩の結晶片", "00110", "辛い匂いと、結晶の硬さ。"),
    item("scale_almost", "scale", "rare", "煤けた鱗もどき", "11110", "魔力はない。物理四種は竜のふりができる。"),

    item("shroom_real", "shroom", "real", "闇キノコ", "11111", "切ると紫の汁。厨房が手套で受け取る。"),
    item("shroom_shii", "shroom", "junk", "普通のシイタケ", "01110", "美味しい方向に間違っている。"),
    item("shroom_sponge", "shroom", "junk", "湿ったスポンジ", "10000", "傘に見える。絞ると水が出る。"),
    item("shroom_apple", "shroom", "junk", "腐ったリンゴ", "00100", "甘い腐敗。傘ではない。"),
    item("shroom_bread", "shroom", "junk", "カビたパン", "00110", "匂いと硬さだけ、放置の才能。"),
    item("shroom_glow", "shroom", "junk", "夜光キノコもどき", "10001", "塗料で光らせた何か。"),
    item("shroom_cap", "shroom", "junk", "ずっしりした笠", "01001", "重く、微かに痺れる。正体不明。"),
    item("shroom_almost", "shroom", "rare", "鉢植えの闇キノコ", "10111", "重さだけ市販。他はかなり闇。"),

    item("crystal_real", "crystal", "real", "濁り魔晶", "11111", "濁っていても炉は唸る。正規の燃料。"),
    item("crystal_glass", "crystal", "junk", "ガラス片", "10010", "光る。硬い。魔力はゼロ。"),
    item("crystal_salt", "crystal", "junk", "塩の塊", "01110", "重い結晶。塩辛い。"),
    item("crystal_bead", "crystal", "junk", "ビー玉", "11000", "子供が捨てた宝。"),
    item("crystal_paint", "crystal", "junk", "夜光塗料の塊", "10001", "光と魔力風味。指が緑になる。"),
    item("crystal_quartz", "crystal", "junk", "ただの石英", "00010", "綺麗ですらない。ただ硬い。"),
    item("crystal_dust", "crystal", "junk", "魔砂", "00101", "匂いと魔力が、砂に張り付いている。"),
    item("crystal_almost", "crystal", "rare", "曇った水晶", "11011", "匂いだけが、ただの石けん。"),
  ];

  const ITEMS = {};
  ITEM_LIST.forEach((it) => {
    ITEMS[it.id] = it;
  });

  const TOOLS = {
    paint: { id: "paint", name: "怪しいペンキ", price: 40, set: "look", break: ["smell"], minDay: 1, blurb: "見た目を塗る。塗料の臭いが移る。" },
    lead: { id: "lead", name: "鉛の詰め物", price: 40, set: "weight", break: ["hardness"], minDay: 1, blurb: "重くなる。中が脆くなる。" },
    perfume: { id: "perfume", name: "激臭カバー香料", price: 40, set: "smell", break: ["look"], minDay: 1, blurb: "匂いを本物側へ。ツヤが死ぬ。" },
    hardener: { id: "hardener", name: "安物カチカチ剤", price: 40, set: "hardness", break: ["weight"], minDay: 1, blurb: "歯が立たなくなる。そのぶん軽い。" },
    ink: { id: "ink", name: "煤と墨", price: 30, set: "look", break: ["magic"], minDay: 2, blurb: "黒く見せる。魔力が逃げる。" },
    dryer: { id: "dryer", name: "灰の乾燥剤", price: 35, set: "smell", break: ["magic"], minDay: 2, blurb: "カビ臭さを消すと、魔素も飛ぶ。" },
    slime: { id: "slime", name: "スライム粘液", price: 55, set: "magic", break: ["hardness", "smell"], minDay: 3, blurb: "ビリビリする。柔らかく、生臭くなる。" },
    filings: { id: "filings", name: "魔石の削りカス", price: 70, set: "magic", break: ["look"], minDay: 4, blurb: "魔力は乗る。見た目が濁る。" },
    coat: { id: "coat", name: "高級・無臭コーティング", price: 120, set: "CHOOSE", break: [], minDay: 6, blurb: "好きな印を一つ。副作用なし。切り札。" },
  };

  const INSPECTORS = [
    { id: "guzu", name: "グズ蔵", title: "適当ゴブリン", tier: "low", axes: ["look"], greedy: true, line: "光ってればヨシ！ 中身は知らん。", pass: ["うん、黒い。合格。", "見た目は仕事してる。"], fail: ["なんか違う。差し戻せ。", "光沢が嘘をついてる。"] },
    { id: "gori", name: "ゴリ夫", title: "脳筋ゴブリン", tier: "low", axes: ["weight"], greedy: false, line: "重けりゃ正義。軽いのは嘘。", pass: ["重っ！ 合格だ。", "腕が喜んでる。通せ。"], fail: ["軽っ。ふざけんな。", "これは空気だ。没収。"] },
    { id: "hana", name: "ハナオ", title: "鼻デカゴブリン", tier: "low", axes: ["smell"], greedy: false, line: "くんくん。匂いが正しければ通す。", pass: ["……本物の匂いだ。", "鼻が納得した。"], fail: ["くさっ。違う。", "この匂いは休みの日の匂いだ。"] },
    { id: "kami", name: "カミツキ", title: "噛みつきゴブリン", tier: "low", axes: ["hardness"], greedy: false, line: "噛む。歯が折れなきゃ合格。", pass: ["ガリッ。合格。", "歯ごたえ、合格。"], fail: ["グニャ。不合格。", "歯が悲しんでる。"] },
    { id: "poya", name: "ポヤ吉", title: "魔力見習い", tier: "low", axes: ["magic"], greedy: true, minDay: 3, line: "ビリビリすれば合格。理屈は明日考える。", pass: ["痺れた！ 合格！", "魔力がした。たぶん。"], fail: ["無味。魔力がしない。", "ただの物だ。通せない。"] },
    { id: "pika", name: "ピカ", title: "魔力オタク", tier: "mid", axes: ["magic", "look"], minDay: 5, line: "輝きと魔素。両方ないとロマンがない。", pass: ["美しい……通しちゃう。", "光と魔素が喧嘩してない。"], fail: ["どちらかが死んでる。", "ロマン不足。差し戻し。"] },
    { id: "kirei", name: "キレイ", title: "神経質ゴブリン", tier: "mid", axes: ["look", "smell"], minDay: 4, line: "シミと臭い。両方ないこと。あること。正しい方で。", pass: ["清潔……ではなく正規の汚れだ。", "色も匂いも規定内。"], fail: ["生理的に無理。", "どちらかが偽物の顔してる。"] },
    { id: "bon", name: "ボン", title: "算数が弱い", tier: "mid", axes: ["look"], countSlack: true, minDay: 6, line: "1、2……たくさん！ 見る場所はその日の気分。", hint: "必要数より1個少なくても、数え間違えて通す。見る印は当日決まる。", pass: ["たくさんだ。合格！", "数えた。たぶん合ってる。"], fail: ["これは違う。数は合ってても中身が違う。", "うん、ダメ。"] },
    { id: "gonzo", name: "ゴンゾ", title: "味見係", tier: "mid", axes: ["smell", "hardness"], minDay: 6, line: "あむ。風味と歯ごたえで判断する。", pass: ["味が仕事してる。", "この硬さ、好き。"], fail: ["まずい方向に嘘。", "歯ごたえがサボってる。"] },
    { id: "tenbin", name: "マジメ", title: "天秤持ち", tier: "mid", axes: ["weight", "hardness"], minDay: 5, line: "数値は嘘をつかない。俺はたまに嘘をつくが、今日はつかない。", pass: ["数値、一致。", "重さと硬さは正直だ。"], fail: ["数字が泣いてる。", "どちらかが水増しだ。"] },
    { id: "yoi", name: "ヨイショ", title: "酔っ払い", tier: "mid", axes: ["look", "smell"], drunk: 0.4, minDay: 7, line: "本日の検品はいい感じ。たまに目が回る。", hint: "不合格でも、たまに見落とす。", pass: ["いい感じ。ハンコ。", "合格……だった気がする。"], fail: ["さすがにこれは違う。", "酒の席でもこれは通せない。"] },
    { id: "wairo", name: "ワイロ", title: "袖の下ゴブリン", tier: "mid", axes: ["look", "hardness"], greedy: true, minDay: 5, line: "検査は厳しい。財布は別口だ。", hint: "30G渡すと、検査項目が一つ減る。", pass: ["規定どおり。残念なくらい正しい。", "金は不要だ。今日は。"], fail: ["規定違反。袖を通っても無駄。", "これは金でも埋まらん。一つは埋まるけど。"] },
    { id: "lizard", name: "サザ", title: "グルメなリザードマン", tier: "elite", axes: ["smell", "hardness", "magic"], elite: true, line: "見た目なんぞ飾り。重さも飾り。味と魔力と歯ごたえ。", hint: "見た目と重さは見ない。", pass: ["ふう。悪くない。", "舌が黙った。合格だ。"], fail: ["飾りだけで中身がない。", "これは料理ですらない。"] },
    { id: "orc", name: "グロック", title: "眼鏡のオーク", tier: "elite", axes: ["look", "weight", "smell", "hardness"], elite: true, line: "魔力は専門外だ。物理は通さん。", hint: "魔力は見ない。物理四種を見る。", pass: ["物理は一致。通せ。", "眼鏡が納得した。珍しい。"], fail: ["物理が一件不一致。", "魔力で誤魔化すな。見てないが、他がダメだ。"] },
    { id: "dullahan", name: "カロン", title: "真面目なデュラハン", tier: "elite", axes: ["look", "smell", "magic"], elite: true, fullCheck: 0.45, line: "首を落とす前に、品を落とすな。", hint: "見た目・匂い・魔力が本命。低確率で、全項目を捲る。", pass: ["……合格だ。今日は。", "首が頷いた。回せ。"], fail: ["偽れ。鉱山送りの名簿はこちらだ。", "不一致。話は終わりだ。"] },
    { id: "shira", name: "シラ", title: "闇エルフ監査", tier: "elite", axes: ["look", "weight", "smell", "hardness", "magic"], elite: true, line: "全部見る。逃げるなら、もう遅い。", hint: "五種すべて。緊急監査。", pass: ["……驚いた。本物だ。", "穴がない。通せ。"], fail: ["穴だらけだ。終わりにしよう。", "ゴブリンの冗談はここまでだ。"] },
  ];

  const AREAS = [
    { id: "scrap", name: "鉱滓のゴミ山", cat: "ore", ap: 1, tier: "safe", minDay: 1, blurb: "鍛冶課が捨てた失敗作。本物は混ざらない。依頼があると、その印に近い物が混ざりやすい。", injury: [0, 0.05, 0.16], stink: [0.04, 0.12, 0.28], event: [0.1, 0.18, 0.28], real: [0, 0, 0], rare: [0, 0.05, 0.1], fluff: ["ススが靴に入る。", "誰かの失敗作が鳴る。", "まだ温かい鉄がある。"] },
    { id: "alley", name: "裏路地", cat: "mixed", ap: 1, tier: "safe", minDay: 1, blurb: "何でも落ちている。良いものほど話がややこしい。", injury: [0.04, 0.12, 0.22], stink: [0.06, 0.14, 0.24], event: [0.36, 0.5, 0.62], real: [0, 0, 0.05], rare: [0.03, 0.07, 0.12], fluff: ["誰かの洗濯物が牙に見える。", "路地が息をしている。", "猫とゴブリンが同じ目で見てくる。"] },
    { id: "swamp", name: "捨て薬草の沼", cat: "herb", ap: 1, tier: "safe", minDay: 1, blurb: "医療班の廃棄畑。長くいると体に残る。依頼中は、見られている印に寄る。", injury: [0.04, 0.1, 0.2], stink: [0.22, 0.4, 0.6], event: [0.1, 0.18, 0.28], real: [0, 0, 0.06], rare: [0, 0.06, 0.12], fluff: ["靴が一度、沼の意見を聞く。", "赤い汁か、ただの泥か。", "蛙が検品官みたいな顔をする。"] },
    { id: "butch", name: "屠畜場の裏", cat: "fang", ap: 1, tier: "safe", minDay: 1, blurb: "牙と骨と、それ以外。依頼の見方に近いものが、上の方に出る。", injury: [0.05, 0.12, 0.22], stink: [0.12, 0.22, 0.36], event: [0.1, 0.18, 0.3], real: [0, 0.02, 0.06], rare: [0.02, 0.08, 0.14], fluff: ["蠅が勤務中。", "骨が山になっている。", "誰かが『これ牙？』と聞いてくる。"] },
    { id: "mine", name: "廃坑アカサビ", cat: "ore", ap: 2, tier: "danger", minDay: 1, blurb: "本物の魔鉄が残る。天井の機嫌は悪い。", injury: [0.2, 0.34, 0.52], stink: [0.02, 0.06, 0.12], event: [0.14, 0.22, 0.3], real: [0.18, 0.3, 0.42], rare: [0.12, 0.2, 0.3], fluff: ["坑道が名前を呼ぶ。気のせいだ。", "錆の味がする。", "ツルハシの幽霊が働いている。"] },
    { id: "forest", name: "血濡れの森", cat: "herb", also: "fang", ap: 2, tier: "danger", minDay: 1, blurb: "薬草と牙が、同じ根元で待っている。", injury: [0.18, 0.32, 0.48], stink: [0.08, 0.16, 0.26], event: [0.16, 0.26, 0.34], real: [0.16, 0.28, 0.4], rare: [0.1, 0.18, 0.26], fluff: ["木が血の色をしている。", "獣道が、今日は親切。", "遠くで討伐係が数を間違えている。"] },
    { id: "field", name: "古戦場", cat: "fang", ap: 2, tier: "danger", minDay: 4, blurb: "折れた武器と、折れなかった牙。", injury: [0.16, 0.3, 0.46], stink: [0.05, 0.1, 0.18], event: [0.2, 0.3, 0.4], real: [0.14, 0.26, 0.36], rare: [0.12, 0.2, 0.28], fluff: ["旗がまだ主張している。", "泥の下で金属が鳴る。", "勝ち負けはもう匂いだけ。"] },
    { id: "nest", name: "竜の巣の残り火", cat: "scale", ap: 2, tier: "danger", minDay: 5, blurb: "竜はいない。熱と鱗だけが残務している。", injury: [0.18, 0.32, 0.5], stink: [0.04, 0.1, 0.16], event: [0.16, 0.24, 0.32], real: [0.15, 0.26, 0.38], rare: [0.12, 0.2, 0.28], fluff: ["灰が金に見える。", "靴底が少し焼ける。", "鱗が、まだこちらを値踏みする。"] },
    { id: "culvert", name: "胞子暗渠", cat: "shroom", ap: 1, tier: "safe", minDay: 6, blurb: "街の下。キノコが都市計画をしている。", injury: [0.08, 0.16, 0.28], stink: [0.22, 0.4, 0.58], event: [0.2, 0.3, 0.4], real: [0, 0.04, 0.1], rare: [0.04, 0.1, 0.16], fluff: ["胞子が履歴書みたいに舞う。", "暗渠が甘い。", "誰かの靴が栽培床になっている。"] },
    { id: "cave", name: "濁り魔晶の穴", cat: "crystal", ap: 2, tier: "danger", minDay: 7, blurb: "光る石と、光るだけの石。", injury: [0.16, 0.3, 0.46], stink: [0, 0.04, 0.08], event: [0.14, 0.22, 0.3], real: [0.16, 0.28, 0.4], rare: [0.12, 0.2, 0.28], fluff: ["壁が脈を打つ。", "ビー玉を踏んで滑る。", "魔力が、安い香料みたいに漂う。"] },
    { id: "warehouse", name: "呪われた倉庫", cat: "mixed", ap: 2, tier: "danger", minDay: 9, blurb: "ラベルが嘘をつく倉庫。稀に、嘘が上手い。", injury: [0.14, 0.26, 0.4], stink: [0.1, 0.18, 0.3], event: [0.28, 0.4, 0.52], real: [0.08, 0.14, 0.22], rare: [0.16, 0.26, 0.36], fluff: ["箱が自分で開く。", "伝票の日付が明日。", "呪いというより、雑な管理。"] },
    { id: "market", name: "夜の闇市・裏口", cat: "shop", ap: 1, tier: "town", minDay: 2, blurb: "金を出せば、狙いのゴミが買える。怪我はない。", injury: [0, 0, 0], stink: [0, 0, 0], event: [0, 0, 0], real: [0, 0, 0], rare: [0, 0, 0], fluff: [] },
  ];

  const EVENTS = [
    {
      id: "dog",
      weight: 3,
      title: "野良犬が骨をくわえている",
      text: "白くて立派だ。犬は、渡す気があるのか値踏みしている。",
      choices: [
        { label: "追いかける", detail: "牙っぽいものが落ちる。噛まれることもある。", effects: { itemPool: "fang", injuryChance: 0.45 }, log: "犬を追い、何かを拾った。" },
        { label: "無視する", detail: "今日は骨より指が大事。", effects: {}, log: "犬と目が合ったまま、別れた。" },
        { label: "肉を買う（18G）", detail: "磨かれた大骨を譲ってくれる。", effects: { gold: -18, item: "fang_treat" }, log: "犬が満足して、骨を置いていった。" },
      ],
    },
    {
      id: "pit",
      weight: 2,
      title: "板の下が空洞",
      text: "足もとが鳴った。下りれば何かありそうで、上りはもう半分遅い。",
      choices: [
        { label: "下りる", detail: "良いゴミか、捻挫か。", effects: { rare: true, itemPool: "any", injuryChance: 0.55 }, log: "穴の底を漁った。" },
        { label: "引き返す", detail: "今日の収穫はこの緊張だけ。", effects: {}, log: "穴に挨拶だけして戻った。" },
        { label: "石を落とす", detail: "中身の音で判断する。たまに割れる。", effects: { itemPool: "any", injuryChance: 0.15 }, log: "音を聞いて、落ちていたものを拾った。" },
      ],
    },
    {
      id: "merchant",
      weight: 2,
      title: "コートの行商人",
      text: "「本物は高い。嘘の上手い物は、ちょっと安い。」笑顔だけ正規品。",
      choices: [
        { label: "40Gで上物を買う", detail: "そのカテゴリの、かなり良いゴミ。", effects: { gold: -40, rare: true, itemPool: "any" }, log: "行商人が『友達価格』と言った。嘘だ。" },
        { label: "話だけ聞く", detail: "街の空気が少し読める。", effects: { suspicion: -3 }, log: "行商人が、前線の不満を教えてくれた。" },
        { label: "追い返す", detail: "たまに、置き土産の道具。", effects: { toolChance: "paint" }, log: "行商人は肩をすくめ、何かを落としていった。" },
      ],
    },
    {
      id: "shelf",
      weight: 2,
      title: "崩れかけの棚",
      text: "納品箱の残骸。上段は安全、下段は欲。",
      choices: [
        { label: "下まで漁る", detail: "二つ入るかも。棚も入ってくる。", effects: { itemPool: "any", itemPool2: true, injuryChance: 0.4 }, log: "棚が意見して、それでも拾った。" },
        { label: "上だけ取る", detail: "無難なゴミが一つ。", effects: { itemPool: "any" }, log: "届く範囲だけ、大人の選択。" },
        { label: "触らない", detail: "指を温存する。", effects: {}, log: "棚は明日もそこにある。たぶん。" },
      ],
    },
    {
      id: "senpai",
      weight: 2,
      title: "先輩ゴブリンの忠告",
      text: "「いいか新顔。見るやつだけ騙せ。ただし同じ課にゴミを送り続けるな。」",
      choices: [
        { label: "耳を貸す", detail: "警戒の扱いを、もう一度腹に落とす。", effects: { suspicion: -2 }, log: "先輩の話は、半分しか新しくなかった。半分は大事だった。" },
        { label: "酒をおごる（20G）", detail: "道具を一つ、膝の上に置いていく。", effects: { gold: -20, toolChance: "hardener" }, log: "先輩は『借りだ』と言って、返さない顔をした。" },
        { label: "無視する", detail: "先輩の機嫌が、街の噂に混ざる。", effects: { suspicion: 3 }, log: "背中に、短い悪態が貼り付いた。" },
      ],
    },
    {
      id: "glow",
      weight: 2,
      title: "光るキノコ",
      text: "暗がりで自分から目立っている。賢いのか、馬鹿なのか。",
      choices: [
        { label: "摘む", detail: "闇キノコ枠の何か。", effects: { itemPool: "shroom" }, log: "光を、袋の中で消した。" },
        { label: "一口かじる", detail: "行動力が戻るか、匂いが残るか。", effects: { ap: 1, stinkChance: 0.5 }, log: "味は、後悔の隣。" },
        { label: "踏んで通る", detail: "何事もなかったことになる。", effects: {}, log: "光を踏んでも、世界は怒らなかった。" },
      ],
    },
    {
      id: "guard",
      weight: 2,
      title: "巡回のオーク兵",
      text: "「その袋、中身は仕事か、それとも仕事のふりか。」",
      choices: [
        { label: "25Gを渡す", detail: "見て見ぬふりと、床の落とし物。", effects: { gold: -25, itemPool: "any" }, log: "兵は咳払いで取引を終えた。" },
        { label: "堂々と通る", detail: "噂が動く。良い方か悪い方か。", effects: { suspicionSwing: true }, log: "堂々とした。結果は街が決めた。" },
        { label: "物陰に隠れる", detail: "見つかると、袋から何かが消える。", effects: { hideRisk: true }, log: "息を殺した。" },
      ],
    },
    {
      id: "child",
      weight: 2,
      title: "泣いている見習い",
      text: "「納品、間違えちゃった。これ、いらない。」手には微妙な品。",
      choices: [
        { label: "受け取って頭を撫でる", detail: "ゴミ一つと、少し良い噂。", effects: { itemPool: "any", suspicion: -6 }, log: "見習いは鼻をすすって走っていった。" },
        { label: "一緒に探す", detail: "もう一つ、床から出る。", effects: { itemPool: "any", itemPool2: true }, log: "二人分の手で、床をなでた。" },
        { label: "追い返す", detail: "良い物を置いていくが、噂は荒れる。", effects: { rare: true, itemPool: "any", suspicion: 6 }, log: "見習いの足音が、少し大きくなった。" },
      ],
    },
    {
      id: "misfire",
      weight: 1,
      title: "失敗した魔法の瓶",
      text: "コルクが甘く、中身がこちらを見ている。",
      choices: [
        { label: "袋の品にかける", detail: "所持品一つの印が、勝手に入れ替わる。", effects: { scramble: true }, log: "瓶が仕事をした。依頼書は見ていない。" },
        { label: "粘液として回収", detail: "スライム粘液になる。服は犠牲。", effects: { tool: "slime", stink: true }, log: "瓶の残りを、道具棚の方へ捩じ込んだ。" },
        { label: "距離を取る", detail: "今日は魔法に勝たせない。", effects: {}, log: "瓶は誰か別の馬鹿を待っている。" },
      ],
    },
    {
      id: "wallet",
      weight: 2,
      title: "泥の中の財布",
      text: "記名はない。ないのが、逆にうるさい。",
      choices: [
        { label: "ギルドに届ける", detail: "少ない礼と、良い噂。", effects: { gold: 12, suspicion: -8 }, log: "親方が『珍しいな』と二度言った。" },
        { label: "中身だけいただく", detail: "40G。噂は確実に太る。", effects: { gold: 40, suspicion: 10 }, log: "財布は泥に戻し、中身は戻さなかった。" },
        { label: "半分だけ", detail: "18Gと、中途半端な良心。", effects: { gold: 18, suspicion: 4 }, log: "半分は誰かの明日、半分は今日の宿。" },
      ],
    },
    {
      id: "slimepit",
      weight: 2,
      title: "悪臭のスライム",
      text: "通路の真ん中で、社会の邪魔をしている。",
      choices: [
        { label: "粘液を瓶に", detail: "道具になる。あなたも匂う。", effects: { tool: "slime", stink: true }, log: "スライムは小さくなって、機嫌が良さそうだった。" },
        { label: "突っつく", detail: "稀な品を吐く。こちらもダメージ。", effects: { rare: true, itemPool: "any", injury: 1 }, log: "スライムが、怒りの代わりに品を吐いた。" },
        { label: "遠回り", detail: "時間だけ損する。怪我はしない。", effects: {}, log: "スライムの領土を承認した。" },
      ],
    },
    {
      id: "note",
      weight: 1,
      title: "焦げた伝票",
      text: "『血紅草、規格外を混ぜるな。次は首が来る』。日付が近い。",
      choices: [
        { label: "読んで覚える", detail: "監査の話が、腹に残る。", effects: { suspicion: -2, tip: "伝票の警告：血紅草の規格外は、すぐ監査に届く。" }, log: "伝票を、手帳の臭うページに挟んだ。" },
        { label: "屑屋に売る（30G）", detail: "情報を金に変える。", effects: { gold: 30 }, log: "屑屋は文字が読めないふりをして、高く買った。" },
        { label: "燃やす", detail: "今夜の宿が少し安くなる暖かさ。", effects: { lodgeOff: 15 }, log: "警告を燃料にした。火は気持ちよかった。" },
      ],
    },
    {
      id: "pond",
      weight: 2,
      title: "鏡みたいな水たまり",
      text: "顔が、いつもより悪人に見える。水の底は光っている。",
      choices: [
        { label: "顔を洗う", detail: "悪臭が落ちる。", effects: { clearStink: true }, log: "水面の自分が、少しだけ就職した顔になった。" },
        { label: "底を探る", detail: "魔晶っぽいもの。足が冷える、たまに痛い。", effects: { itemPool: "crystal", injuryChance: 0.35 }, log: "肘まで入れて、光る何かを掴んだ。" },
        { label: "石を投げる", detail: "気分だけ整う。", effects: {}, log: "波紋が、検品印みたいに広がった。" },
      ],
    },
    {
      id: "soldier",
      weight: 1,
      title: "本物を落とした兵士",
      text: "「拾え。届けるなら届けろ。俺は腕がもう片方で忙しい。」正規品の匂いがする。",
      choices: [
        { label: "ちゃんと届ける", detail: "品は手に残らない。噂は綺麗になる。", effects: { suspicion: -10 }, log: "兵士は頷きもしなかった。それが信頼だった。" },
        { label: "袋に入れる", detail: "本物が一つ。街はそれを知る。", effects: { realCat: "any", suspicion: 12 }, log: "本物の重さが、袋と良心の両方に乗った。" },
        { label: "礼だけもらう", detail: "20G。兵士は疑問を後回しにした。", effects: { gold: 20, suspicion: 3 }, log: "『酒でも飲め』。酒にはならなかった。" },
      ],
    },
    {
      id: "box",
      weight: 1,
      title: "医療班の廃棄箱",
      text: "赤ペンで『規格外』。束ね方が、妙に丁寧。",
      choices: [
        { label: "束を抜く", detail: "見た目・重さ・匂いが揃った代用草。", effects: { item: "herb_bundle" }, log: "規格外のわりに、仕事が綺麗だった。" },
        { label: "バラで漁る", detail: "普通の薬草ゴミ。", effects: { itemPool: "herb" }, log: "丁寧さは捨てて、量を取った。" },
        { label: "蓋を戻す", detail: "医療班の機嫌を買ったことになる。", effects: { suspicion: -4 }, log: "箱を、見なかったことにした。" },
      ],
    },
    {
      id: "intel",
      weight: 1,
      title: "夜の情報屋",
      text: "「監査の日程はもう出てる。金を出すなら、余計な一言を足す。」",
      choices: [
        { label: "30Gでヒント", detail: "次の視察の見方が、もう一度腹に入る。", effects: { gold: -30, tip: "情報屋：サザは味と魔力、グロックは物理、カロンはたまに全部。" }, log: "情報は高かった。的は外していない。" },
        { label: "偽情報を流す（話だけ）", detail: "噂が少し散る。", effects: { suspicion: -5 }, log: "情報屋が、別の課の悪口を拡散してくれた。" },
        { label: "素通り", detail: "金も情報も動かない。", effects: {}, log: "情報屋は次の馬鹿を待った。" },
      ],
    },
  ];

  const RUMORS = {
    calm: [
      "今日は平穏。魔鉄の質なんて、誰も気にしていない。",
      "兵士は飯の話をしている。剣の話はしていない。",
      "ギルドの廊下で、誰かが居眠りしている。",
    ],
    low: [
      "兵士が『剣、すぐ折れんか？』とボヤいている。",
      "前線から、規格の苦情が葉書で届いたらしい。",
      "下っ端が、納品箱の蓋を二度開けるようになった。",
    ],
    mid: [
      "ギルド長が机を叩いている。下っ端の目が一つ増えた。",
      "『ゴミを送るな』という回覧が、回覧されずに貼ってある。",
      "検査官の椅子が、今日は少し高い。",
    ],
    high: [
      "監査官が荷物を開けて回っている、と路地が言っている。",
      "首のない鎧が、宿の名簿を見ていたらしい。",
      "もう噂ではない。足音が、階段の数と一致している。",
    ],
  };

  const MORNING = {
    1: {
      title: "着任の朝",
      body: [
        "親方ゴブゾウが、帳簿ではなく靴を投げてよこした。",
        "「ここは魔王軍・泥靴亭支部。検品はゴブリン任せだ。担当が見てる印だけ緑なら通る。見てない印は、ゴミのままでいい。」",
        "「本物ばかり掘ると治療費で死ぬ。通ったゴミは前線でバレて、そのうち監査が来る。15日、首のないやつが来る。それまで宿代100Gを毎日置いて生き残れ。」",
        "作業台は3日目まで借りられる。ペンキと鉛が、前の担当の置き忘れとして机にある。",
      ],
    },
    2: {
      title: "噛む担当",
      body: [
        "廊下でカミツキが誰かの納品を噛んでいる。歯が折れなかったものだけ、ハンコが押される。",
        "裏路地は事件が多い。深追いするほど、良いゴミと悪い怪我が同じ袋に入る。",
      ],
    },
    3: {
      title: "魔力という逃げ道",
      body: [
        "見習いのポヤ吉が配属された。見るのは魔力だけ。理屈は明日考えるらしい。",
        "借り物の作業台は今日まで。親方は明日、脚を抱えて持って帰る。",
      ],
    },
    4: {
      title: "作業台、返却",
      body: [
        "机の上から作業台が消えている。親方の置き手紙：『買えんなら指で塗れ。指は規格外だ。』",
        "神経質な担当が増えてきた。一つの印だけ合わせても、もう一個見られる。",
      ],
    },
    5: {
      title: "鱗の噂",
      body: [
        "防具課が竜の巣の残り火を開放した。竜はいない。請求書だけ熱い。",
        "夜の店に、副作用のない高い薬が出ることがある。まだ先の話だ。",
      ],
    },
    6: {
      title: "数えるのが遅い日",
      body: [
        "ボンは本数をよく間違える。1個少なくても『たくさん』で通す日がある。見る印は気分だ。",
        "あと2日で、リザードマンのサザが視察に来る。牙を味見する。見るのは匂い・硬さ・魔力。見た目と重さは飾りだ。",
      ],
    },
    7: {
      title: "視察の前日",
      body: [
        "サザは明日、牙を食べに来る。見た目が立派でも、匂いと硬さと魔力が欠ければ吐き出す。",
        "魔晶の穴も開いた。光るものと、光るだけのものを、指で覚えろ。",
      ],
    },
    8: {
      title: "舌の視察",
      body: [
        "サザが食堂ではなく検品机に座っている。今日の目玉依頼は牙だ。避けてもいい。避けた分だけ、街はあなたを覚える。",
        "他の仕事も掲示板に残してある。宿代は、避けても請求される。",
      ],
    },
    9: {
      title: "倉庫が開いた",
      body: [
        "呪われた倉庫の鍵が、呪いではなく紛失から戻ってきた。ラベルは信用するな。",
        "同じ課にゴミを通し続けると、報酬を値切られる。本物を混ぜるか、別の課で息を継げ。",
      ],
    },
    10: {
      title: "眼鏡の予告",
      body: [
        "あと2日、オークのグロックが来る。魔力は専門外。見るのは見た目・重さ・匂い・硬さの四つ。",
        "磨き込んだ偽魔鉄や、煤けた鱗は、この日のために存在する。無ければ、コーティングを二度。",
      ],
    },
    11: {
      title: "物理の前夜",
      body: [
        "明日、魔鉄が物理で割れる。魔力で誤魔化した石は、グロックの前ではただの石だ。",
        "坑道の深追いが、いちばん正直な準備になる。治療費と相談しろ。",
      ],
    },
    12: {
      title: "眼鏡の監査",
      body: [
        "グロックが自分の椅子を持参した。魔鉄の依頼が、今日の本丸。",
        "避けても宿代は来る。監査を避けた噂は、本監査の日に残る。",
      ],
    },
    13: {
      title: "首の噂",
      body: [
        "あと2日でデュラハンのカロンが来る。本命は血紅草。見るのは見た目・匂い・魔力。",
        "たまに、見ていない項目まで捲る。その時に通るのは、ほぼ本物だけだ。",
      ],
    },
    14: {
      title: "最後の仕込み",
      body: [
        "明日、首が来る。血のついた魔草は本命の三つを通るが、全項目を捲られたら割れる。",
        "密輸の本物は高い。高いのが、明日は安い。",
      ],
    },
    15: {
      title: "本監査",
      body: [
        "カロンが、脇に自分の頭を抱えて立っている。血紅草の箱が、すでに机の中央にある。",
        "この依頼を避けても朝は来る。避けた罰金は、監査より静かに財布を殺す。生き延びたら、一区切りだ。",
      ],
    },
  };

  const CONFIG = {
    version: 1,
    startGold: 180,
    lodging: 100,
    stinkFee: 25,
    startAp: 5,
    startBag: 6,
    winDay: 15,
    rentalUntil: 3,
    heal: [0, 45, 80],
    bribeShop: 80,
    bribeShopSus: 18,
    sleeve: 30,
    fineBase: 40,
    fineEach: 18,
    eliteFineBase: 55,
    eliteFineEach: 16,
    abandonFine: 20,
    dodgeAuditFine: 90,
    realPrice: 110,
    tonicPrice: 60,
    bagPrice: [0, 150, 240],
    bagSize: [6, 8, 10],
  };

  root.GGData = {
    AXES,
    AXIS,
    CATS,
    ITEMS,
    ITEM_LIST,
    TOOLS,
    INSPECTORS,
    AREAS,
    EVENTS,
    RUMORS,
    MORNING,
    CONFIG,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
