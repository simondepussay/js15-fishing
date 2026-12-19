// 魚データ（海ごとに12種類）と抽選用配列
// rarity: COMMON / UNCOMMON / RARE / LEGENDARY（ゲーム内の分類）

const RARITY = {
  COMMON:    { label: "COMMON",    ja: "よく釣れる",   stars: 1, weight: 8, color: "#5BC7CD" },
  UNCOMMON:  { label: "UNCOMMON",  ja: "ときどき",     stars: 2, weight: 4, color: "#2F9E6E" },
  RARE:      { label: "RARE",      ja: "めずらしい",   stars: 3, weight: 2, color: "#2354A5" },
  LEGENDARY: { label: "LEGENDARY", ja: "まぼろし",     stars: 4, weight: 1, color: "#C2185B" },
};

// art: イラストの形と色（ui.js の fishSVG が使う）
const fishData = [
  {
    id: "maaji", no: 1, name: "マアジ", latin: "Trachurus japonicus", rarity: "COMMON",
    value: 120, size: [15, 40],
    taxonomy: "スズキ目 アジ科 マアジ属",
    habitat: "沿岸から沖合の中層〜底層。群れで回遊する。",
    distribution: "北海道南部〜九州、朝鮮半島、東シナ海。",
    diet: "動物プランクトン、小型の甲殻類、小魚。",
    ecology: "体の側面に「ぜいご（稜鱗）」と呼ばれる硬いうろこが並ぶ。回遊する群れと、岩礁に居つく群れがいる。",
    art: { shape: "torpedo", top: "#6E8C96", belly: "#E8EEF0", fin: "#C9B45A", tail: "fork", mark: "scute" },
  },
  {
    id: "maiwashi", no: 2, name: "マイワシ", latin: "Sardinops melanostictus", rarity: "COMMON",
    value: 80, size: [10, 25],
    taxonomy: "ニシン目 ニシン科 マイワシ属",
    habitat: "沿岸の表層。大きな群れをつくって回遊する。",
    distribution: "日本列島周辺、北西太平洋。",
    diet: "植物プランクトン、動物プランクトン。",
    ecology: "体の側面に黒い点が一列に並ぶ。数十年ごとに資源量が大きく増えたり減ったりすることが知られている。",
    art: { shape: "torpedo", slim: true, top: "#3D6D8F", belly: "#F2F5F7", fin: "#9FB7C4", tail: "fork", mark: "dots" },
  },
  {
    id: "kasago", no: 3, name: "カサゴ", latin: "Sebastiscus marmoratus", rarity: "COMMON",
    value: 200, size: [12, 30],
    taxonomy: "スズキ目 メバル科 カサゴ属",
    habitat: "浅い岩礁や消波ブロックのすき間。あまり移動しない。",
    distribution: "北海道南部〜九州、朝鮮半島、中国沿岸。",
    diet: "エビやカニなどの甲殻類、小魚。",
    ecology: "卵ではなく、おなかの中でふ化させた仔魚を産む（胎生）。岩かげで獲物を待ちぶせする。",
    art: { shape: "rock", top: "#A8432E", belly: "#E9B89A", fin: "#B5533B", tail: "round", mark: "mottle" },
  },
  {
    id: "mahaze", no: 4, name: "マハゼ", latin: "Acanthogobius flavimanus", rarity: "COMMON",
    value: 90, size: [8, 25],
    taxonomy: "スズキ目 ハゼ科 マハゼ属",
    habitat: "内湾や河口の砂泥底。汽水域にも多い。",
    distribution: "北海道〜九州、朝鮮半島、中国沿岸。",
    diet: "ゴカイ類、小型の甲殻類など底にすむ小動物。",
    ecology: "多くは1年で一生を終える。秋の内湾で手軽に釣れる魚として親しまれている。",
    art: { shape: "goby", top: "#9C8E6A", belly: "#EFE8D6", fin: "#B8A983", tail: "round", mark: "mottle" },
  },
  {
    id: "madai", no: 5, name: "マダイ", latin: "Pagrus major", rarity: "UNCOMMON",
    value: 900, size: [25, 100],
    taxonomy: "スズキ目 タイ科 マダイ属",
    habitat: "水深30〜200mほどの岩礁や砂礫底。",
    distribution: "北海道南部〜南シナ海。",
    diet: "甲殻類、貝類、小魚。",
    ecology: "体は赤く、青い小さな斑点がある。寿命が長く、20年以上生きる個体もいる。",
    art: { shape: "deep", top: "#E2546A", belly: "#FBD3D3", fin: "#E87A86", tail: "fork", mark: "bluedots" },
  },
  {
    id: "suzuki", no: 6, name: "スズキ", latin: "Lateolabrax japonicus", rarity: "UNCOMMON",
    value: 700, size: [30, 100],
    taxonomy: "スズキ目 スズキ科 スズキ属",
    habitat: "沿岸の岩礁、内湾、河口。川をさかのぼることもある。",
    distribution: "日本各地、朝鮮半島。",
    diet: "小魚、エビなどの甲殻類。",
    ecology: "成長とともに呼び名が変わる出世魚（セイゴ→フッコ→スズキ）。",
    art: { shape: "torpedo", top: "#5F7380", belly: "#EEF1F2", fin: "#8496A0", tail: "fork", mark: "none" },
  },
  {
    id: "kawahagi", no: 7, name: "カワハギ", latin: "Stephanolepis cirrhifer", rarity: "UNCOMMON",
    value: 600, size: [15, 30],
    taxonomy: "フグ目 カワハギ科 カワハギ属",
    habitat: "岩礁や、岩と砂地がまじる場所。",
    distribution: "北海道以南〜東シナ海。",
    diet: "貝類、ゴカイ類など底にすむ無脊椎動物。",
    ecology: "小さな口で器用に餌をかじり取るため「餌取り名人」と呼ばれる。皮がかたく、手ではがして料理する。",
    art: { shape: "filefish", top: "#B9A27A", belly: "#E8DDC6", fin: "#C8B48C", tail: "round", mark: "mottle" },
  },
  {
    id: "mejina", no: 8, name: "メジナ", latin: "Girella punctata", rarity: "UNCOMMON",
    value: 550, size: [20, 60],
    taxonomy: "スズキ目 メジナ科 メジナ属",
    habitat: "波のあたる磯の岩礁。",
    distribution: "新潟県・房総半島以南〜東シナ海。",
    diet: "海藻と小動物を食べる雑食。",
    ecology: "関西では「グレ」と呼ばれる。磯釣りの代表的な対象魚。",
    art: { shape: "deep", top: "#2F3E4A", belly: "#6B7C88", fin: "#33424E", tail: "fork", mark: "none" },
  },
  {
    id: "hirame", no: 9, name: "ヒラメ", latin: "Paralichthys olivaceus", rarity: "RARE",
    value: 2400, size: [30, 100],
    taxonomy: "カレイ目 ヒラメ科 ヒラメ属",
    habitat: "水深10〜200mほどの砂泥底。",
    distribution: "千島列島〜南シナ海。",
    diet: "小魚、イカ類。",
    ecology: "両目が体の左側にある（「左ヒラメに右カレイ」）。砂に体をうずめて獲物を待ちぶせる。",
    art: { shape: "flat", top: "#8A7A5C", belly: "#EFE9DC", fin: "#9C8C6E", tail: "round", mark: "mottle" },
  },
  {
    id: "katsuo", no: 10, name: "カツオ", latin: "Katsuwonus pelamis", rarity: "RARE",
    value: 1800, size: [40, 100],
    taxonomy: "スズキ目 サバ科 カツオ属",
    habitat: "外洋の表層。高速で回遊する。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "小魚、イカ類、甲殻類。",
    ecology: "黒潮にのって北上する「初ガツオ」と、秋に南下する「戻りガツオ」がよく知られている。腹側に縞模様がある。",
    art: { shape: "tuna", top: "#20406E", belly: "#E6ECF2", fin: "#2A4A78", tail: "lunate", mark: "bellystripes" },
  },
  {
    id: "manbou", no: 11, name: "マンボウ", latin: "Mola mola", rarity: "RARE",
    value: 3200, size: [80, 300],
    taxonomy: "フグ目 マンボウ科 マンボウ属",
    habitat: "外洋の表層〜中層。深く潜ることもある。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "クラゲ類、動物プランクトン、小魚など。",
    ecology: "尾びれがなく「舵びれ」で泳ぐ。海面で横になる姿が見られることがある。",
    art: { shape: "mola", top: "#7F93A3", belly: "#DCE3E8", fin: "#6F8393", tail: "none", mark: "none" },
  },
  {
    id: "ryugu", no: 12, name: "リュウグウノツカイ", latin: "Regalecus glesne", rarity: "LEGENDARY",
    value: 6000, size: [200, 800],
    taxonomy: "アカマンボウ目 リュウグウノツカイ科 リュウグウノツカイ属",
    habitat: "深海の中層（およそ200〜1000m）。",
    distribution: "世界の温帯〜熱帯の海。",
    diet: "オキアミなどの小型甲殻類。",
    ecology: "世界最長の硬骨魚の一つ。赤く長い背びれを持つ。浅い海で見つかることはまれ。",
    art: { shape: "ribbon", top: "#C9D3DB", belly: "#F4F7F9", fin: "#E2443E", tail: "none", mark: "ribbon" },
  },
];

