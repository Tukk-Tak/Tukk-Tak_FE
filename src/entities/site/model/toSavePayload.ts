import type { SiteContent, ThemeConfig } from '../types';
import { findSiteFont } from './fonts';
import { mapSiteImages } from './siteImages';
import { getSiteTitle } from './siteTitle';
import { DEFAULT_THEME } from './theme';

// 서버가 받는 상호명(title)의 최대 길이
const TITLE_MAX_LENGTH = 100;
// 서버가 받는 색은 #rrggbb, 둥글기는 0px~24px이다.
const SERVER_COLOR = /^#[0-9a-f]{6}$/i;
const MAX_RADIUS = 24;
const COLOR_KEYS = ['bg', 'surface', 'text', 'textMuted', 'border', 'primary'] as const;

// 사이트 저장 PUT /site/save 의 요청 본문
export interface SaveSitePayload {
   siteId: number | null; // null이면 최초 저장
   aiDraftId?: number; // 저장하지 않았던 AI 초안을 처음 저장할 때만 보낸다.
   title: string;
   theme: Required<ThemeConfig>;
   rows: SiteContent['rows'];
}

// 서버는 테마 키 8개가 모두 있고 다른 키는 없어야 받는다. 빠졌거나 형식이 맞지 않는 값은 기본값으로 채운다.
function toSaveTheme(theme: ThemeConfig): Required<ThemeConfig> {
   const result = { ...DEFAULT_THEME };

   for (const key of COLOR_KEYS) {
      const value = theme[key];
      if (value && SERVER_COLOR.test(value)) result[key] = value;
   }

   const radius = /^(\d{1,3})px$/.exec(theme.radius ?? '');
   if (radius) result.radius = `${Math.min(Number(radius[1]), MAX_RADIUS)}px`;

   const font = findSiteFont(theme.font);
   if (font) result.font = font.id;

   return result;
}

// 편집 중인 내용을 저장 요청 모양으로 바꾼다. 편집 중인 내용은 바꾸지 않고, 보내는 값에서만 사진 주소를 서버 주소로 바꾼다.
export function toSavePayload(
   site: SiteContent,
   {
      siteId,
      aiDraftId,
      uploadedUrls,
   }: { siteId: number | null; aiDraftId?: number; uploadedUrls: ReadonlyMap<string, string> },
): SaveSitePayload {
   return {
      siteId,
      ...(aiDraftId !== undefined && { aiDraftId }),
      // 이름 칸이 따로 없어서 헤더의 상호명을 쓴다. 비어 있으면 "이름 없는 사이트"가 된다.
      title: getSiteTitle(site).slice(0, TITLE_MAX_LENGTH),
      theme: toSaveTheme(site.theme),
      rows: mapSiteImages(site.rows, (image) => {
         const uploaded = uploadedUrls.get(image.url);
         return uploaded ? { ...image, url: uploaded } : image;
      }),
   };
}
