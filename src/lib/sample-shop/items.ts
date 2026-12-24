import type { DeliveryRules } from "@/lib/delivery";

/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  /** 상품명 위에 나오는 영어 이름. */
  label?: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 옵션 조합마다 값이 다를 때. 값을 `/` 로 잇고, 싼 것부터 적는다. */
  prices?: Record<string, number>;
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  /** 아래 `colors` 의 이름. */
  colors?: string[];
  /** 준비에 걸리는 날. 0 이면 마감 전 주문을 당일에 보낸다. 가게를 여는 날만 센다. */
  leadDays?: number;
  /** 나오는 달. 비우면 일 년 내내. */
  months?: number[];
  /** 보내는 요일(0 이 일요일). 비우면 가게를 여는 날마다. */
  weekdays?: number[];
  /** 정기구독. 옵션 값마다 몇 번을 며칠마다 보내는지. */
  plans?: { value: string; times: number; every: number }[];
  /** 사기 전에 꼭 알아야 할 점. 구매 단추 위와 장바구니에 나온다. */
  caution?: string;
  flowers?: [name: string, text: string][];
  howto?: string[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 견본 사진의 크기. 종류는 파일 이름으로 안다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (/^banner.+-m\./.test(file)) return [1080, 1350];
  if (file.startsWith("banner")) return [1900, 760];
  if (file.startsWith("hand-cut")) return [1500, 1000];
  return [1000, 1250];
}

export const categories: { id: string; name: string; image?: string }[] = [
  { id: "bouquet", name: "꽃다발" },
  { id: "branch", name: "가지와 잎" },
  { id: "subscription", name: "정기구독" },
];

export const colors = [
  { name: "흰색", color: "#f6f3ea" },
  { name: "분홍", color: "#e7b3aa" },
  { name: "빨강", color: "#7c1424" },
  { name: "살구", color: "#ebb684" },
  { name: "노랑", color: "#e4bf3f" },
  { name: "파랑", color: "#a7bfe0" },
  { name: "보라", color: "#bca3cc" },
  { name: "초록", color: "#6d8557" },
];

/** 받는 날을 정하는 규칙. 달력, 목록, 주문서와 서버가 함께 쓴다. */
export const delivery: DeliveryRules = {
  cutoff: "14:00",
  closedWeekdays: [0],
  closedDates: [],
  days: 45,
  area: "배송 지역과 방법을 적어 주세요",
};

/** 빈 카드 사진과, 사진 안에서 카드가 놓인 자리(%). */
export const card = { image: "card.webp", left: 14, top: 49, width: 72 };

/** 가게의 하루. 첫 사진은 가로 3:2, 나머지는 세로 4:5. */
export const notes: { image: string; title: string; text: string }[] = [
  {
    image: "hand-cut.webp",
    title: "줄기는 길게",
    text: "들어온 길이 그대로 두고 끝만 비스듬히 잘라요.",
  },
  {
    image: "hand-strip.webp",
    title: "아래 잎은 떼고",
    text: "물에 잠기는 잎이 없어야 물이 오래 맑아요.",
  },
  {
    image: "hand-tie.webp",
    title: "리본은 한 번만",
    text: "풀어서 바로 화병에 꽂을 수 있게 묶어요.",
  },
];

const APRIL = [12, 1, 2, 3, 4];
const shots = (id: string, ...more: string[]) => [
  `${id}.webp`,
  `${id}-near.webp`,
  ...more,
];
const stems = (prices: Record<string, number>) => ({
  price: Object.values(prices)[0],
  options: [{ name: "줄기", values: Object.keys(prices) }],
  prices,
});
const box = {
  image: "box.webp",
  title: "누운 채로 도착해요",
  text: "줄기를 꺾지 않고 긴 상자에 눕혀 보내요.",
};
const wrap = {
  image: "wrap.webp",
  title: "흰 종이 한 겹",
  text: "포장은 얇게 해요. 카드는 리본 아래에 끼워 드려요.",
};
const care = [
  "받으면 바로 줄기 끝을 1cm쯤 비스듬히 잘라요.",
  "물은 화병의 3분의 1만 채우고 이틀에 한 번 갈아요.",
];

