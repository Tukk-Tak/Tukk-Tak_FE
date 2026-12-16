import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PostDetail } from '../types';
import { toPostDetail, type PostDetailData } from './getPost';

// 공유 미리보기를 위한 글 조회를 기다리는 최대 시간(ms). 정상 조회는 이보다 훨씬 빠르다.
const SHARE_FETCH_TIMEOUT_MS = 5000;

// 서버에서 글을 읽는다. 링크를 공유할 때의 미리보기(OG)를 만들 때 쓴다.
// 서버에는 로그인 토큰이 없고 방문자 기준의 값(liked, bookmarked)도 필요 없으므로 토큰 없이 부른다.
// 없거나 삭제된 글은 404라서 null이다. 그 밖의 오류는 던지므로, 부르는 쪽이 미리보기를 포기하고 기본값을 쓰게 한다.
export async function getPublicPost(id: string): Promise<PostDetail | null> {
   try {
      const data = await apiFetch<PostDetailData | null>(`/post/detail/${encodeURIComponent(id)}`, {
         auth: false,
         cache: 'no-store', // 글을 고치거나 지우면 공유 미리보기도 바로 바뀌어야 한다.
         // 응답이 끝나지 않으면 부르는 쪽(generateMetadata)이 기본값으로 물러나지 못하고 계속 기다리므로 시간을 제한한다.
         // 응답 본문을 읽는 동안에도 적용된다. 넘기면 오류가 던져져서 기본값으로 물러난다.
         signal: AbortSignal.timeout(SHARE_FETCH_TIMEOUT_MS),
      });
      return toPostDetail(data);
   } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
   }
}