// ここまでの12種類は「港の海」
fishData.forEach((f) => { f.sea = "port"; });

// ---------- 海（お金で開放する） ----------
// 先へ行くほど、魚の色があざやかになる
// 魚の価値は海ごとに約10倍。次の海の値段は、前の海で30〜45匹ほど釣った額
const SEAS = [
  { id: "port",     name: "港の海",   sub: "東京湾",       price: 0,     color: "#5BC7CD" },
  { id: "kuroshio", name: "黒潮の沖", sub: "太平洋の外洋", price: 160000, color: "#2354A5" },
  { id: "sango",    name: "珊瑚の海", sub: "南のサンゴ礁", price: 2400000, color: "#FF7A59" },
  { id: "shinkai",  name: "深海",     sub: "光のとどかない海", price: 32000000, color: "#6A4BD6" },
  { id: "ryugu",    name: "竜宮の海", sub: "伝説の海",         price: 400000000, color: "#1F8C8C" },
];

fishData.push(
  // ---- 黒潮の沖 ----
  {
    id: "harisenbon", no: 13, sea: "kuroshio", name: "ハリセンボン", latin: "Diodon holocanthus", rarity: "COMMON",
    value: 1500, size: [15, 40],
    taxonomy: "フグ目 ハリセンボン科 ハリセンボン属",
    habitat: "沿岸の岩礁やサンゴ礁。夜に活発になる。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "貝、ウニ、カニなど、かたい殻を持つ動物。",
    ecology: "危険を感じると水を飲んで体をふくらませ、とげを立てる。名前は「針千本」だが、実際のとげは数百本ほど。",
    art: { shape: "puffer", top: "#B8A26A", belly: "#F3ECD8", fin: "#C9B57E", tail: "round", mark: "spots" },
  },
  {
    id: "shiira", no: 14, sea: "kuroshio", name: "シイラ", latin: "Coryphaena hippurus", rarity: "COMMON",
    value: 1800, size: [50, 200],
    taxonomy: "スズキ目 シイラ科 シイラ属",
    habitat: "外洋の表層。流木などの漂流物の下に集まる。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "小魚、イカ類。",
    ecology: "成長がとても早い。体は金色と青緑にかがやき、大人のオスは額が大きく張り出す。",
    art: { shape: "torpedo", head: "tall", top: "#1E9E8A", belly: "#F2D23C", fin: "#2BB3D9", tail: "fork", mark: "goldspots", longDorsal: true },
  },
  {
    id: "kihada", no: 15, sea: "kuroshio", name: "キハダ", latin: "Thunnus albacares", rarity: "UNCOMMON",
    value: 6000, size: [60, 200],
    taxonomy: "スズキ目 サバ科 マグロ属",
    habitat: "外洋の表層。群れで回遊する。",
    distribution: "世界の熱帯〜亜熱帯の海。",
    diet: "小魚、イカ類、甲殻類。",
    ecology: "第2背びれとしりびれが黄色く、長く伸びる。名前も「黄肌」から。",
    art: { shape: "tuna", top: "#1C3566", belly: "#E9EEF3", fin: "#F2C230", tail: "lunate", mark: "yellowline", tallFins: true },
  },
  {
    id: "rouninaji", no: 16, sea: "kuroshio", name: "ロウニンアジ", latin: "Caranx ignobilis", rarity: "UNCOMMON",
    value: 7000, size: [50, 170],
    taxonomy: "スズキ目 アジ科 ギンガメアジ属",
    habitat: "サンゴ礁や岩礁のまわり、沿岸。",
    distribution: "インド洋〜太平洋の熱帯・亜熱帯。",
    diet: "魚、甲殻類。",
    ecology: "アジの仲間で最大級。英語では GT（Giant Trevally）と呼ばれ、釣り人のあこがれ。",
    art: { shape: "deep", top: "#3E4C59", belly: "#D9DEE2", fin: "#2B3640", tail: "fork", mark: "scute" },
  },
  {
    id: "bashoukajiki", no: 17, sea: "kuroshio", name: "バショウカジキ", latin: "Istiophorus platypterus", rarity: "RARE",
    value: 20000, size: [100, 340],
    taxonomy: "スズキ目 マカジキ科 バショウカジキ属",
    habitat: "外洋の表層。",
    distribution: "インド洋〜太平洋の熱帯〜温帯。",
    diet: "小魚、イカ類。",
    ecology: "帆のような大きな背びれを広げ、小魚の群れを追いこむ。とても速く泳ぐ魚として知られる。",
    art: { shape: "torpedo", top: "#1D3F7A", belly: "#E3EAF2", fin: "#2F6FC0", tail: "lunate", mark: "bars", bill: true, sail: true },
  },
  {
    id: "manta", no: 18, sea: "kuroshio", name: "ナンヨウマンタ", latin: "Mobula alfredi", rarity: "LEGENDARY",
    value: 60000, size: [300, 500],
    taxonomy: "トビエイ目 トビエイ科 イトマキエイ属",
    habitat: "島のまわりやサンゴ礁の近く。体の汚れを小魚に掃除してもらう場所に集まる。",
    distribution: "インド洋〜太平洋の熱帯・亜熱帯（日本では沖縄や小笠原など）。",
    diet: "動物プランクトン。",
    ecology: "大きさは体の幅（体盤幅）で表す。頭の「頭びれ」でプランクトンを口に流しこむ。ゲームの中だけの釣果で、実際は保護の対象。",
    art: { shape: "manta", top: "#26324A", belly: "#E8EDF2", fin: "#1A2436", tail: "none", mark: "none" },
  },

  // ---- 珊瑚の海 ----
  {
    id: "kakurekumanomi", no: 19, sea: "sango", name: "カクレクマノミ", latin: "Amphiprion ocellaris", rarity: "COMMON",
    value: 15000, size: [5, 11],
    taxonomy: "スズキ目 スズメダイ科 クマノミ属",
    habitat: "サンゴ礁のイソギンチャクの中。",
    distribution: "東インド洋〜西太平洋（日本では奄美大島より南）。",
    diet: "動物プランクトン、藻類。",
    ecology: "イソギンチャクと共生し、外敵から身を守る。群れでいちばん大きな個体がメスになる。",
    art: { shape: "clown", top: "#FF7A1A", belly: "#FF9A3C", fin: "#FF7A1A", tail: "round", mark: "clownbands", edge: "#1B1B1B" },
  },
  {
    id: "minamihakofugu", no: 20, sea: "sango", name: "ミナミハコフグ", latin: "Ostracion cubicus", rarity: "COMMON",
    value: 18000, size: [10, 45],
    taxonomy: "フグ目 ハコフグ科 ハコフグ属",
    habitat: "サンゴ礁や岩礁。",
    distribution: "インド洋〜太平洋の熱帯〜温帯。",
    diet: "藻類、小さな無脊椎動物。",
    ecology: "体はかたい骨の板でできた「箱」。子どもは黄色に黒い点で、とくに目立つ。",
    art: { shape: "box", top: "#FFD21F", belly: "#FFE680", fin: "#F2B705", tail: "round", mark: "spots" },
  },
  {
    id: "nanyouhagi", no: 21, sea: "sango", name: "ナンヨウハギ", latin: "Paracanthurus hepatus", rarity: "UNCOMMON",
    value: 60000, size: [12, 31],
    taxonomy: "スズキ目 ニザダイ科 ナンヨウハギ属",
    habitat: "流れのあるサンゴ礁。",
    distribution: "インド洋〜太平洋の熱帯。",
    diet: "動物プランクトン。",
    ecology: "あざやかな青に黒い模様、黄色い尾びれ。尾の付け根に、刃物のようなするどいとげがある。",
    art: { shape: "deep", top: "#1F5BD9", belly: "#3F7CF0", fin: "#1F5BD9", tail: "fork", tailColor: "#FFD21F", mark: "regal" },
  },
  {
    id: "tsunodashi", no: 22, sea: "sango", name: "ツノダシ", latin: "Zanclus cornutus", rarity: "UNCOMMON",
    value: 70000, size: [10, 23],
    taxonomy: "スズキ目 ツノダシ科 ツノダシ属",
    habitat: "サンゴ礁や岩礁。",
    distribution: "インド洋〜太平洋の熱帯〜温帯。",
    diet: "海綿など、岩につく小さな動物。",
    ecology: "白・黒・黄色の帯と、糸のように長く伸びた背びれが特徴。",
    art: { shape: "moorish", top: "#FFE14D", belly: "#FFFFFF", fin: "#1B1B1B", tail: "round", mark: "none" },
  },
  {
    id: "nishikiyakko", no: 23, sea: "sango", name: "ニシキヤッコ", latin: "Pygoplites diacanthus", rarity: "RARE",
    value: 200000, size: [10, 25],
    taxonomy: "スズキ目 キンチャクダイ科 ニシキヤッコ属",
    habitat: "サンゴ礁。洞窟や物かげの近くにいることが多い。",
    distribution: "インド洋〜太平洋の熱帯。",
    diet: "海綿、ホヤ。",
    ecology: "オレンジの体に、青いふちどりの白いしまが並ぶ。名前の「錦」はこの模様から。",
    art: { shape: "deep", top: "#FF8A1F", belly: "#FFB347", fin: "#2350A8", tail: "round", tailColor: "#FFD21F", mark: "vstripes" },
  },
  {
    id: "jinbeezame", no: 24, sea: "sango", name: "ジンベエザメ", latin: "Rhincodon typus", rarity: "LEGENDARY",
    value: 800000, size: [400, 1200],
    taxonomy: "テンジクザメ目 ジンベエザメ科 ジンベエザメ属",
    habitat: "熱帯〜暖かい海の表層。沿岸にも近づく。",
    distribution: "世界の熱帯〜暖温帯の海。",
    diet: "プランクトン、小魚（海水ごと吸いこんでこしとる）。",
    ecology: "世界最大の魚類。白い点の模様は一匹ずつちがう。絶滅のおそれがあり、ゲームの中だけの釣果。",
    art: { shape: "shark", top: "#3B5878", belly: "#E6ECF1", fin: "#34506E", tail: "shark", mark: "whalespots" },
  },

  // ---- 深海 ----（光る魚が多い）
  {
    id: "hadakaiwashi", no: 25, sea: "shinkai", name: "ハダカイワシ", latin: "Diaphus watasei", rarity: "COMMON",
    value: 150000, size: [8, 18],
    taxonomy: "ハダカイワシ目 ハダカイワシ科 ハダカイワシ属",
    habitat: "水深数百mの深海。夜は浅いところへ上がってくる。",
    distribution: "西太平洋〜インド洋（日本では太平洋側）。",
    diet: "動物プランクトン。",
    ecology: "体に「発光器」が並び、青白く光る。うろこがはがれやすく、とれると裸のように見えるのが名前の由来。",
    art: { shape: "torpedo", slim: true, top: "#3A4A6B", belly: "#B8C6DA", fin: "#4A5A7C", tail: "fork", mark: "photo" },
  },
  {
    id: "houraieso", no: 26, sea: "shinkai", name: "ホウライエソ", latin: "Chauliodus sloani", rarity: "COMMON",
    value: 180000, size: [15, 35],
    taxonomy: "ワニトカゲギス目 ワニトカゲギス科 ホウライエソ属",
    habitat: "水深200〜1000mほどの中深層。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "小魚、エビのなかま。",
    ecology: "口に入りきらないほど長いきばを持つ。背びれの先が光り、えものをさそうと考えられている。",
    art: { shape: "torpedo", slim: true, top: "#1E2A40", belly: "#4A6080", fin: "#2A3A55", tail: "fork", mark: "photo", fangs: true, lure: "#7FF6FF" },
  },
  {
    id: "demenigisu", no: 27, sea: "shinkai", name: "デメニギス", latin: "Macropinna microstoma", rarity: "UNCOMMON",
    value: 600000, size: [10, 15],
    taxonomy: "ニギス目 デメニギス科 デメニギス属",
    habitat: "水深600〜800mほどの深海。",
    distribution: "北太平洋（ベーリング海〜日本、カリフォルニア沖）。",
    diet: "小さな甲殻類、クラゲのなかま。",
    ecology: "頭がすきとおったドームになっていて、中の緑の目を上に向けて、えものの影をさがす。",
    art: { shape: "torpedo", top: "#4B3A2E", belly: "#B9A48C", fin: "#8E7A64", tail: "round", mark: "none", dome: true },
  },
  {
    id: "mitsukurizame", no: 28, sea: "shinkai", name: "ミツクリザメ", latin: "Mitsukurina owstoni", rarity: "UNCOMMON",
    value: 700000, size: [100, 400],
    taxonomy: "ネズミザメ目 ミツクリザメ科 ミツクリザメ属",
    habitat: "水深100〜1300mほどの大陸棚の斜面。",
    distribution: "世界の海に点々と（東京湾の深いところでも見つかる）。",
    diet: "魚、イカ、甲殻類。",
    ecology: "英名は「ゴブリンシャーク」。長い鼻先と、えものをとるときに大きく飛び出すあごが特徴。体はうすいピンク色。",
    art: { shape: "shark", top: "#E8A3A8", belly: "#F6D9D9", fin: "#D98990", tail: "shark", mark: "none", snout: true },
  },
  {
    id: "chouchinankou", no: 29, sea: "shinkai", name: "チョウチンアンコウ", latin: "Himantolophus groenlandicus", rarity: "RARE",
    value: 2000000, size: [10, 60],
    taxonomy: "アンコウ目 チョウチンアンコウ科 チョウチンアンコウ属",
    habitat: "水深数百m〜1000m以上の深海。",
    distribution: "世界の海（日本近海でもまれに見つかる）。",
    diet: "魚、イカ。",
    ecology: "頭の「ちょうちん」は細菌の力で光り、えものをおびきよせる。大きいのはメスで、オスはとても小さい。",
    art: { shape: "deep", top: "#2B2530", belly: "#4A3F4E", fin: "#231E28", tail: "round", mark: "none", fangs: true, lure: "#9DFFEA" },
  },
  {
    id: "coelacanth", no: 30, sea: "shinkai", name: "シーラカンス", latin: "Latimeria chalumnae", rarity: "LEGENDARY",
    value: 8000000, size: [100, 200],
    taxonomy: "シーラカンス目 ラティメリア科 ラティメリア属",
    habitat: "水深150〜700mほどの岩場。昼は洞くつで休む。",
    distribution: "アフリカ東岸の西インド洋（コモロ諸島など）。",
    diet: "魚、イカ・タコ。",
    ecology: "大昔からほとんど姿が変わらない「生きた化石」。ひれの付け根が太く、足のように動かす。絶滅のおそれがあり、ゲームの中だけの釣果。",
    art: { shape: "torpedo", head: "tall", top: "#24417A", belly: "#3D5C96", fin: "#2F4E88", tail: "round", mark: "whitespots" },
  }
);

