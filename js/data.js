// ============================================================
// data.js - Sample Data & Database Utilities for Team Order Hub
// ============================================================

/**
 * Default team members with positions
 */
const DEFAULT_MEMBERS = [
  { id: 'm1', name: '박승우', position: '팀장', isDefault: true },
  { id: 'm2', name: '함명주', position: '차장', isDefault: true },
  { id: 'm3', name: '정명호', position: '차장', isDefault: true },
  { id: 'm4', name: '김정애', position: '차장', isDefault: true },
  { id: 'm5', name: '손형락', position: '과장', isDefault: true },
  { id: 'm6', name: '서동원', position: '과장', isDefault: true },
  { id: 'm7', name: '박정진', position: '과장', isDefault: true },
  { id: 'm8', name: '권종호', position: '과장', isDefault: true },
  { id: 'm9', name: '김동은', position: '사원', isDefault: true },
];

/**
 * Dope Coffee Roasters full menu data (from menu images)
 * Prices are in thousands of KRW (e.g., 2.0 = ₩2,000)
 */
const DOPE_COFFEE_DATA = {
  id: 'dope-coffee',
  name: '도프커피',
  nameEn: 'Dope Coffee Roasters',
  categories: [
    {
      name: 'AMERICANO',
      emoji: '☕',
      items: [
        { name: '블랙', desc: '다크초콜렛, 카라멜, 피넛', price: 2.0 },
        { name: '화이트', desc: '밀크초콜렛, 아몬드, 소프트', price: 2.3 },
        { name: '레드', desc: '블루베리, 딸기, 캔디', price: 2.8 },
        { name: '디카페인', desc: '흑설탕', price: 3.0 },
        { name: '꿀아메리카노', price: 2.8 },
        { name: '아샷추', price: 3.8 },
        { name: '헤이즐넛 아메리카노', price: 2.8 },
      ]
    },
    {
      name: 'LATTE',
      emoji: '🥛',
      items: [
        { name: '블랙', price: 3.3 },
        { name: '화이트', price: 3.3 },
        { name: '레드', price: 3.8 },
        { name: '디카페인', price: 3.8 },
        { name: '카푸치노', price: 3.3 },
        { name: '오트 라떼', price: 3.8 },
        { name: '소이 라떼', price: 3.8 },
        { name: '카페모카', price: 3.8 },
        { name: '연유 라떼', price: 3.8 },
        { name: '바닐라 라떼', price: 3.8 },
        { name: '카라멜 라떼', price: 3.8 },
        { name: '헤이즐넛 라떼', price: 3.8 },
        { name: '아이스크림 라떼', price: 4.5 },
        { name: '스팀 밀크', price: 2.0 },
      ]
    },
    {
      name: 'NONCOFFEE',
      emoji: '🍫',
      items: [
        { name: '민트 초코', price: 3.8 },
        { name: '녹차 라떼', price: 4.0 },
        { name: '오렌지 라떼', price: 4.0 },
        { name: '망고 라떼', price: 4.0 },
        { name: '오곡 라떼', price: 4.0 },
        { name: '이천 쌀 라떼', price: 4.0 },
        { name: '토피넛 라떼', price: 4.0 },
        { name: '아쌈 허니 밀크티', price: 4.0 },
        { name: '루이보스 밀크티', price: 4.0 },
      ]
    },
    {
      name: 'CREAM',
      emoji: '🍦',
      items: [
        { name: '아인슈페너', price: 4.0 },
        { name: '피칸크림 라떼', price: 4.5 },
      ]
    },
    {
      name: 'SIGNATURE',
      emoji: '⭐',
      items: [
        { name: '도프 오렌지', price: 4.3 },
        { name: '도프 베리', price: 4.3 },
        { name: '도프 피치', price: 4.3 },
        { name: '도프 초코', price: 4.3 },
      ]
    },
    {
      name: 'TEA',
      emoji: '🍵',
      items: [
        { name: '허브티', desc: '캐모마일 / 페퍼민트', price: 3.5 },
        { name: '블랙티', desc: '다즐링 / 얼그레이 / 디카페인 홍차', price: 3.5 },
        { name: '루이보스바닐라', price: 3.5 },
        { name: '자스민', price: 3.5 },
        { name: '녹차', price: 3.5 },
        { name: '복숭아 아이스티', price: 3.3 },
        { name: '레몬차', price: 3.8 },
        { name: '자몽차', price: 3.8 },
        { name: '오렌지차', price: 3.8 },
        { name: '유자차', price: 3.8 },
        { name: '대추차', price: 3.8 },
        { name: '생강차', price: 3.8 },
        { name: '레몬생강차', price: 3.8 },
        { name: '레몬유자차', price: 3.8 },
        { name: '오미자차', price: 3.8 },
      ]
    },
    {
      name: 'ADE',
      emoji: '🍋',
      items: [
        { name: '자몽 에이드', price: 4.0 },
        { name: '레몬 에이드', price: 4.0 },
        { name: '오렌지 에이드', price: 4.0 },
        { name: '유자 에이드', price: 4.0 },
        { name: '오미자 에이드', price: 4.0 },
      ]
    },
    {
      name: '100% SQUEEZED JUICE',
      emoji: '🍊',
      items: [
        { name: 'ABC주스', price: 4.8 },
        { name: '사과 당근 주스', price: 4.7 },
        { name: '당근 비트 주스', price: 4.7 },
        { name: '사과 비트 주스', price: 4.7 },
        { name: '오렌지 사과 주스', price: 4.0 },
        { name: '사과 100% 주스', price: 4.7 },
        { name: '당근 100% 주스', price: 4.3 },
        { name: '오렌지 100% 주스', price: 4.0 },
      ]
    },
    {
      name: 'FRESH JUICE',
      emoji: '🧃',
      items: [
        { name: '자몽 주스', price: 4.5 },
        { name: '망고 주스', price: 4.3 },
        { name: '바나나 주스', price: 4.3 },
        { name: '딸기 바나나 주스', price: 4.3 },
        { name: '초코 바나나 주스', price: 4.3 },
      ]
    },
    {
      name: 'SMOOTHIE AND SHAKE',
      emoji: '🥤',
      items: [
        { name: '요거트', desc: '플레인, 딸기, 블루베리, 망고', price: 4.5 },
        { name: '유자 스무디', price: 4.3 },
        { name: '이천쌀 스무디', price: 4.5 },
        { name: '바닐라 쉐이크', price: 4.5 },
        { name: '오레오 쉐이크', price: 4.5 },
        { name: '에스프레소 쉐이크', price: 4.5 },
      ]
    },
    {
      name: 'ICECREAM',
      emoji: '🍨',
      items: [
        { name: '소프트', price: 3.0 },
        { name: '초코', price: 3.7 },
        { name: '얼그레이', price: 3.5 },
        { name: '로투스', price: 3.7 },
        { name: '오레오', price: 3.7 },
        { name: '돼지바', price: 3.7 },
        { name: '망고', price: 3.7 },
        { name: '인절미', price: 3.7 },
        { name: '콘푸로스트 연유', price: 3.7 },
        { name: '카라멜 그래놀라', price: 3.7 },
        { name: '아포가토', price: 3.5 },
      ]
    },
    {
      name: 'YOGURT ICECREAM',
      emoji: '🍧',
      items: [
        { name: '도프 요거트', price: 3.8 },
        { name: '내맘대로 도프 요거트', price: 3.8 },
        { name: '초코쉘 요거트', price: 5.3 },
        { name: '딸기 듬뿍 요거트', price: 6.3 },
        { name: '망고 듬뿍 요거트', price: 6.3 },
        { name: '계절과일 듬뿍 요거트', price: 6.8 },
        { name: '오레오 듬뿍 요거트', price: 6.3 },
        { name: '초코 듬뿍 요거트', price: 6.3 },
        { name: '꿀자몽 그래놀라 요거트', price: 6.3 },
        { name: '녹차 치즈 브라우니 요거트', price: 6.3 },
        { name: '카라멜 로투스 요거트', price: 6.3 },
        { name: '달달 돼지바 요거트', price: 5.8 },
      ]
    },
    {
      name: 'ADD',
      emoji: '➕',
      items: [
        { name: '샷추가', price: 0.5 },
        { name: '사이즈업', price: 1.0 },
        { name: '디카페인 변경', price: 0.5 },
        { name: '두유 변경', desc: '스윗, 무당', price: 0.5 },
        { name: '오트밀크 변경', price: 0.5 },
        { name: '시럽 추가', desc: '카라멜, 바닐라, 헤이즐넛', price: 0.5 },
      ]
    },
  ]
};

