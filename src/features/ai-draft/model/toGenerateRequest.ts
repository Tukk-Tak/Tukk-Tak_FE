import type { BusinessType, HighlightKey, MenuCount, MoodKeyword, PhotoCount } from './options';
import type { AiDraftValues } from './values';

// 서버로 보내는 AI 초안 생성 요청 POST /site/ai/generate. 선택 값은 비어 있으면 null이다.
export interface GenerateAiDraftRequest {
   storeName: string;
   industry: string;
   industryCustom: string | null;
   location: string | null;
   moodKeywords: string[];
   colors: string[];
   moodDescription: string | null;
   menuCount: string;
   photoCount: string;
   footerItems: string[];
   businessHours: string | null;
   businessPhone: string | null;
   address: string | null;
   highlights: string[];
   customHighlights: string[];
}

// 화면의 선택지 key를 서버의 enum 값으로 바꾼다. Record라서 선택지가 늘면 여기서 빠진 값을 컴파일 오류로 알 수 있다.
const INDUSTRY: Record<BusinessType, string> = {
   korean: 'KOREAN',
   cafe: 'CAFE_DESSERT',
   snack: 'SNACK',
   western: 'WESTERN',
   pub: 'PUB',
   other: 'CUSTOM',
};

const MOOD_KEYWORD: Record<MoodKeyword, string> = {
   cozy: 'COZY',
   modern: 'MODERN',
   luxurious: 'LUXURIOUS',
   casual: 'CASUAL',
   trendy: 'TRENDY',
   vintage: 'VINTAGE',
   natural: 'NATURAL',
   emotional: 'EMOTIONAL',
   lively: 'LIVELY',
   traditional: 'TRADITIONAL',
};

const MENU_COUNT: Record<MenuCount, string> = {
   few: 'UP_TO_5',
   medium: 'FROM_6_TO_15',
   many: 'FROM_16',
};

const PHOTO_COUNT: Record<PhotoCount, string> = {
   none: 'NONE',
   one: 'ONE',
   some: 'FROM_2_TO_5',
   many: 'FROM_6',
};

const HIGHLIGHT: Record<HighlightKey, string> = {
   takeout: 'TAKEOUT_DELIVERY',
   parking: 'PARKING',
   pets: 'PET_FRIENDLY',
   reservation: 'RESERVATION',
   group: 'GROUP_SEATING',
   wifi: 'WIFI',
};

function orNull(value: string) {
   const trimmed = value.trim();
   return trimmed === '' ? null : trimmed;
}

// 입력 화면의 값을 서버 요청으로 바꾼다. 필수 항목이 비어 있으면 null을 반환해 요청하지 않게 한다. (제출 버튼이 이미 막고 있지만 한 번 더 지킨다.)
// 켜지 않은 푸터 항목의 값은 보내지 않는다. 참고 이미지는 보내지 않고, 이미지에서 고른 색만 colors에 들어 있다.
export function toGenerateRequest(values: AiDraftValues): GenerateAiDraftRequest | null {
   const { businessType, menuCount, photoCount } = values;
   if (businessType === null || menuCount === null || photoCount === null) return null;

   const footerItems = [
      values.footerAddressOn && 'ADDRESS',
      values.footerPhoneOn && 'PHONE',
      values.footerHoursOn && 'HOURS',
      values.footerSocialOn && 'SNS',
   ].filter((item): item is string => Boolean(item));

   return {
      storeName: values.storeName.trim(),
      industry: INDUSTRY[businessType],
      industryCustom: businessType === 'other' ? orNull(values.businessTypeCustom) : null,
      location: orNull(values.location),
      moodKeywords: values.moodKeywords.map((key) => MOOD_KEYWORD[key]),
      colors: values.moodColors,
      moodDescription: orNull(values.moodNote),
      menuCount: MENU_COUNT[menuCount],
      photoCount: PHOTO_COUNT[photoCount],
      footerItems,
      businessHours: values.footerHoursOn ? orNull(values.footerHours) : null,
      businessPhone: values.footerPhoneOn ? orNull(values.footerPhone) : null,
      address: values.footerAddressOn ? orNull(values.footerAddress) : null,
      highlights: values.highlightKeys.map((key) => HIGHLIGHT[key]),
      customHighlights: values.highlightCustoms.map((text) => text.trim()).filter(Boolean),
   };
}
