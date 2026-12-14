export const PLACE_REWARDS = [150, 100, 70, 50, 35, 25];
export const TRACK_COIN_VALUE = 5;
export const STARTING_COINS = 100;

export const SHOP_HAIR_COLORS = [
  { id: "default", price: 0, swatch: "#fff1dc", name: { ko: "캐릭터 기본 헤어", en: "Character Default Hair" }, desc: { ko: "캐릭터 고유 헤어 컬러를 사용해요.", en: "Use each character's signature hair color." } },
  { id: "ink", price: 45, swatch: "#171821", name: { ko: "밤하늘 블랙", en: "Midnight Ink" }, desc: { ko: "또렷하고 단정한 검정 헤어.", en: "Clean, graphic midnight-black hair." } },
  { id: "berry", price: 60, swatch: "#ef75c7", name: { ko: "딸기 베리", en: "Strawberry Berry" }, desc: { ko: "달콤한 딸기 우유빛 핑크 헤어.", en: "Sweet strawberry-milk pink hair." } },
  { id: "sky", price: 60, swatch: "#4d7ff2", name: { ko: "구름빛 블루", en: "Cloudy Sky Blue" }, desc: { ko: "맑고 시원한 파스텔 블루 헤어.", en: "Clear pastel sky-blue hair." } },
  { id: "mint", price: 60, swatch: "#49b86d", name: { ko: "민트 클로버", en: "Mint Clover" }, desc: { ko: "싱그러운 초록빛 헤어.", en: "Fresh mint-clover green hair." } },
  { id: "sun", price: 70, swatch: "#f4cf45", name: { ko: "햇살 노랑", en: "Sunny Yellow" }, desc: { ko: "반짝이는 노란 금발 헤어.", en: "Bright sunny yellow-blonde hair." } },
];
export const SHOP_OUTFIT_COLORS = [
  { id: "default", price: 0, swatch: "#ff9acb", name: { ko: "캐릭터 기본 의상", en: "Character Default Outfit" }, desc: { ko: "캐릭터 고유 파스텔 의상을 사용해요.", en: "Use each character's signature pastel outfit." } },
  { id: "coral", price: 45, swatch: "#ff7b68", name: { ko: "코랄 캔디", en: "Coral Candy" }, desc: { ko: "말랑한 코랄 핑크 의상.", en: "Soft coral-pink outfit colors." } },
  { id: "ocean", price: 55, swatch: "#4f74ec", name: { ko: "파란 소다", en: "Blue Soda" }, desc: { ko: "시원한 소다 블루 의상.", en: "Cool soda-blue outfit colors." } },
  { id: "leaf", price: 55, swatch: "#67c96b", name: { ko: "클로버 그린", en: "Clover Green" }, desc: { ko: "포근한 클로버 그린 의상.", en: "Cozy clover-green outfit colors." } },
  { id: "lemon", price: 55, swatch: "#f4d75b", name: { ko: "레몬 크림", en: "Lemon Cream" }, desc: { ko: "밝고 포근한 레몬 크림 의상.", en: "Bright lemon-cream outfit colors." } },
  { id: "lavender", price: 65, swatch: "#a889e8", name: { ko: "라벤더 구름", en: "Lavender Cloud" }, desc: { ko: "몽글몽글한 라벤더 의상.", en: "Dreamy lavender-cloud outfit colors." } },
];

