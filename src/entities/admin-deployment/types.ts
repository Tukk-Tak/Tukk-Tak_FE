// 관리자 배포 목록(배포 사이트, 배포 오류)이 함께 쓰는 값
interface AdminDeploymentBase {
   id: number;
   nickname: string; // 제작자 닉네임(사업장명)
   url: string; // 배포 사이트 주소. 오류 목록에서는 배포를 시도한 주소
   grafanaUrl: string; // 없으면 빈 문자열
}

export interface AdminDeployment extends AdminDeploymentBase {
   deployedAt: string; // 'YYYY-MM-DDTHH:mm:ss'
}

export interface AdminDeploymentError extends AdminDeploymentBase {
   failReason: string; // 서버의 오류 원문
   failedAt: string; // 'YYYY-MM-DDTHH:mm:ss'
}

export interface AdminDeploymentPage<Item> {
   items: Item[];
   totalCount: number; // 검색 조건에 맞는 전체 개수
   totalPages: number;
}

export interface AdminDeploymentQuery {
   page: number; // 1부터
   size: number; // 1~50
   keyword: string; // 제작자 닉네임/이름, 사이트 링크에서 찾는다. (50자 이하)
}