/**
 * Onepermil menu data
 */
const ONEPERMIL_DATA = {
  id: 'onepermil',
  name: '원퍼밀',
  nameEn: 'Onepermil',
  categories: [
    {
      name: 'AUTUMN (시즌)',
      emoji: '🍁',
      items: [
        { name: '시나몬 오텀 라떼', price: 4.2 },
        { name: '스트로베리 말차 라떼', price: 4.7 },
        { name: '초코 말차 라떼', price: 4.7 },
        { name: '말차 라떼', price: 4.5 }
      ]
    },
    {
      name: 'ESPRESSO',
      emoji: '☕',
      items: [
        { name: '아메리카노 (다크/스페셜)', price: 2.5 },
        { name: '디카페인 아메리카노', price: 3.0 },
        { name: '플랫 화이트 (300ml)', price: 3.0 },
        { name: '카푸치노 HOT', price: 3.2 },
        { name: '카페 라떼', price: 3.2 },
        { name: '오트 라떼', price: 4.2 },
        { name: '바닐라 라떼', price: 3.9 },
        { name: '카페 모카', price: 3.9 },
        { name: '더블 카라멜 라떼', price: 3.9 },
        { name: '연유 라떼', price: 3.5 }
      ]
    },
    {
      name: 'SIGNATURE',
      emoji: '🌟',
      items: [
        { name: '엑설런트 라떼 ICE (300ml)', price: 3.9 },
        { name: '오렌지 웨이브 커피 ICE', price: 3.6 }
      ]
    },
    {
      name: 'COLD BREW',
      emoji: '🧊',
      items: [
        { name: '콜드브루 ICE', price: 3.5 },
        { name: '콜드브루 라떼 ICE', price: 3.9 },
        { name: '콜드브루 돌체 라떼 ICE', price: 4.2 },
        { name: '콜드브루 오트 라떼 ICE', price: 4.8 },
        { name: '아인슈페너 ICE', price: 3.9 }
      ]
    },
    {
      name: 'NON COFFEE',
      emoji: '🥛',
      items: [
        { name: '오곡 라떼', price: 3.9 },
        { name: '딸기 듬뿍 쥬스 ICE', price: 4.5 },
        { name: '딸기 듬뿍 라떼 ICE', price: 4.2 },
        { name: '우롱 밀크티', price: 3.9 },
        { name: '리얼 쇼콜라 라떼', price: 3.9 },
        { name: '제주 말차 라떼', price: 4.5 },
        { name: '더블 바닐라 밀크', price: 3.9 }
      ]
    },
    {
      name: 'ADE',
      emoji: '🍹',
      items: [
        { name: '레몬 에이드 ICE', price: 3.9 },
        { name: '자몽 에이드 ICE', price: 3.9 },
        { name: '청포도 에이드 ICE', price: 3.9 },
        { name: '톡톡 체리콕 ICE', price: 3.5 }
      ]
    },
    {
      name: 'TEA',
      emoji: '🍵',
      items: [
        { name: '원퍼밀 아이스티 ICE', price: 3.5 },
        { name: '캐모마일', price: 3.4 },
        { name: '페퍼민트', price: 3.4 },
        { name: '얼그레이', price: 3.4 },
        { name: '유자차', price: 3.2 },
        { name: '자몽차', price: 3.2 }
      ]
    },
    {
      name: 'BLENDING TEA',
      emoji: '🍯',
      items: [
        { name: '블랙 허니 자몽티', price: 4.2 },
        { name: '핑크 리치티', price: 4.2 },
        { name: '레몬 상큼 민트티', price: 4.2 }
      ]
    },
    {
      name: 'FRAPPUCCINO',
      emoji: '🥤',
      items: [
        { name: '다크 초코', price: 4.5 },
        { name: '더블 바닐라', price: 4.5 },
        { name: '쿠앤크 오레오', price: 4.8 },
        { name: '민트초코', price: 4.8 },
        { name: '제주 말차', price: 5.0 }
      ]
    },
    {
      name: 'SMOOTHIE',
      emoji: '🍧',
      items: [
        { name: '딸기 스무디', price: 4.3 },
        { name: '망고 스무디', price: 4.3 },
        { name: '플레인 요거트 스무디', price: 4.5 },
        { name: '딸기 요거트 스무디', price: 4.5 },
        { name: '망고 요거트 스무디', price: 4.5 }
      ]
    },
    {
      name: 'DESSERT',
      emoji: '🍞',
      items: [
        { name: '치아바타', price: 6.5 },
        { name: '잠봉뵈르', price: 6.9 },
        { name: '루꼴라 잠봉뵈르', price: 7.5 },
        { name: '카야버터 햄치즈 토스트', price: 4.2 },
        { name: '브라우니 / 쇼콜라 쿠키', price: 3.8 }
      ]
    }
  ]
};