export const items: SampleItem[] = [
  {
    id: "french-tulip",
    label: "French Tulip",
    name: "프렌치 튤립",
    category: "bouquet",
    ...stems({ "열다섯 대": 58000, "서른 대": 109000 }),
    colors: ["분홍", "살구"],
    leadDays: 1,
    months: APRIL,
    description:
      "일반 튤립보다 줄기와 꽃송이가 길어요. 화병에 꽂아 두면 며칠 동안 더 자라며 천천히 휘어요.",
    images: shots("french-tulip", "banner-1-m.webp"),
    flowers: [["프렌치 튤립", "연분홍에 살굿빛이 번진 꽃잎"]],
    howto: [
      ...care,
      "빛 쪽으로 휘는 꽃이에요. 하루에 한 번 화병을 돌려 주세요.",
    ],
    scenes: [wrap, box],
  },
  {
    id: "garden-rose",
    label: "Garden Rose",
    name: "버건디 가든 로즈",
    category: "bouquet",
    ...stems({ "열두 대": 69000, "스물네 대": 129000 }),
    colors: ["빨강"],
    leadDays: 0,
    description:
      "검붉은 꽃잎이 겹겹이 열리는 장미예요. 반쯤 핀 것으로 골라 받은 뒤에 활짝 피어요.",
    images: shots("garden-rose", "banner-2-m.webp"),
    flowers: [["가든 로즈", "짙은 와인빛, 가시는 손질해서 보내요"]],
    howto: [...care, "겉잎이 상하면 한두 장 떼어 내요. 속은 그대로예요."],
    scenes: [wrap, box],
  },
  {
    id: "white-calla",
    label: "White Calla",
    name: "화이트 카라",
    category: "bouquet",
    ...stems({ "열 대": 65000, "스무 대": 119000 }),
    colors: ["흰색"],
    leadDays: 1,
    description:
      "잎 없이 줄기와 꽃만으로 충분한 꽃이에요. 한 대씩 나눠 꽂아도 좋아요.",
    images: shots("white-calla", "banner-3-m.webp"),
    flowers: [["카라", "말려 올라간 흰 꽃과 굵고 매끈한 줄기"]],
    howto: [
      "받으면 바로 줄기 끝을 1cm쯤 잘라요.",
      "물은 손가락 두 마디만 담아요. 깊으면 줄기가 물러요.",
    ],
    scenes: [box, wrap],
  },
  {
    id: "ranunculus",
    label: "Ranunculus",
    name: "살구 라넌큘러스",
    category: "bouquet",
    ...stems({ "열다섯 대": 49000, "서른 대": 92000 }),
    colors: ["살구", "노랑"],
    leadDays: 0,
    months: APRIL,
    description:
      "얇은 꽃잎이 백 장쯤 겹친 겨울 꽃이에요. 단단한 봉오리도 며칠이면 열려요.",
    images: shots("ranunculus"),
    flowers: [["라넌큘러스", "살굿빛과 버터색을 섞어서"]],
    howto: [...care, "줄기 속이 비어 있어요. 물을 얕게 담아 주세요."],
    scenes: [wrap, box],
  },
  {
    id: "white-anemone",
    label: "White Anemone",
    name: "화이트 아네모네",
    category: "bouquet",
    ...stems({ "열다섯 대": 52000, "서른 대": 98000 }),
    colors: ["흰색"],
    leadDays: 0,
    months: [11, ...APRIL],
    description:
      "흰 꽃잎 한가운데가 까매요. 낮에는 벌어지고 밤에는 오므라들어요.",
    images: shots("white-anemone"),
    flowers: [["아네모네", "흰 꽃잎과 까만 가운데"]],
    howto: [...care, "따뜻하면 빨리 져요. 난방기에서 떨어진 곳에 두세요."],
    scenes: [wrap, box],
  },
  {
    id: "delphinium",
    label: "Delphinium",
    name: "델피니움",
    category: "bouquet",
    ...stems({ "아홉 대": 62000, "열여덟 대": 115000 }),
    colors: ["파랑"],
    leadDays: 2,
    weekdays: [2, 4, 6],
    description:
      "옅은 하늘빛 꽃이 줄기를 따라 층층이 달려요. 바닥에 두는 큰 화병에 잘 어울려요.",
    images: shots("delphinium", "banner-4-m.webp"),
    flowers: [["델피니움", "옅은 하늘색, 한 대가 팔 길이만큼 길어요"]],
    howto: [...care, "아래 꽃부터 져요. 진 꽃을 훑어 내면 위가 이어서 피어요."],
    scenes: [box, wrap],
  },
  {
    id: "carnation",
    label: "Dusty Carnation",
    name: "더스티 카네이션",
    category: "bouquet",
    ...stems({ "열여섯 대": 38000, "서른두 대": 72000 }),
    colors: ["분홍"],
    leadDays: 0,
    description:
      "빛바랜 장밋빛 카네이션만 모았어요. 꽃 중에서도 오래가는 편이에요.",
    images: shots("carnation"),
    flowers: [["카네이션", "가장자리가 잘게 갈라진 빛바랜 분홍"]],
    howto: [...care, "마디 바로 위를 자르면 물을 더 잘 먹어요."],
    scenes: [wrap, box],
  },
  {
    id: "sweet-pea",
    label: "Sweet Pea",
    name: "스위트피",
    category: "bouquet",
    ...stems({ "스무 대": 46000, "마흔 대": 86000 }),
    colors: ["보라"],
    leadDays: 1,
    months: APRIL,
    weekdays: [3, 5, 6],
    description:
      "나비 같은 꽃잎에서 비누처럼 맑은 향이 나요. 작은 방에 두면 향이 가득해요.",
    images: shots("sweet-pea"),
    flowers: [["스위트피", "연보라와 흐린 자주를 섞어서"]],
    howto: [...care, "꽃잎이 얇아요. 물을 뿌리지 말고 줄기에만 주세요."],
    scenes: [wrap, box],
  },
  {
    id: "white-lily",
    label: "White Lily",
    name: "화이트 릴리",
    category: "bouquet",
    ...stems({ "여섯 대": 56000, "열두 대": 104000 }),
    colors: ["흰색"],
    leadDays: 1,
    caution:
      "백합은 고양이에게 위험해요. 꽃가루와 꽃병의 물도 해로워요. 고양이가 있는 집에는 보내지 마세요.",
    description:
      "한 대에 서너 송이가 차례로 피어요. 봉오리일 때 보내니 피는 순서를 지켜볼 수 있어요.",
    images: shots("white-lily"),
    flowers: [["오리엔탈 백합", "크고 흰 꽃, 향이 진해요"]],
    howto: [
      ...care,
      "꽃이 벌어지면 꽃가루를 휴지로 떼어 내요. 옷에 묻으면 잘 지워지지 않아요.",
    ],
    scenes: [box, wrap],
  },
  {
    id: "green-branch",
    label: "Green Branch",
    name: "유칼립투스와 올리브",
    category: "branch",
    ...stems({ "한 다발": 34000, "두 다발": 64000 }),
    colors: ["초록"],
    leadDays: 0,
    description:
      "꽃 없이 잎만 묶었어요. 물에 꽂아 두다가 그대로 말려도 예뻐요.",
    images: shots("green-branch"),
    flowers: [
      ["유칼립투스", "동그란 은빛 잎"],
      ["올리브 가지", "가늘고 긴 잎"],
      ["고사리", "가장자리를 채우는 가벼운 잎"],
    ],
    howto: care,
    scenes: [wrap, box],
  },
  {
    id: "mimosa",
    label: "Mimosa",
    name: "미모사 가지",
    category: "branch",
    ...stems({ "한 다발": 44000, "두 다발": 82000 }),
    colors: ["노랑"],
    leadDays: 1,
    months: [1, 2, 3],
    description: "겨울 끝에 잠깐 나오는 노란 가지예요. 마르면서 색이 짙어져요.",
    images: shots("mimosa"),
    flowers: [["미모사", "솜털 같은 노란 꽃과 은빛 잎"]],
    howto: [
      "받은 날은 물을 넉넉히 담아 두세요.",
      "사흘쯤 지나 물을 빼고 그대로 말려요.",
    ],
    scenes: [wrap, box],
  },
  {
    id: "peony",
    label: "Peony",
    name: "작약",
    category: "bouquet",
    ...stems({ "일곱 대": 72000, "열네 대": 135000 }),
    colors: ["분홍"],
    leadDays: 2,
    months: [4, 5, 6],
    description:
      "봄에 두 달 남짓만 나와요. 주먹만 한 봉오리가 하루 이틀 사이에 활짝 열려요.",
    images: shots("peony"),
    flowers: [["작약", "옅은 조개빛 분홍"]],
    howto: [
      ...care,
      "봉오리가 끈적하면 젖은 천으로 닦아 주세요. 더 잘 피어요.",
    ],
    scenes: [wrap, box],
  },
  {
    id: "window-stems",
    label: "Window Stems",
    name: "창가 구독",
    category: "subscription",
    price: 168000,
    options: [
      { name: "주기", values: ["2주마다 4번", "매주 4번", "매주 8번"] },
    ],
    prices: { "2주마다 4번": 168000, "매주 4번": 168000, "매주 8번": 320000 },
    plans: [
      { value: "2주마다 4번", times: 4, every: 14 },
      { value: "매주 4번", times: 4, every: 7 },
      { value: "매주 8번", times: 8, every: 7 },
    ],
    leadDays: 1,
    description:
      "그때 가장 좋은 꽃으로 한 다발씩 골라 보내요. 넓은 화병 하나를 채우는 양이에요.",
    images: ["window-stems.webp"],
    flowers: [["계절 꽃 한 다발", "두세 가지를 섞어 열다섯 대 안팎"]],
    howto: care,
    scenes: [box],
  },
  {
    id: "few-stems",
    label: "Few Stems",
    name: "세 대 구독",
    category: "subscription",
    price: 76000,
    options: [{ name: "주기", values: ["2주마다 4번", "매주 4번"] }],
    prices: { "2주마다 4번": 76000, "매주 4번": 76000 },
    plans: [
      { value: "2주마다 4번", times: 4, every: 14 },
      { value: "매주 4번", times: 4, every: 7 },
    ],
    leadDays: 1,
    description: "줄기가 긴 꽃 세 대만 보내요. 입구가 좁은 병 하나면 충분해요.",
    images: ["few-stems.webp"],
    flowers: [["계절 꽃 세 대", "한 가지 꽃에 잎 하나를 더해서"]],
    howto: care,
    scenes: [box],
  },
];