// ---------- 各海の魚を12種類にそろえる（追加の6種類ずつ） ----------
fishData.push(
  // ---- 黒潮の沖 ----
  {
    id: "tobiuo", sea: "kuroshio", name: "トビウオ", latin: "Cypselurus agoo", rarity: "COMMON",
    value: 1200, size: [25, 40],
    taxonomy: "ダツ目 トビウオ科 ハマトビウオ属",
    habitat: "外洋の表層。群れで泳ぐ。",
    distribution: "日本列島の太平洋側、東シナ海。",
    diet: "動物プランクトン。",
    ecology: "大きな胸びれを翼のように広げ、海面から飛び出して滑空する。敵から逃げるときに飛ぶといわれる。",
    art: { shape: "torpedo", slim: true, top: "#2F5C9E", belly: "#EEF3F8", fin: "#6FA6D9", tail: "fork", mark: "none" },
  },
  {
    id: "muroaji", sea: "kuroshio", name: "ムロアジ", latin: "Decapterus muroadsi", rarity: "COMMON",
    value: 1600, size: [20, 40],
    taxonomy: "スズキ目 アジ科 ムロアジ属",
    habitat: "沿岸から沖合の中層。群れで泳ぐ。",
    distribution: "南日本、インド洋〜太平洋。",
    diet: "動物プランクトン、小魚。",
    ecology: "体の側面に黄色い線が一本走る。伊豆諸島の干物「くさや」の原料として知られる。",
    art: { shape: "torpedo", slim: true, top: "#4F7390", belly: "#E6EDF1", fin: "#B9C46A", tail: "fork", mark: "yellowline" },
  },
  {
    id: "buri", sea: "kuroshio", name: "ブリ", latin: "Seriola quinqueradiata", rarity: "UNCOMMON",
    value: 5000, size: [40, 100],
    taxonomy: "スズキ目 アジ科 ブリ属",
    habitat: "沿岸から沖合の中層。群れで回遊する。",
    distribution: "北海道〜九州、朝鮮半島。",
    diet: "小魚、イカ類。",
    ecology: "成長につれて呼び名が変わる「出世魚」。関東ではワカシ→イナダ→ワラサ→ブリと呼ばれる。",
    art: { shape: "torpedo", top: "#3B5F8A", belly: "#EEF2F5", fin: "#D9C24A", tail: "fork", mark: "yellowline" },
  },
  {
    id: "kanpachi", sea: "kuroshio", name: "カンパチ", latin: "Seriola dumerili", rarity: "UNCOMMON",
    value: 6500, size: [40, 150],
    taxonomy: "スズキ目 アジ科 ブリ属",
    habitat: "沖合の岩礁のまわりの中層〜底層。",
    distribution: "世界の温帯〜熱帯の海。",
    diet: "小魚、イカ類、甲殻類。",
    ecology: "正面から見ると、目の上を通る黒い帯が「八」の字に見える。これが名前の由来といわれる。",
    art: { shape: "torpedo", head: "tall", top: "#8A6E5A", belly: "#F0E6DA", fin: "#C9A24A", tail: "fork", mark: "yellowline" },
  },
  {
    id: "kuromaguro", sea: "kuroshio", name: "クロマグロ", latin: "Thunnus orientalis", rarity: "RARE",
    value: 25000, size: [100, 300],
    taxonomy: "スズキ目 サバ科 マグロ属",
    habitat: "外洋の表層〜中層を高速で回遊する。",
    distribution: "北太平洋の温帯。",
    diet: "小魚、イカ類。",
    ecology: "体温を水温より高く保てる、めずらしい魚。太平洋を横断して回遊することもある。",
    art: { shape: "tuna", top: "#15264A", belly: "#DCE3EA", fin: "#2C3E66", tail: "lunate", mark: "none" },
  },
  {
    id: "yoshikirizame", sea: "kuroshio", name: "ヨシキリザメ", latin: "Prionace glauca", rarity: "RARE",
    value: 18000, size: [100, 380],
    taxonomy: "メジロザメ目 メジロザメ科 ヨシキリザメ属",
    habitat: "外洋の表層〜中層。",
    distribution: "世界の温帯〜熱帯の海。",
    diet: "イカ類、小魚。",
    ecology: "細長い体と、あざやかな青い背中が特ちょう。とても長い距離を回遊する。",
    art: { shape: "shark", top: "#2F6FC0", belly: "#EEF3F8", fin: "#2A62AE", tail: "shark", mark: "none" },
  },

  // ---- 珊瑚の海 ----
  {
    id: "debasuzumedai", sea: "sango", name: "デバスズメダイ", latin: "Chromis viridis", rarity: "COMMON",
    value: 12000, size: [5, 10],
    taxonomy: "スズキ目 スズメダイ科 スズメダイ属",
    habitat: "サンゴ礁の浅い場所。枝サンゴのまわりに群れる。",
    distribution: "インド洋〜太平洋の熱帯（日本では沖縄など）。",
    diet: "動物プランクトン。",
    ecology: "危険を感じると、群れ全体がさっと枝サンゴのすき間にかくれる。",
    art: { shape: "deep", top: "#4FD6C8", belly: "#A8F0E6", fin: "#3CC2B4", tail: "fork", mark: "none" },
  },
  {
    id: "hamakumanomi", sea: "sango", name: "ハマクマノミ", latin: "Amphiprion frenatus", rarity: "COMMON",
    value: 16000, size: [8, 14],
    taxonomy: "スズキ目 スズメダイ科 クマノミ属",
    habitat: "サンゴ礁のイソギンチャクの中。",
    distribution: "西太平洋の熱帯〜亜熱帯（日本では沖縄など）。",
    diet: "藻類、動物プランクトン。",
    ecology: "目の後ろに白い帯が一本だけある。群れでいちばん大きな個体がメスになる。",
    art: { shape: "clown", top: "#D9361E", belly: "#E8562E", fin: "#C42C18", tail: "round", mark: "none", edge: "#1B1B1B" },
  },
  {
    id: "chouchouo", sea: "sango", name: "チョウチョウウオ", latin: "Chaetodon auripes", rarity: "UNCOMMON",
    value: 55000, size: [10, 20],
    taxonomy: "スズキ目 チョウチョウウオ科 チョウチョウウオ属",
    habitat: "サンゴ礁や岩礁。ペアで泳ぐことが多い。",
    distribution: "日本の南部〜台湾、南シナ海。",
    diet: "サンゴのポリプ、ゴカイなどの小動物。",
    ecology: "目を通る黒い帯で目をかくし、敵に頭の向きをわかりにくくしているといわれる。",
    art: { shape: "deep", top: "#F2C230", belly: "#FFE38A", fin: "#E0A820", tail: "round", mark: "vstripes" },
  },
  {
    id: "hanaminokasago", sea: "sango", name: "ハナミノカサゴ", latin: "Pterois volitans", rarity: "UNCOMMON",
    value: 65000, size: [20, 38],
    taxonomy: "スズキ目 フサカサゴ科 ミノカサゴ属",
    habitat: "サンゴ礁や岩礁。",
    distribution: "インド洋東部〜西太平洋の熱帯。",
    diet: "小魚、エビ。",
    ecology: "長い胸びれを広げて獲物を追いつめる。背びれのとげには毒がある。",
    art: { shape: "rock", top: "#B8402C", belly: "#F3D2C4", fin: "#D9644E", tail: "round", mark: "vstripes" },
  },
  {
    id: "napoleon", sea: "sango", name: "ナポレオンフィッシュ", latin: "Cheilinus undulatus", rarity: "RARE",
    value: 180000, size: [60, 200],
    taxonomy: "スズキ目 ベラ科 モチノウオ属",
    habitat: "サンゴ礁の外側の斜面。",
    distribution: "インド洋〜太平洋の熱帯。",
    diet: "貝、ウニ、カニ、ヒトデなど。",
    ecology: "和名はメガネモチノウオ。大きくなると、おでこがこぶのように盛り上がる。絶滅のおそれがあり、ゲームの中だけの釣果。",
    art: { shape: "torpedo", head: "tall", dome: true, top: "#2E8C7A", belly: "#7FC8B0", fin: "#2A7A6A", tail: "round", mark: "mottle" },
  },
  {
    id: "hanahigeutsubo", sea: "sango", name: "ハナヒゲウツボ", latin: "Rhinomuraena quaesita", rarity: "RARE",
    value: 220000, size: [60, 130],
    taxonomy: "ウナギ目 ウツボ科 ハナヒゲウツボ属",
    habitat: "サンゴ礁の砂地にあけた穴。",
    distribution: "インド洋〜太平洋の熱帯。",
    diet: "小魚。",
    ecology: "若いときは黒、オスになると青、メスになると黄色と、成長につれて色が変わる。鼻の先にひらひらした突起がある。",
    art: { shape: "ribbon", top: "#2A5FD9", belly: "#4A7FF0", fin: "#FFD21F", tail: "none", mark: "ribbon" },
  },

  // ---- 深海 ----
  {
    id: "tenganmuneeso", sea: "shinkai", name: "テンガンムネエソ", latin: "Argyropelecus affinis", rarity: "COMMON",
    value: 130000, size: [4, 8],
    taxonomy: "ワニトカゲギス目 ムネエソ科 テンガンムネエソ属",
    habitat: "水深300〜600mほどの中深層。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "動物プランクトン。",
    ecology: "体はうすい。おなかの発光器で下に向けて光り、自分の影を消して身をかくす。",
    art: { shape: "deep", top: "#9AA8B8", belly: "#DDE6EF", fin: "#7D8C9C", tail: "fork", mark: "photo" },
  },
  {
    id: "yokoeso", sea: "shinkai", name: "ヨコエソ", latin: "Sigmops gracilis", rarity: "COMMON",
    value: 160000, size: [8, 15],
    taxonomy: "ワニトカゲギス目 ヨコエソ科 ヨコエソ属",
    habitat: "中深層。夜は浅いところへ上がってくる。",
    distribution: "北西太平洋。",
    diet: "動物プランクトン。",
    ecology: "ヨコエソのなかま（オニハダカ属など）は、地球でいちばん数が多い脊椎動物ともいわれる。",
    art: { shape: "torpedo", slim: true, top: "#2C3448", belly: "#59647E", fin: "#3A4560", tail: "fork", mark: "photo" },
  },
  {
    id: "onikinme", sea: "shinkai", name: "オニキンメ", latin: "Anoplogaster cornuta", rarity: "UNCOMMON",
    value: 550000, size: [8, 18],
    taxonomy: "キンメダイ目 オニキンメ科 オニキンメ属",
    habitat: "水深500〜2000mほど。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "魚、甲殻類。",
    ecology: "体のわりに歯がとても長い。口を閉じると、下あごの長い歯は頭のくぼみに収まる。",
    art: { shape: "deep", top: "#2A2226", belly: "#3E3438", fin: "#1E181B", tail: "round", mark: "none", fangs: true },
  },
  {
    id: "fukurounagi", sea: "shinkai", name: "フクロウナギ", latin: "Eurypharynx pelecanoides", rarity: "UNCOMMON",
    value: 750000, size: [40, 100],
    taxonomy: "フウセンウナギ目 フクロウナギ科 フクロウナギ属",
    habitat: "水深500〜3000mほど。",
    distribution: "世界の熱帯〜温帯の海。",
    diet: "小さな甲殻類、小魚。",
    ecology: "体にくらべてとても大きな口を袋のように広げ、獲物を水ごと飲みこむ。尾の先が光る。",
    art: { shape: "ribbon", top: "#1E1A24", belly: "#2E2836", fin: "#4A3F5A", tail: "none", mark: "ribbon" },
  },
  {
    id: "rabuka", sea: "shinkai", name: "ラブカ", latin: "Chlamydoselachus anguineus", rarity: "RARE",
    value: 2500000, size: [100, 200],
    taxonomy: "カグラザメ目 ラブカ科 ラブカ属",
    habitat: "水深500〜1000mほどの海底近く。",
    distribution: "世界の各地（日本では駿河湾や相模湾）。",
    diet: "イカ類、魚。",
    ecology: "6対のえらのふちが、フリルのようなひだになっている。大昔から姿があまり変わらない「生きた化石」。",
    art: { shape: "shark", top: "#5A4A44", belly: "#8A7A72", fin: "#4A3C36", tail: "shark", mark: "none" },
  },
  {
    id: "ginzame", sea: "shinkai", name: "ギンザメ", latin: "Chimaera phantasma", rarity: "RARE",
    value: 1800000, size: [50, 100],
    taxonomy: "ギンザメ目 ギンザメ科 ギンザメ属",
    habitat: "水深100〜500mほどの海底近く。",
    distribution: "日本列島周辺〜南シナ海。",
    diet: "貝、カニ、ゴカイなど。",
    ecology: "サメやエイに近いなかまだが、えらの穴は左右に1つずつ。背びれのとげには毒がある。",
    art: { shape: "torpedo", top: "#B9C2CC", belly: "#E8ECF0", fin: "#9AA4AE", tail: "round", mark: "none" },
  }
);


