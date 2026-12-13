import type { ReactNode } from 'react';
import { isHttpUrl } from '@/entities/block';
import type { SiteSummary } from '@/entities/site';
import { DeleteSiteButton } from '@/features/site-delete';
import { getEditorPath } from '@/shared/config/routes';
import { buttonClassName } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { formatRemainingDays } from '../model/formatRemainingDays';
import { formatSiteDate } from '../model/formatSiteDate';
import { CardShell } from './CardShell';

interface SiteCardProps {
   site: SiteSummary;
   thumbnail: ReactNode;
   onRemoved: (siteId: number) => void;
}

// 저장한 사이트(저장 중, 배포됨)의 카드
export function SiteCard({ site, thumbnail, onRemoved }: SiteCardProps) {
   const published = site.siteStatus === 'PUBLISHED';
   const date = formatSiteDate(site.lastSavedAt);
   const title = site.title || '이름 없는 사이트';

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
         note={published ? site.url : formatRemainingDays(site.remainingDays)}
         actions={
            <>
               <ButtonLink href={getEditorPath(site.siteId)}>편집</ButtonLink>
               {/* http(s)가 아닌 주소는 열지 않는다. (스킴이 없으면 이 서비스 안의 경로로 열린다) */}
               {published && site.url && isHttpUrl(site.url) && (
                  <a
                     href={site.url}
                     target="_blank"
                     rel="noopener noreferrer"
                     className={buttonClassName('md', '', 'outline')}
                  >
                     보기
                  </a>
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
