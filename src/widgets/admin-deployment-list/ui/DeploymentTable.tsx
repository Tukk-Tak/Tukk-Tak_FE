import type { AdminDeployment, AdminDeploymentError } from '@/entities/admin-deployment';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { formatDeployDate, formatErrorTime } from '../model/formatDeployDate';
import { ExternalLink } from './ExternalLink';

const NICKNAME_CLASS = 'text-brand-brown font-bold';

const SITE_COLUMNS: DataTableColumn<AdminDeployment>[] = [
   {
      header: '제작자',
      width: 'w-[15%]',
      cell: (site) => site.nickname,
      title: (site) => site.nickname,
      className: NICKNAME_CLASS,
   },
   {
      header: '배포 사이트 링크',
      width: 'w-[33%]',
      cell: (site) => <ExternalLink url={site.url} />,
   },
   {
      header: '그라파나 주소',
      width: 'w-[38%]',
      cell: (site) => <ExternalLink url={site.grafanaUrl} />,
   },
   { header: '배포 날짜', width: 'w-[14%]', cell: (site) => formatDeployDate(site.deployedAt) },
];

const ERROR_COLUMNS: DataTableColumn<AdminDeploymentError>[] = [
   {
      header: '제작자',
      width: 'w-[13%]',
      cell: (error) => error.nickname,
      title: (error) => error.nickname,
      className: NICKNAME_CLASS,
   },
   {
      header: '배포 사이트 링크',
      width: 'w-[24%]',
      cell: (error) => <ExternalLink url={error.url} />,
   },
   {
      header: '그라파나 주소',
      width: 'w-[24%]',
      cell: (error) => <ExternalLink url={error.grafanaUrl} />,
   },
   {
      header: '오류 사유',
      width: 'w-[24%]',
      // 키보드 사용자도 원문을 모두 볼 수 있게 말줄임 대신 줄을 바꾼다.
      cell: (error) => (
         <span className="block break-words whitespace-normal">{error.failReason || '-'}</span>
      ),
   },
   { header: '오류 일시', width: 'w-[15%]', cell: (error) => formatErrorTime(error.failedAt) },
];

// 넓은 화면의 배포 사이트 표
export function DeploymentTable({ sites }: { sites: AdminDeployment[] }) {
   return <DataTable columns={SITE_COLUMNS} rows={sites} rowKey={(site) => site.id} />;
}

// 넓은 화면의 배포 오류 표
export function DeploymentErrorTable({ errors }: { errors: AdminDeploymentError[] }) {
   return <DataTable columns={ERROR_COLUMNS} rows={errors} rowKey={(error) => error.id} />;
}
