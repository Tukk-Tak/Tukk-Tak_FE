import type { ReactNode } from 'react';
import type { SiteSummary } from '@/entities/site';
import { DeleteSiteButton } from '@/features/site-delete';
import { getEditorPath } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { formatSiteDate } from '../model/formatSiteDate';
import { CardShell } from './CardShell';

interface SiteCardProps {
   site: SiteSummary;
   thumbnail: ReactNode;
   onRemoved: (siteId: number) => void;
}

// 서버가 준 배포 주소를 새 창으로 열 수 있는 주소로 바꾼다.
// "http(s)://"가 없으면 이 서비스 안의 경로로 해석되므로 https를 붙인다. (다른 방식의 주소가 실행되는 것도 막는다.)
function toExternalUrl(url: string): string {
   return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

// 저장한 사이트(저장 중, 배포됨)의 카드
export function SiteCard({ site, thumbnail, onRemoved }: SiteCardProps) {
   const published = site.siteStatus === 'PUBLISHED';
   const date = formatSiteDate(site.lastSavedAt);
   const title = site.title || '이름 없는 사이트';
   const viewUrl = published && site.url ? toExternalUrl(site.url) : null;

   return (
      <CardShell
         thumbnail={thumbnail}
         title={title}
         badge={
            <StatusBadge tone={published ? 'green' : 'gray'}>
               {published ? '배포됨' : '저장 중'}
            </StatusBadge>
         }
         dateText={date && `${date} 수정`}
         note={published ? site.url : null}
         actions={
            <>
               <ButtonLink href={getEditorPath(site.siteId)}>편집</ButtonLink>
               {viewUrl && (
                  <ButtonLink
                     href={viewUrl}
                     variant="outline"
                     target="_blank"
                     rel="noopener noreferrer"
                  >
                     보기
                  </ButtonLink>
               )}
            </>
         }
         corner={
            <DeleteSiteButton
               siteId={site.siteId}
               published={published}
               siteTitle={title}
               onRemoved={onRemoved}
            />
         }
      />
   );
}