// ---- 竜宮の海（伝説の海）：art.shape = "custom" は ui.js の CUSTOM_ART で描く ----
// myth: 想像の生きもの（学名・参考リンクなし）
// grandpa: 竜宮の海の12種をそろえたあと、海坊主を追いはらったときだけ釣れる、13番目の「おじいちゃん」
fishData.push(
  {
    id: "tatsu", sea: "ryugu", name: "タツノオトシゴ", latin: "Hippocampus coronatus", rarity: "COMMON",
    value: 1500000, size: [8, 30],
    taxonomy: "トゲウオ目 ヨウジウオ科 タツノオトシゴ属",
    habitat: "海草の茂る浅い海。尾を海草に巻きつけて休む。",
    distribution: "日本各地の沿岸。竜宮の海では群れで漂う。",
    diet: "小さなエビなどの動物プランクトン。",
    ecology: "オスのおなかの袋で子どもを育てる。竜宮では「竜の子ども」と呼ばれている。",
    art: { shape: "custom", key: "tatsu", top: "#FFC94A", belly: "#F08A2E", fin: "#FFE08A" },
  },
  {
    id: "sakuradai", sea: "ryugu", name: "桜鯛", latin: "", myth: true, rarity: "COMMON",
    value: 1600000, size: [30, 100],
    taxonomy: "伝説の魚（タイのなかま）",
    habitat: "竜宮城の庭の、桜色のサンゴのあいだ。",
    distribution: "竜宮の海だけ。",
    diet: "サンゴから落ちる花びら。",
    ecology: "春になると体がいっそう桜色になる。乙姫のうたげでは、いちばん前で舞うという。",
    art: { shape: "custom", key: "sakuradai", top: "#FF8FA8", belly: "#FFE4EA", fin: "#FF6F8E" },
  },
  {
    id: "otohimekurage", sea: "ryugu", name: "乙姫クラゲ", latin: "", myth: true, rarity: "COMMON",
    value: 1700000, size: [10, 60],
    taxonomy: "伝説のクラゲ",
    habitat: "竜宮城のまわりの、あたたかい水の層。",
    distribution: "竜宮の海だけ。",
    diet: "光る小さなプランクトン。",
    ecology: "ゆっくり脈打つように泳ぐ。乙姫の衣のすそから生まれたと言われる。",
    art: { shape: "custom", key: "otohimekurage", top: "#FFB8D9", belly: "#FF7AB0", fin: "#FF9FCB" },
  },
  {
    id: "nishikigoi", sea: "ryugu", name: "錦鯉", latin: "Cyprinus rubrofuscus", rarity: "COMMON",
    value: 1800000, size: [40, 100],
    taxonomy: "コイ目 コイ科 コイ属",
    habitat: "ふつうは池にすむ。竜宮の海では、城の池から海へ泳ぎ出たものがいる。",
    distribution: "日本で生まれた観賞魚。世界中で飼われている。",
    diet: "水草、虫、小さな貝など、なんでも食べる。",
    ecology: "とても長生きで、100年をこえた記録もある。滝をのぼった鯉は竜になるという言い伝えがある。",
    art: { shape: "custom", key: "nishikigoi", top: "#FFFFFF", belly: "#EEF2F5", fin: "#E8412E" },
  },
  {
    id: "chochinfugu", sea: "ryugu", name: "提灯フグ", latin: "", myth: true, rarity: "UNCOMMON",
    value: 6000000, size: [15, 50],
    taxonomy: "伝説の魚（フグのなかま）",
    habitat: "竜宮城の門のあたり。夜になると集まってくる。",
    distribution: "竜宮の海だけ。",
    diet: "光る小エビ。",
    ecology: "おどろくとふくらみ、しま模様がぽっと光る。祭りの夜には、門の前で提灯の代わりをつとめる。",
    art: { shape: "custom", key: "chochinfugu", top: "#FF6A4A", belly: "#FFC2A8", fin: "#E8412E" },
  },
  {
    id: "kappa", sea: "ryugu", name: "河童", latin: "", myth: true, rarity: "UNCOMMON",
    value: 6500000, size: [80, 130],
    taxonomy: "妖怪",
    habitat: "ふだんは川にすむが、竜宮の海の底を歩いていることがある。",
    distribution: "日本各地の川と、竜宮の海。",
    diet: "きゅうりが大好物。",
    ecology: "頭の上の葉っぱ（皿）が乾くと力が出なくなる。すもうが好きで、負けるとお礼に魚を届けるという。",
    art: { shape: "custom", key: "kappa", top: "#86DB7E", belly: "#46A94F", fin: "#3E9446" },
  },
  {
    id: "silkhatgani", sea: "ryugu", name: "シルクハットガニ", latin: "", myth: true, rarity: "UNCOMMON",
    value: 7000000, size: [10, 40],
    taxonomy: "伝説のカニ",
    habitat: "竜宮城の階段や、白い砂の上。",
    distribution: "竜宮の海だけ。",
    diet: "砂の中の小さな貝。",
    ecology: "とても礼儀正しく、客が来ると帽子をとってあいさつする。帽子はどこで手に入れたのか、だれも知らない。",
    art: { shape: "custom", key: "silkhatgani", top: "#FF6A4A", belly: "#D8343A", fin: "#C93A2A" },
  },
  {
    id: "onibieso", sea: "ryugu", name: "鬼火エソ", latin: "", myth: true, rarity: "UNCOMMON",
    value: 7500000, size: [20, 60],
    taxonomy: "伝説の魚（エソのなかま）",
    habitat: "竜宮の海のいちばん暗いところ。",
    distribution: "竜宮の海だけ。",
    diet: "光に寄ってくる小魚。",
    ecology: "体がほとんどすき通っている。頭の上の青い火は、さわっても熱くない。",
    art: { shape: "custom", key: "onibieso", top: "#9FD9FF", belly: "#E6F6FF", fin: "#7CC3F0" },
  },
  {
    id: "ougondai", sea: "ryugu", name: "黄金鯛", latin: "", myth: true, rarity: "RARE",
    value: 20000000, size: [40, 110],
    taxonomy: "伝説の魚（タイのなかま）",
    habitat: "竜宮城の宝物庫のそば。",
    distribution: "竜宮の海だけ。",
    diet: "砂金をふくんだ砂の中の虫。",
    ecology: "うろこが本物の金でできていると言われる。めでたい日にだけ姿を見せる。",
    art: { shape: "custom", key: "ougondai", top: "#FFD24A", belly: "#FFF1B8", fin: "#E8A51E" },
  },
  {
    id: "ryuguankou", sea: "ryugu", name: "竜宮の提灯アンコウ", latin: "", myth: true, rarity: "RARE",
    value: 24000000, size: [20, 80],
    taxonomy: "伝説の魚（アンコウのなかま）",
    habitat: "竜宮城へつづく暗い道。",
    distribution: "竜宮の海だけ。",
    diet: "提灯の明かりに寄ってきた魚。",
    ecology: "赤い提灯で、迷った旅人を竜宮城まで案内してくれる。にっこり笑うのが特徴。",
    art: { shape: "custom", key: "ryuguankou", top: "#4A5A8A", belly: "#8C9CC8", fin: "#3B4A78" },
  },
  {
    id: "daiouika", sea: "ryugu", name: "ダイオウイカ", latin: "Architeuthis dux", rarity: "RARE",
    value: 28000000, size: [300, 1300],
    taxonomy: "ツツイカ目 ダイオウイカ科 ダイオウイカ属",
    habitat: "深海の中層（およそ300〜1000m）。",
    distribution: "世界の海。竜宮の海のものは、体がまっ黒。",
    diet: "深海の魚や、ほかのイカ。",
    ecology: "世界最大級の無脊椎動物。目の大きさは人の頭ほどもある。",
    art: { shape: "custom", key: "daiouika", top: "#2E3550", belly: "#0E1220", fin: "#1B2132" },
  },
  {
    id: "otohimegame", sea: "ryugu", name: "乙姫の亀", latin: "", myth: true, rarity: "LEGENDARY",
    value: 100000000, size: [80, 200],
    taxonomy: "伝説のウミガメ",
    habitat: "竜宮城と、人の住む海辺を行き来する。",
    distribution: "竜宮の海。まっくらな海の中でだけ出会える。",
    diet: "海草。",
    ecology: "むかし、浜で助けてもらったお礼に、ひとりの漁師を竜宮城へ案内したという。",
    art: { shape: "custom", key: "otohimegame", top: "#4CC08B", belly: "#23845A", fin: "#9BE3BE" },
  },
  {
    id: "ojiichan", sea: "ryugu", name: "おじいちゃん", latin: "", myth: true, grandpa: true, rarity: "LEGENDARY",
    value: 0, size: [148, 148],
    taxonomy: "人間（釣り人）",
    habitat: "一年前から、竜宮城でのんびり暮らしていた。",
    distribution: "竜宮の海。12種の生きものをそろえたあと、海坊主のうしろに。",
    diet: "乙姫のごちそう。",
    ecology: "水族館の館長。竜宮城では、たった三日しかたっていないと思っていた。",
    art: { shape: "custom", key: "ojiichan", top: "#6C8FA8", belly: "#E9EEF2", fin: "#F2D2B0" },
  }
);

