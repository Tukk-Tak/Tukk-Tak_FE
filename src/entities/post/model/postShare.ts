import type { PostDetail } from '../types';

// 공유 미리보기 설명의 최대 글자 수. 카카오톡 등은 길면 알아서 자르지만, 앞부분만 보여 주는 편이 읽기 좋다.
const SHARE_DESCRIPTION_MAX = 100;

// 본문의 앞부분을 공유 미리보기 설명으로 만든다. 줄바꿈과 연속된 공백은 한 칸으로 줄이고, 길면 줄임표를 붙인다.
// (이모지처럼 두 칸을 차지하는 글자를 반으로 자르지 않도록 글자 단위로 센다.)
export function getPostShareDescription(content: string): string {
   const characters = Array.from(content.replace(/\s+/g, ' ').trim());
   if (characters.length <= SHARE_DESCRIPTION_MAX) return characters.join('');
   return `${characters.slice(0, SHARE_DESCRIPTION_MAX).join('').trimEnd()}…`;
}

// 공유 미리보기에 쓸 사진 주소. 서버에 올린 사진은 https 주소이고, 비었거나 다른 모양이면(없다는 뜻) undefined이다.
// 사진은 글을 쓸 때 필수라 대부분 있지만, 없을 때를 대비해 쓰는 쪽이 기본 이미지로 대신한다.
export function getPostShareImage(post: Pick<PostDetail, 'thumbnailUrl'>): string | undefined {
   const url = post.thumbnailUrl?.trim();
   return url && /^https?:\/\//.test(url) ? url : undefined;
}
