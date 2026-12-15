import { isHttpUrl } from '@/entities/block';
import { CONTENT_MAX_LENGTH, TITLE_MAX_LENGTH } from './validation';

// 배포 완료 모달의 "커뮤니티에 소개하기"가 글쓰기 화면에 넘기는 값. 글쓰기 화면은 이 값으로 입력을 미리 채운다.
export interface WriteDraft {
   siteName: string;
   intro: string; // 사이트의 한 줄 소개
   url: string; // 배포한 사이트의 공개 주소
}

// 주소(쿼리)에 담는 값은 누구나 만들 수 있어서, 길이를 제한하고 http(s) 주소만 받는다.
const SITE_NAME_MAX = 30;
const INTRO_MAX = 150;
const URL_MAX = 300;
const TITLE_SUFFIX = ' 소개해요';

const WRITE_PATH = '/community/write';

export function getWritePostHref({ siteName, intro, url }: WriteDraft): string {
   const params = new URLSearchParams({ site: siteName, intro, url });
   return `${WRITE_PATH}?${params.toString()}`;
}

function first(value: string | string[] | undefined): string {
   return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

// 입력 칸의 글자 수와 maxLength는 UTF-16 단위(이모지는 2칸)라서, 같은 단위로 자른다.
// 이모지 같은 두 칸짜리 글자는 반으로 쪼개지 않고 통째로 뺀다.
function clip(text: string, max: number): string {
   let result = '';
   for (const char of text) {
      if (result.length + char.length > max) break;
      result += char;
   }
   return result;
}

export interface WriteDefaults {
   title: string;
   content: string;
}

// 글쓰기 화면의 주소(쿼리)에서 기본 제목·본문을 만든다. 공개 주소가 http(s)가 아니면 쓰지 않는다.
// 제목: "{사이트 이름} 소개해요" / 본문: 한 줄 소개 + 공개 주소 (주소는 잘리지 않게 소개를 먼저 줄인다)
export function parseWriteDefaults(
   query: Record<string, string | string[] | undefined>,
): WriteDefaults | null {
   const url = first(query.url);
   if (!url || url.length > URL_MAX || !isHttpUrl(url)) return null;

   const siteName = clip(first(query.site), SITE_NAME_MAX);
   const intro = clip(first(query.intro), INTRO_MAX);

   const title = siteName
      ? clip(
           clip(siteName, TITLE_MAX_LENGTH - TITLE_SUFFIX.length) + TITLE_SUFFIX,
           TITLE_MAX_LENGTH,
        )
      : '';
   const room = CONTENT_MAX_LENGTH - url.length - 1;
   const lead = intro ? `${clip(intro, Math.max(room, 0))}\n` : '';
   return { title, content: `${lead}${url}` };
}

// 캡처한 사이트 사진은 주소에 담을 수 없어서 메모리에 잠깐 둔다. 새로고침하면 사라지고, 그때는 사진을 직접 고른다.
let stagedPhoto: File | null = null;

export function stageWritePhoto(file: File | null) {
   stagedPhoto = file;
}

export function peekWritePhoto(): File | null {
   return stagedPhoto;
}

export function clearWritePhoto() {
   stagedPhoto = null;
}