/**
 * I got everything menu data
 */
const IGOT_EVERYTHING_DATA = {
  id: 'i-got-everything',
  name: '아이갓에브리씽',
  nameEn: 'I got everything',
  categories: [
    {
      name: 'COFFEE',
      emoji: '☕',
      items: [
        { name: '에스프레소', price: 2.0 },
        { name: '아메리카노 (HOT)', price: 2.5 },
        { name: '아메리카노 (ICE)', price: 3.0 },
        { name: '카페라떼 (HOT)', price: 3.0 },
        { name: '카페라떼 (ICE)', price: 3.5 },
        { name: '카푸치노 (HOT)', price: 3.0 },
        { name: '카푸치노 (ICE)', price: 3.5 },
        { name: '바닐라라떼 (HOT)', price: 3.5 },
        { name: '바닐라라떼 (ICE)', price: 4.0 },
        { name: '카페모카 (HOT)', price: 3.5 },
        { name: '카페모카 (ICE)', price: 4.0 },
        { name: '카라멜마끼아또 (HOT)', price: 3.5 },
        { name: '카라멜마끼아또 (ICE)', price: 4.0 },
        { name: '연유라떼 (HOT)', price: 3.8 },
        { name: '연유라떼 (ICE)', price: 4.3 },
        { name: '샷 추가', price: 0.5 }
      ]
    },
    {
      name: 'TEA',
      emoji: '🍵',
      items: [
        { name: '얼그레이티 (HOT)', price: 2.8 },
        { name: '얼그레이티 (ICE)', price: 3.3 },
        { name: '케모마일티 (HOT)', price: 2.8 },
        { name: '케모마일티 (ICE)', price: 3.3 },
        { name: '루이보스티 (HOT)', price: 2.8 },
        { name: '루이보스티 (ICE)', price: 3.3 }
      ]
    },
    {
      name: 'ADE (ONLY ICE)',
      emoji: '🍹',
      items: [
        { name: '레몬에이드', price: 3.8 },
        { name: '자몽에이드', price: 3.8 },
        { name: '청포도에이드', price: 3.8 },
        { name: '블루베리에이드', price: 3.8 }
      ]
    }
  ]
};