export const SHOP_KARTS = [
  {
    id: "default",
    price: 0,
    swatch: "#ff8fb8",
    accent: "#ffe28a",
    name: { ko: "기본 몽글 카트", en: "Classic Monggle Kart" },
    desc: {
      ko: "각 몽글 레이서에게 딱 맞춘 개성 만점 기본 카트예요.",
      en: "Signature custom chassis tailored to each animal racer.",
    },
  },
  {
    id: "cake",
    price: 120,
    swatch: "#ff7aa8",
    accent: "#fff7e8",
    name: { ko: "딸기 케이크카", en: "Strawberry Cake Car" },
    desc: {
      ko: "폭신한 생크림 테두리와 통딸기 스포일러가 달린 달콤 카트!",
      en: "Whipped cream frosting trim and plump strawberry spoiler.",
    },
  },
  {
    id: "sleigh",
    price: 180,
    swatch: "#e84452",
    accent: "#ffd166",
    name: { ko: "루돌프 썰매카", en: "Rudolph Sleigh Car" },
    desc: {
      ko: "황금 썰매 러너와 반짝이는 빨간 코, 사슴뿔이 멋진 겨울 카트!",
      en: "Golden sleigh runners, glowing red nose, and festive antlers.",
    },
  },
  {
    id: "acorn",
    price: 220,
    swatch: "#c77d3b",
    accent: "#7bc96f",
    name: { ko: "황금 도토리카", en: "Golden Acorn Car" },
    desc: {
      ko: "반질반질 도토리 보닛과 싱그러운 나뭇잎 날개가 달린 숲속 카트!",
      en: "Polished acorn nose and crisp woodland leaf side wings.",
    },
  },
  {
    id: "cloudjet",
    price: 300,
    swatch: "#75d5ff",
    accent: "#ffb6e1",
    name: { ko: "뭉게 제트카", en: "Cloud Jet Car" },
    desc: {
      ko: "뭉게구름 사이드포드와 무지개 아치 날개를 품은 하늘 제트 카트!",
      en: "Fluffy cloud sidepods with a pastel rainbow jet spoiler.",
    },
  },
  {
    id: "crown",
    price: 420,
    swatch: "#ffca3a",
    accent: "#ff6b9d",
    name: { ko: "로열 크라운카", en: "Royal Crown Car" },
    desc: {
      ko: "황금 왕관 엠블럼과 벨벳 쿠션이 빛나는 그랑프리 챔피언 카트!",
      en: "Golden crown crest and velvet trim fit for a grand champion.",
    },
  },
  {
    id: "bubblecar",
    price: 360,
    swatch: "#8fe8ff",
    accent: "#ff91c8",
    name: { ko: "버블 팝카", en: "Bubble Pop Car" },
    desc: { ko: "투명 버블 보닛과 톡톡 튀는 도넛 범퍼가 귀여운 카트!", en: "A glossy bubble bonnet with playful donut bumpers." },
  },
  {
    id: "rainbow",
    price: 520,
    swatch: "#ff9bcf",
    accent: "#7ce8a2",
    name: { ko: "무지개 리본카", en: "Rainbow Ribbon Car" },
    desc: { ko: "알록달록 리본 스포일러가 춤추는 특별 한정 카트!", en: "A limited pastel kart with a dancing ribbon spoiler." },
  },
];

