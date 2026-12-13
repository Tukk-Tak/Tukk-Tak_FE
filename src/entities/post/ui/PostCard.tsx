import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PostSummary, TagHighlight } from '../types';
import { PostStats } from './PostStats';
import { PostThumbnail } from './PostThumbnail';
import { TagList } from './TagList';

interface PostCardProps {
   post: PostSummary;
   highlight?: TagHighlight;
   onTagClick?: (tag: string) => void;
   // 북마크 버튼 같은 동작 버튼. 목록 화면이 정해서 넣는다.
   actions?: ReactNode;
   // 썸네일 오른쪽 위에 놓는 동작 버튼. (마이페이지 북마크 목록의 "북마크 해제") 카드 전체를 덮는 링크보다 위에 놓여 눌린다.
   thumbnailAction?: ReactNode;
}

// 카드형 목록의 글 하나. 카드 전체를 누르면 글로 이동하고(제목 링크가 카드를 덮는다), 태그는 따로 눌린다.
export function PostCard({ post, highlight, onTagClick, actions, thumbnailAction }: PostCardProps) {
   return (
      <article className="relative flex flex-col overflow-hidden rounded-2xl border border-brand-line bg-white transition-shadow hover:shadow-card has-[a:focus-visible]:shadow-card">
         <PostThumbnail
            id={post.id}
            thumbnailUrl={post.thumbnailUrl}
            className="aspect-4/3 w-full"
            // 목록은 좁으면 1열, sm부터 2열, lg부터 3열이다.
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
         />
         {thumbnailAction && <div className="absolute top-3 right-3 z-10">{thumbnailAction}</div>}

         <div className="flex flex-1 flex-col gap-2 p-4">
            <h3 className="text-sm font-bold text-black">
               {/* TODO: 글 상세 페이지(/community/[postId])가 만들어지면 연결이 동작한다. */}
               <Link
                  href={`/community/${post.id}`}
                  className="line-clamp-1 after:absolute after:inset-0"
               >
                  {post.title}
               </Link>
            </h3>
            <TagList tags={post.tags} highlight={highlight} onTagClick={onTagClick} />
            <div className="mt-auto flex items-center justify-between gap-3 pt-1">
               <span className="min-w-0 truncate text-xs font-bold text-black/70">
                  {post.authorNickname}
               </span>
               <PostStats
                  likeCount={post.likeCount}
                  commentCount={post.commentCount}
                  liked={post.liked}
                  actions={actions}
               />
            </div>
         </div>
      </article>
   );
}