/**
 * Blu Shaak menu data
 */
const BLU_SHAAK_DATA = {
  id: 'blu-shaak',
  name: '블루샥',
  nameEn: 'Blu Shaak',
  categories: [
    {
      name: 'SIGNATURE',
      emoji: '🌟',
      items: [
        { name: '샥 라떼 (Shaak Latte)', price: 3.4 },
        { name: '피넛 라떼 (Peanut Latte)', price: 3.8 }
      ]
    },
    {
      name: 'COFFEE',
      emoji: '☕',
      items: [
        { name: '아메리카노 (HOT M)', price: 2.0 },
        { name: '아메리카노 (ICE M)', price: 2.8 },
        { name: '화이트 아메리카노 (M)', price: 2.8 },
        { name: '아샷추', price: 3.5 },
        { name: '카페 라떼 (HOT M)', price: 3.4 },
        { name: '카페 라떼 (ICE M)', price: 4.6 },
        { name: '카페 모카 (M)', price: 4.4 },
        { name: '라이트 바닐라 라떼 (M)', price: 4.3 },
        { name: '제주 말차 카페 라떼 (M)', price: 4.2 },
        { name: '바닐라 빈 라떼 (M)', price: 3.9 },
        { name: '돌체 라떼 (M)', price: 3.9 },
        { name: '카라멜 마끼아또 (M)', price: 3.9 },
        { name: '시나몬 카페 라떼 (M)', price: 3.9 },
        { name: '콜드 브루 아메리카노', price: 4.3 },
        { name: '콜드 브루 라떼', price: 4.5 },
        { name: '돌체 콜드 브루 라떼', price: 4.8 },
        { name: '바나나 콜드 브루 오트 라떼', price: 4.5 },
        { name: '에스프레소', price: 1.8 },
        { name: '카페 시트러스', price: 2.6 },
        { name: '카페 피에노', price: 2.5 }
      ]
    },
    {
      name: 'BEVERAGE',
      emoji: '🥛',
      items: [
        { name: '발로나 초콜릿 (M)', price: 5.2 },
        { name: '설향 딸기 라떼 (M)', price: 4.4 },
        { name: '망고 라떼 (M)', price: 4.4 },
        { name: '제주 말차 라떼 (M)', price: 4.2 },
        { name: '얼그레이 바닐라 티 라떼 (M)', price: 4.2 },
        { name: '로얄 밀크 티 (M)', price: 4.2 },
        { name: '토피넛 라떼 (M)', price: 3.9 },
        { name: '영암 고구마 라떼 (M)', price: 3.9 },
        { name: '보리 미숫가루 (M)', price: 3.7 },
        { name: '더블 초코 라떼 (M)', price: 3.6 },
        { name: '순수 우유 (M)', price: 2.5 },
        { name: '자몽 에이드 (M)', price: 4.4 },
        { name: '청포도 에이드 (M)', price: 4.4 },
        { name: '레몬 에이드 (M)', price: 4.4 },
        { name: '레몬 얼그레이 티 (M)', price: 4.8 },
        { name: '딸기 아이스 티 (M)', price: 3.8 },
        { name: '애플망고 아이스 티 (M)', price: 3.6 },
        { name: '제로 복숭아 아이스 티', price: 3.0 },
        { name: '레몬 유자 티 (M)', price: 3.7 },
        { name: '꿀 자몽 티 (M)', price: 3.6 },
        { name: '진저 배 티 (M)', price: 3.6 }
      ]
    },
    {
      name: 'BLENDED',
      emoji: '🍧',
      items: [
        { name: '컵빙수 (M)', price: 3.9 },
        { name: '민트 초코 프라페', price: 5.6 },
        { name: '제주 말차 프라페', price: 4.4 },
        { name: '꿀배 스무디', price: 4.8 },
        { name: '청포도 스무디', price: 4.8 },
        { name: '레드자몽 스무디', price: 4.8 },
        { name: '딸기 요거트 스무디 (M)', price: 3.7 },
        { name: '초코 바나나 스무디', price: 4.9 },
        { name: '망고 바나나 스무디', price: 4.8 },
        { name: '플레인 요거트 스무디', price: 4.4 },
        { name: '딸기 요거트 스무디', price: 4.4 },
        { name: '블루베리 요거트 스무디', price: 4.4 },
        { name: '망고 요거트 스무디', price: 4.4 },
        { name: '라이스 쉐이크', price: 4.8 },
        { name: '딸기 쉐이크', price: 4.8 },
        { name: '커피 쉐이크', price: 4.2 },
        { name: '초코 쉐이크', price: 3.9 },
        { name: '밀크 쉐이크', price: 3.9 },
        { name: '딸기 바나나 주스', price: 4.8 },
        { name: '리얼 딸기 주스', price: 4.4 }
      ]
    },
    {
      name: 'TEA & BUBBLE TEA',
      emoji: '🍵',
      items: [
        { name: '제주 호지차 (M)', price: 3.6 },
        { name: '허니 캐모마일 (M)', price: 3.6 },
        { name: '페퍼민트 (M)', price: 3.6 },
        { name: '베리 히비스커스 (M)', price: 3.6 },
        { name: '흑당 버블티', price: 4.6 },
        { name: '더블 초코 버블티', price: 4.8 },
        { name: '제주 말차 버블티', price: 4.8 },
        { name: '바나나 버블티', price: 4.8 }
      ]
    }
  ]
};