/** `title` 은 줄기 아래에 기울여 놓는 영어 꽃 이름이다. `category` 나 `product`, `href` 하나를 고른다. */
export const banners: {
  /** 가로 5:2. 꽃은 왼쪽, 줄기는 한가운데 높이로 오른쪽 끝까지. 위아래 4분의 1은 비워 둔다. */
  image: string;
  /** 휴대폰용 세로 4:5. 꽃은 오른쪽 위, 왼쪽 3분의 1은 비워 둔다. 비우면 가로 사진을 쓴다. */
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  category?: string;
  product?: string;
  href?: string;
}[] = [
  {
    image: "banner-1.webp",
    mobileImage: "banner-1-m.webp",
    color: "#e6cdc9",
    title: "French Tulip",
    text: "프렌치 튤립, 4월까지",
    product: "french-tulip",
  },
  {
    image: "banner-2.webp",
    mobileImage: "banner-2-m.webp",
    color: "#e6cdc9",
    title: "Garden Rose",
    text: "버건디 가든 로즈, 당일 배송",
    product: "garden-rose",
  },
  {
    image: "banner-3.webp",
    mobileImage: "banner-3-m.webp",
    color: "#e6cdc9",
    title: "White Calla",
    text: "화이트 카라, 일 년 내내",
    product: "white-calla",
  },
  {
    image: "banner-4.webp",
    mobileImage: "banner-4-m.webp",
    color: "#e6cdc9",
    title: "Delphinium",
    text: "델피니움, 화·목·토요일",
    product: "delphinium",
  },
];

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "흰 꽃과 잎",
    items: ["white-calla", "white-anemone", "white-lily", "green-branch"],
  },
];

/** 상품마다 「상품 정보」 아래에 붙는다. 판매하기 전에 채울 자리다. */
export const legalFacts: [name: string, value: string][] = [
  ["크기", "줄기 길이와 다발 폭을 적어 주세요"],
  ["원산지", "꽃마다 국산인지 수입인지 적어 주세요"],
  ["배송", "배송 지역, 방법, 배송비를 적어 주세요"],
  ["교환과 환불", "시든 꽃을 받았을 때의 기준을 적어 주세요"],
  ["판매자", "상호와 연락처를 적어 주세요"],
];

export const detailNotice =
  "견본 상품이에요. 사진은 AI로 만들었고 이름, 가격, 나오는 철은 예시예요.";
