import type { AdminDeployment, AdminDeploymentError } from '@/entities/admin-deployment';
import { formatDeployDate, formatErrorTime } from '../model/formatDeployDate';
import { ExternalLink } from './ExternalLink';

const CARD_CLASS = 'border-brand-line rounded-2xl border bg-white px-5 py-4 text-[13px]';

function Links({ url, grafanaUrl }: { url: string; grafanaUrl: string }) {
   return (
      <dl className="mt-2 space-y-1">
         {[
            { label: '사이트', value: url },
            { label: '그라파나', value: grafanaUrl },
         ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-2">
               <dt className="w-14 shrink-0 text-xs text-black/40">{label}</dt>
               <dd className="min-w-0">
                  <ExternalLink url={value} />
               </dd>
            </div>
         ))}
      </dl>
   );
}

// 좁은 화면의 배포 사이트 카드 목록. 표와 같은 정보를 담는다.
export function DeploymentCardList({ sites }: { sites: AdminDeployment[] }) {
   return (
      <ul className="space-y-3">
         {sites.map((site) => (
            <li key={site.id} className={CARD_CLASS}>
               <p className="text-brand-brown truncate text-sm font-bold">{site.nickname}</p>
               <Links url={site.url} grafanaUrl={site.grafanaUrl} />
               <p className="mt-2 text-xs text-black/40">
                  {formatDeployDate(site.deployedAt)} 배포
               </p>
            </li>
         ))}
      </ul>
   );
}

// 좁은 화면의 배포 오류 카드 목록. 카드는 폭이 좁아 오류 원문을 줄이지 않고 모두 보여 준다.
export function DeploymentErrorCardList({ errors }: { errors: AdminDeploymentError[] }) {
   return (
      <ul className="space-y-3">
         {errors.map((error) => (
            <li key={error.id} className={CARD_CLASS}>
               <p className="text-brand-brown truncate text-sm font-bold">{error.nickname}</p>
               <Links url={error.url} grafanaUrl={error.grafanaUrl} />
               <p className="mt-2 wrap-break-word text-black/70">{error.failReason || '-'}</p>
               <p className="mt-1 text-xs text-black/40">{formatErrorTime(error.failedAt)}</p>
            </li>
         ))}
      </ul>
   );
}