export const SHOP_ACCESSORIES = [
  {
    id: "none",
    price: 0,
    swatch: "#e8dff5",
    accent: "#9f87c4",
    name: { ko: "기본 스타일", en: "Default Look" },
    desc: {
      ko: "캐릭터 고유의 귀엽고 깔끔한 모습 그대로 달려요.",
      en: "Keep your racer's natural signature look.",
    },
  },
  {
    id: "tiara",
    price: 80,
    swatch: "#ffd54f",
    accent: "#ff85b3",
    name: { ko: "반짝 티아라", en: "Sparkle Tiara" },
    desc: {
      ko: "보석이 총총 박힌 작은 황금 티아라를 머리 위에 얹어요.",
      en: "A dainty golden tiara studded with pastel gems.",
    },
  },
  {
    id: "flower",
    price: 90,
    swatch: "#ffffff",
    accent: "#ffd94a",
    name: { ko: "데이지 꽃핀", en: "Daisy Hairpin" },
    desc: {
      ko: "햇살 아래 살랑거리는 화사한 흰 데이지 꽃핀이에요.",
      en: "A sunny white daisy bloom pinned beside the ear.",
    },
  },
  {
    id: "santa",
    price: 120,
    swatch: "#ef476f",
    accent: "#ffffff",
    name: { ko: "산타 모자", en: "Santa Hat" },
    desc: {
      ko: "폭신한 하얀 방울이 달린 포근한 크리스마스 산타 모자!",
      en: "A cozy crimson holiday cap with a fluffy white pom-pom.",
    },
  },
  {
    id: "propeller",
    price: 150,
    swatch: "#59c3ff",
    accent: "#ffcf48",
    name: { ko: "빙글 프로펠러", en: "Spinning Propeller" },
    desc: {
      ko: "달릴수록 신나게 빙글빙글 돌아가는 알록달록 프로펠러 모자!",
      en: "A playful beanie with a spinning rainbow propeller on top.",
    },
  },
  {
    id: "wings",
    price: 220,
    swatch: "#fff9ff",
    accent: "#a9e4ff",
    name: { ko: "아기 천사 날개", en: "Angel Wings" },
    desc: {
      ko: "등 뒤에서 몽글몽글 펼쳐지는 폭신한 아기 천사 날개예요.",
      en: "Soft layered feather wings perched gently on the back.",
    },
  },
  {
    id: "halo",
    price: 280,
    swatch: "#ffe066",
    accent: "#fff6bd",
    name: { ko: "몽글 엔젤링", en: "Golden Halo" },
    desc: {
      ko: "머리 위에서 둥실둥실 빛나는 황금빛 천사 고리예요.",
      en: "A glowing golden ring floating cheerfully above the head.",
    },
  },
  {
    id: "ribbon",
    price: 110,
    swatch: "#ff83b8",
    accent: "#ffd34e",
    name: { ko: "양쪽 리본핀", en: "Twin Ribbon Clips" },
    desc: { ko: "양쪽 머리에 폭신한 리본을 콕 꽂아요.", en: "Two soft ribbons tucked into the hair." },
  },
  {
    id: "starclip",
    price: 130,
    swatch: "#ffe066",
    accent: "#ff9ec4",
    name: { ko: "별빛 머리핀", en: "Starlight Clip" },
    desc: { ko: "반짝이는 별 장식이 앞머리를 밝혀줘요.", en: "A tiny sparkling star lights up the fringe." },
  },
  {
    id: "bearcap",
    price: 170,
    swatch: "#c99163",
    accent: "#fff0c7",
    name: { ko: "포근 곰돌이 모자", en: "Cozy Bear Cap" },
    desc: { ko: "동그란 귀가 달린 포근한 곰돌이 모자예요.", en: "A cozy cap with two round bear ears." },
  },
  {
    id: "backpack",
    price: 190,
    swatch: "#8ad8ff",
    accent: "#ff91c8",
    name: { ko: "구름 미니 백팩", en: "Cloud Mini Backpack" },
    desc: { ko: "등 뒤에 작은 구름 백팩을 메고 달려요.", en: "A tiny cloud backpack bounces on the back." },
  },
];

export function getHairColorItem(id) { return SHOP_HAIR_COLORS.find((x) => x.id === id) || SHOP_HAIR_COLORS[0]; }
export function getOutfitColorItem(id) { return SHOP_OUTFIT_COLORS.find((x) => x.id === id) || SHOP_OUTFIT_COLORS[0]; }


export function getKartItem(id) {
  return SHOP_KARTS.find((k) => k.id === id) || SHOP_KARTS[0];
}

export function getAccessoryItem(id) {
  return SHOP_ACCESSORIES.find((a) => a.id === id) || SHOP_ACCESSORIES[0];
}

export function calcRaceCoins(place, trackCoins = 0) {
  const idx = Math.max(0, Math.min(PLACE_REWARDS.length - 1, (place || 6) - 1));
  const placeCoins = PLACE_REWARDS[idx];
  const bonusCoins = Math.max(0, Math.floor(trackCoins || 0)) * TRACK_COIN_VALUE;
  return {
    placeCoins,
    trackCoinCount: Math.max(0, Math.floor(trackCoins || 0)),
    bonusCoins,
    totalCoins: placeCoins + bonusCoins,
  };
}
