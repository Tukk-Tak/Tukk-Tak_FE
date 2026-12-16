// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
// 서버에서 쓰므로 브라우저 전용 코드가 섞인 entities/post 묶음(index) 대신 필요한 파일만 가져온다.
import { getPublicPost } from '@/entities/post/api/getPublicPost';
import { getPostShareDescription, getPostShareImage } from '@/entities/post/model/postShare';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import { PostDetail } from '@/widgets/post-detail';
import defaultShareImage from '../../../opengraph-image.png';

interface PostDetailPageProps {
   params: Promise<{ postId: string }>;
}

// 글을 못 읽을 때(없거나 지워진 글, 서버 오류)의 제목. 공유 이미지는 루트의 기본 이미지가 그대로 쓰인다.
const FALLBACK_METADATA: Metadata = { title: '게시물 | 뚝딱' };

// 탭 제목과 링크 공유 미리보기(OG)를 글 내용으로 정한다. (화면은 글을 브라우저에서 따로 불러온다.)
// 미리보기를 못 만들어도 화면은 정상이어야 하므로, 서버 오류가 나도 던지지 않고 기본값을 쓴다.
export async function generateMetadata({ params }: PostDetailPageProps): Promise<Metadata> {
   const { postId } = await params;
   // 숫자가 아닌 주소는 서버에 물어볼 필요가 없다. (잘못된 주소를 서버 요청과 오류 기록으로 늘리지 않는다.)
   if (!/^\d+$/.test(postId)) return FALLBACK_METADATA;

   let post;
   try {
      post = await getPublicPost(postId);
   } catch {
      return FALLBACK_METADATA;
   }
   if (!post) return FALLBACK_METADATA;

   const description = getPostShareDescription(post.content);
   // 사진은 글을 쓸 때 필수라 보통 있다. 없으면(방어) 서비스 기본 이미지를 쓴다.
   // (이 페이지가 openGraph를 직접 정하면 루트의 기본 이미지가 빠지므로, 기본 이미지도 여기서 넣어 준다.)
   const image = getPostShareImage(post);
   const images = image
      ? [image]
      : [
           {
              url: defaultShareImage.src,
              width: defaultShareImage.width,
              height: defaultShareImage.height,
           },
        ];
   return {
      title: `${post.title} | 뚝딱`,
      ...(description && { description }),
      openGraph: {
         type: 'article',
         // 이 페이지가 openGraph를 직접 정하면 루트의 사이트 이름·언어가 빠지므로 다시 넣어 준다.
         siteName: '뚝딱',
         locale: 'ko_KR',
         title: post.title,
         ...(description && { description }),
         images,
      },
   };
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
   const { postId } = await params;

   return (
      // 헤더를 뺀 남은 높이를 모두 쓰고(h-full), 이 main만 스크롤한다. (다른 페이지와 같은 구조)
      <main className="relative h-full bg-white">
         <ScrollArea className="h-full">
            <PostDetail postId={postId} />
         </ScrollArea>
      </main>
   );
}