// ============================================================
// Database Utility Functions
// ============================================================

/**
 * Format price from thousands to full KRW with comma separator
 * e.g., 3.8 → "3,800"
 */
function formatPrice(priceInThousands) {
  const won = Math.round(priceInThousands * 1000);
  return won.toLocaleString('ko-KR');
}

/**
 * Generate a unique ID for database entries
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * Seed default data into Firebase if not already present
 */
async function seedDefaultData() {
  try {
    // 1. Seed members
    const membersSnap = await DB_REFS.members().once('value');
    if (!membersSnap.exists()) {
      const membersData = {};
      DEFAULT_MEMBERS.forEach(m => {
        membersData[m.id] = m;
      });
      await DB_REFS.members().set(membersData);
      console.log('✅ Default members seeded');
    }

    // Helper to seed a single restaurant
    async function seedRestaurant(restData) {
      const restRef = DB_REFS.restaurant(restData.id);
      const snap = await restRef.once('value');
      if (!snap.exists()) {
        const menuData = {};
        restData.categories.forEach(cat => {
          cat.items.forEach((item, idx) => {
            const menuId = `${restData.id}-${cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${idx}`;
            menuData[menuId] = {
              id: menuId,
              name: item.name,
              desc: item.desc || '',
              price: item.price,
              category: cat.name,
              categoryEmoji: cat.emoji,
            };
          });
        });

        await restRef.set({
          id: restData.id,
          name: restData.name,
          nameEn: restData.nameEn || '',
          menus: menuData,
        });
        console.log(`✅ Restaurant seeded: ${restData.name}`);
      }
    }

    // Seed each restaurant individually
    await seedRestaurant(DOPE_COFFEE_DATA);
    await seedRestaurant(ONEPERMIL_DATA);
    await seedRestaurant(IGOT_EVERYTHING_DATA);
    await seedRestaurant(BLU_SHAAK_DATA);

    // Check if session exists
    const sessionSnap = await DB_REFS.session().once('value');
    if (!sessionSnap.exists()) {
      await DB_REFS.session().set({
        createdAt: new Date().toISOString(),
        label: formatSessionLabel(),
      });
      console.log('✅ Session initialized');
    }

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
}

/**
 * Generate a human-readable session label
 */
function formatSessionLabel() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hour = now.getHours();
  const period = hour < 12 ? '오전' : '오후';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${period} ${displayHour}:${min}`;
}