// 海の順・レア度の順にならべて、図鑑の番号をふり直す（同じ順位なら元の順）
{
  const seaOrder = SEAS.map((s) => s.id);
  const rarOrder = Object.keys(RARITY);
  fishData.forEach((f, i) => { f._i = i; });
  fishData.sort((a, b) =>
    seaOrder.indexOf(a.sea) - seaOrder.indexOf(b.sea) ||
    rarOrder.indexOf(a.rarity) - rarOrder.indexOf(b.rarity) || a._i - b._i);
  fishData.forEach((f, i) => { f.no = i + 1; delete f._i; });
}

// 参照資料（実写は外部リンク先で見る。アプリ内では読み込まない）
fishData.forEach((f) => {
  if (!f.latin) { f.links = []; return; }
  const q = encodeURIComponent(f.latin);
  const [genus, species] = f.latin.split(" ");
  f.links = [
    { label: "iNaturalist（写真）", url: `https://www.inaturalist.org/taxa/search?q=${q}` },
    { label: "Wikimedia Commons（写真）", url: `https://commons.wikimedia.org/w/index.php?search=${q}` },
    { label: "FishBase（生態）", url: `https://www.fishbase.se/summary/SpeciesSummary.php?genusname=${genus}&speciesname=${species}` },
  ];
});

