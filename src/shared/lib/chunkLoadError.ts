// 필요할 때 불러오는 코드(import())를 받지 못했는지.
// 화면을 열어 둔 채로 새 버전이 배포되면, 열려 있던 화면은 서버에서 이미 지워진 예전 파일을 받으려다 실패한다.
// 같은 탭에서 다시 시도해도 같은 예전 주소를 받으려 해서 계속 실패하므로, 새로고침을 안내해야 한다.
// 순간적인 통신 오류나 시간 초과로도 같은 오류가 나서 원인은 가려낼 수 없다. 어느 쪽이든 새로고침하면 풀린다.
// (브라우저와 번들러마다 오류 모양이 달라서 이름과 문구를 함께 본다.)
const CHUNK_ERROR_MESSAGE =
   /Loading chunk [\w-]+ failed|Loading CSS chunk|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

export function isChunkLoadError(error: unknown): boolean {
   if (!(error instanceof Error)) return false;
   return error.name === 'ChunkLoadError' || CHUNK_ERROR_MESSAGE.test(error.message);
}

// 원인(새 배포, 통신 오류)을 단정하지 않는 안내 문구
export const CHUNK_LOAD_FAILED_MESSAGE =
   '필요한 화면을 불러오지 못했어요.\n새로고침한 뒤 다시 시도해주세요';
