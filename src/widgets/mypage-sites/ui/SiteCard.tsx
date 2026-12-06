import type { ReactNode } from 'react';
import type { SiteSummary } from '@/entities/site';
import { DeleteSiteButton } from '@/features/site-delete';
import { getEditorPath } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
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
               {/* TODO: [배포 연동 때] 배포 주소(site.url)를 새 창으로 여는 동작을 붙인다. 지금은 모양만 있다.
                   배포 주소가 http(s)://를 포함해서 오는지는 백엔드가 배포 기능을 만든 뒤에 확인한다.
                   (주소가 스킴 없이 오면 이 서비스 안의 경로로 열리므로 보정이 필요하고, 다른 방식의 주소는 열지 않는다.) */}
               {published && <Button variant="outline">보기</Button>}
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