// ゲージが0になったときに釣れる「がらくた」
const junkData = [
  { id: "boot",     name: "ながぐつ",       value: 3,  note: "片方だけ。もう片方はどこに？" },
  { id: "bicycle",  name: "自転車",         value: 15, note: "どうやって海に……。" },
  { id: "can",      name: "あきかん",       value: 1,  note: "ちゃんと分別しよう。" },
  { id: "tire",     name: "タイヤ",         value: 5,  note: "カニのおうちになっていた。" },
  { id: "umbrella", name: "ビニール傘",     value: 2,  note: "骨が2本折れている。" },
  { id: "bottle",   name: "手紙入りのびん", value: 30, note: "読めない文字で何か書いてある。" },
];

// レア度に応じて重みを付けた抽選用配列（いまの海の魚だけ）
// COMMON の魚ほど多く入っているので、釣れやすい。
let fishingPool = [];
// mode：竜宮の海でその回に使うしかけ。まぼろしは「深海（まっくら）」の回だけ釣れる
// おじいちゃんはふつうの抽選には入らない
function buildPool(seaId, mode) {
  fishingPool = [];
  fishData.forEach((f) => {
    if (f.sea !== seaId) return;
    if (seaId === "ryugu" && f.rarity === "LEGENDARY" && mode !== "shinkai") return;
    if (f.grandpa) return; // おじいちゃんは海坊主のときだけ（game.js）
    for (let i = 0; i < RARITY[f.rarity].weight; i++) {
      fishingPool.push(f);
    }
  });
}
buildPool("port");
