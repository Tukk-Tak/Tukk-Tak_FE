import { getAccessToken, isSameAccount, replaceAccessToken } from './authToken';
import { reportApiError } from './reportApiError';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

// 로그인 토큰을 보냈는데 서버가 401(만료·무효)을 주면 불린다. 로그인 상태를 정리하는 쪽(sessionStore)이 등록한다.
// shared는 entities를 import할 수 없어서, 세션을 직접 건드리지 않고 이렇게 알려 주기만 한다.
// 요청에 쓴 토큰을 함께 넘기는 이유: 응답이 늦게 오는 사이에 로그아웃하거나 새로 로그인했다면,
// 그 401은 지금의 로그인과 상관없는 옛 토큰의 것이라서 받는 쪽이 지금 토큰과 비교해 무시할 수 있어야 한다.
let unauthorizedHandler: ((sentToken: string) => void) | null = null;

export function setUnauthorizedHandler(handler: ((sentToken: string) => void) | null) {
   unauthorizedHandler = handler;
}

// 요청에 토큰을 붙였는데 401이면 그 토큰은 더 쓸 수 없다. (토큰 없이 보낸 요청의 401, 예: 로그인 실패는 해당 없음)
// 핸들러를 실제로 불렀는지 돌려준다. 호출한 쪽이 이를 ApiError에 표시해서, 화면이 "안내가 이미 떴는지"를 알 수 있게 한다.
function notifyIfUnauthorized(status: number, sentToken: string | null): boolean {
   if (status !== 401 || !sentToken || !unauthorizedHandler) return false;
   unauthorizedHandler(sentToken);
   return true;
}

// 일반 요청과 파일 요청이 함께 쓰는 옵션.
interface ApiRequestOptions {
   // 로그인 토큰(Authorization)을 붙일지. 기본은 붙인다. 로그인 요청처럼 토큰이 필요 없는 요청만 false.
   auth?: boolean;
   // 쿠키를 함께 보낼지. 리프레시 토큰이 쿠키라서 로그인·로그아웃만 true다.
   // 다른 요청까지 켜면 서버 CORS가 credentials를 허용해야만 동작하므로 필요한 곳에만 쓴다.
   withCredentials?: boolean;
}

// 일반 요청만 쓰는 옵션.
interface JsonRequestOptions extends ApiRequestOptions {
   // 이 에러 코드가 붙은 401은 로그인 만료가 아니라 그 요청 자체의 오류다. (예: 회원 탈퇴 때 다시 확인한 구글 토큰이 틀림)
   // 이런 401까지 만료로 처리하면 토큰을 재발급받아 다시 보내고, 그래도 401이면 로그아웃하게 되므로, 재발급과 로그아웃 없이 오류로만 돌려준다.
   keepSessionOnCodes?: string[];
}

// 실시간 구독(SSE) 요청 옵션
interface StreamOptions {
   signal?: AbortSignal;
   // 로그인 토큰을 붙일지. 기본은 붙인다.
   auth?: boolean;
}

// 백엔드가 모든 응답에 쓰는 공통 모양. 성공이면 data에 결과가, 실패면 code·message에 이유가 담긴다.
interface ApiEnvelope<T> {
   timestamp?: string;
   status?: number;
   code?: string;
   message?: string;
   data?: T;
}

export class ApiError extends Error {
   // 401이고 전역 처리(unauthorizedHandler)가 이미 "로그아웃됐어요" 안내를 띄웠는지.
   // 토큰 없이 보낸 요청의 401은 안내가 없으므로 false이고, 그때는 호출한 화면이 오류 문구를 직접 보여 줘야 한다.
   notified = false;

   constructor(
      public code: string,
      message: string,
      // HTTP 상태 코드. 서버가 공통 모양이 아닌 응답(프록시의 413 HTML 등)을 줄 때 상태로 분기하는 데 쓴다.
      public status?: number,
   ) {
      super(message);
   }
}

// ApiError가 아닌 예외(예상치 못한 오류)는 공통 메시지의 ApiError로 바꿔서 호출부가 한 가지만 다루게 한다.
export function toApiError(error: unknown): ApiError {
   if (error instanceof ApiError) return error;
   return new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요. 잠시 후 다시 시도해주세요');
}

// 로그인 토큰이 거절된(401) 오류이고, 위의 401 처리(unauthorizedHandler)가 이미 "시간이 지나 로그아웃됐어요" 안내를 띄운 경우인지.
// 호출한 쪽이 같은 취지의 오류 문구를 한 번 더 띄우지 않게 가려낼 때 쓴다.
// 토큰 없이 보낸 요청의 401처럼 안내가 뜨지 않은 경우는 false라서, 호출한 쪽이 서버 문구를 보여 준다. (아무 반응이 없는 것을 막는다.)
export function isUnauthorizedError(error: unknown): boolean {
   return error instanceof ApiError && error.status === 401 && error.notified;
}

// 경로(/post)를 서버 주소와 이어 붙인다. 서버 주소가 설정되지 않았으면 엉뚱한 곳(이 사이트 자신)으로 요청이 가므로 막는다.
export function apiUrl(path: string): string {
   if (!API_BASE_URL) {
      console.error('NEXT_PUBLIC_API_URL 이 설정되지 않았어요. .env.local 을 확인해주세요.');
      throw new ApiError('API_URL_MISSING', '서버 주소가 설정되지 않아 요청을 보낼 수 없어요');
   }
   return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

// 응답 본문을 공통 모양으로 읽는다. 공통 모양이 아니면(HTML 등) null이다.
function parseEnvelope<T>(text: string): ApiEnvelope<T> | null {
   try {
      const parsed: unknown = JSON.parse(text);
      return typeof parsed === 'object' && parsed !== null ? (parsed as ApiEnvelope<T>) : null;
   } catch {
      return null;
   }
}

// 실패 응답을 ApiError로 바꾼다. 백엔드가 준 에러코드와 메시지를 그대로 쓰고, 공통 모양이 아니면 상태로 문구를 정한다.
function toFailure(status: number, body: ApiEnvelope<unknown> | null): ApiError {
   if (body?.code || body?.message) {
      return new ApiError(
         body.code ?? 'UNKNOWN',
         body.message ?? '요청 처리 중 오류가 발생했어요',
         status,
      );
   }
   if (status === 413) {
      return new ApiError('PAYLOAD_TOO_LARGE', '보내는 파일이 너무 커요', status);
   }
   return new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요', status);
}

// 토큰 재발급 POST /auth/refresh (리프레시 쿠키 + Authorization에 지금 액세스 토큰)
// 서버가 액세스 토큰을 거절(401)했을 때, 로그인을 이어 갈 수 있는지 시도하는 용도다. 성공하면 새 토큰이 지금 토큰을 대신한다.
const REFRESH_PATH = '/auth/refresh';
// 탭이 여러 개일 때 재발급을 한 탭씩만 하게 하는 잠금 이름. (서버가 쓴 리프레시 토큰을 바로 무효화하는 방식이어도 겹쳐 실패하지 않게)
const REFRESH_LOCK = 'ttukttak:token-refresh';

// 진행 중인 재발급. 요청 여러 개가 동시에 401을 받아도 재발급은 한 번만 보내고 모두 같은 결과를 기다린다.
let refreshing: Promise<string | null> | null = null;

function runExclusive<T>(task: () => Promise<T>): Promise<T> {
   const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
   // (locks.request의 타입은 콜백이 Promise를 돌려줘도 한 겹 더 감싸 있어서 바로 맞지 않는다. 실제로는 콜백이 돌려준 Promise 결과 그대로다.)
   return locks ? (locks.request(REFRESH_LOCK, task) as unknown as Promise<T>) : task();
}

// 새 토큰을 받아 저장하고 돌려준다. 다시 요청해도 되는 토큰이 없으면 null이다.
// 실패하면 ApiError를 던진다. (서버의 401 세 가지: 쿠키 없음 AUTH-MISSING-REFRESH-TOKEN, 만료·변조 AUTH-INVALID-REFRESH-TOKEN, 탈퇴 AUTH-WITHDRAWN-MEMBER)
async function requestNewToken(staleToken: string): Promise<string | null> {
   // 잠금을 기다리는 사이 다른 탭(또는 다른 요청)이 이미 새 토큰으로 바꿨다면 그 토큰을 쓴다. (재발급을 또 보내지 않는다.)
   // 그 사이 로그아웃했거나 다른 계정으로 로그인했다면, 이 요청은 더 이어 갈 수 없다.
   const alreadyChanged = (): string | null | undefined => {
      const current = getAccessToken();
      if (current === staleToken) return undefined;
      return isSameAccount(current, staleToken) ? current : null;
   };
   const changedBefore = alreadyChanged();
   if (changedBefore !== undefined) return changedBefore;

   let res: Response;
   try {
      res = await fetch(apiUrl(REFRESH_PATH), {
         method: 'POST',
         headers: { Authorization: `Bearer ${staleToken}` },
         credentials: 'include',
      });
   } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('NETWORK_ERROR', '네트워크 연결을 확인해주세요');
   }

   const body = parseEnvelope<{ accessToken?: unknown }>(await res.text());
   if (!res.ok) throw toFailure(res.status, body);

   const newToken = body?.data?.accessToken;
   if (typeof newToken !== 'string' || !newToken) {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요', res.status);
   }

   // 응답을 기다리는 사이 로그아웃하거나 다른 계정으로 바뀌었다면 새 토큰을 저장하지 않는다. (로그아웃한 로그인을 되살리지 않는다.)
   const changedAfter = alreadyChanged();
   if (changedAfter !== undefined) return changedAfter;

   replaceAccessToken(newToken);
   return newToken;
}

// 토큰을 붙인 요청이 401을 받았을 때 호출한다. 다시 보내도 되는 새 토큰을 돌려주고, 이어 갈 수 없으면 null이다.
// - null이면 호출한 쪽이 처음의 401을 기존대로 처리한다. (로그아웃과 만료 안내. 그 사이 로그인이 바뀌었다면 알아서 무시된다.)
// - 재발급 자체가 401(쿠키 없음·만료·탈퇴)이면 로그인을 이어 갈 수 없으므로 null이다.
// - 네트워크 오류나 서버 오류는 로그인이 끝났다는 뜻이 아니므로 그대로 던진다. (로그아웃하지 않는다.)
async function renewAfterUnauthorized(sentToken: string): Promise<string | null> {
   refreshing ??= runExclusive(() => requestNewToken(sentToken)).finally(() => {
      refreshing = null;
   });
   try {
      return await refreshing;
   } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
   }
}

// 일반 요청. 성공하면 공통 모양의 data를 돌려준다. 로그인 토큰이 있으면 Authorization 헤더로 함께 보낸다.
// 토큰을 붙였는데 401이면 토큰을 재발급받아 한 번만 다시 보낸다.
async function requestJson<T>(
   path: string,
   {
      auth = true,
      withCredentials = false,
      keepSessionOnCodes = [],
      ...init
   }: RequestInit & JsonRequestOptions = {},
): Promise<T> {
   let token = auth ? getAccessToken() : null;

   const send = async (sendToken: string | null): Promise<Response> => {
      const headers = new Headers(init.headers);
      if (sendToken) headers.set('Authorization', `Bearer ${sendToken}`);
      try {
         return await fetch(apiUrl(path), {
            ...init,
            headers,
            credentials: withCredentials ? 'include' : init.credentials,
         });
      } catch (error) {
         // 호출한 쪽이 signal로 취소한 것은 연결 실패가 아니므로 취소 오류(AbortError)를 그대로 던진다. (requestStream·requestForm과 같다.)
         // 이렇게 해야 정상적인 취소(예: 로그아웃 요청의 시간 제한)가 연결 실패로 보고되지 않는다.
         if (error instanceof ApiError || init.signal?.aborted) throw error;
         // 네트워크 자체 실패는 백엔드 응답이 없으므로 프론트가 직접 메시지를 구성한다.
         throw new ApiError('NETWORK_ERROR', '네트워크 연결을 확인해주세요');
      }
   };

   // 401이 keepSessionOnCodes의 코드를 달고 왔는지. (본문을 복제해서 읽으므로 뒤에서 다시 읽을 수 있다.)
   const isOwnUnauthorized = async (response: Response): Promise<boolean> => {
      if (response.status !== 401 || keepSessionOnCodes.length === 0) return false;
      const code = parseEnvelope<unknown>(await response.clone().text())?.code;
      return code !== undefined && keepSessionOnCodes.includes(code);
   };

   let res = await send(token);
   let ownUnauthorized = await isOwnUnauthorized(res);
   if (res.status === 401 && token && !ownUnauthorized) {
      const renewed = await renewAfterUnauthorized(token);
      if (renewed) {
         token = renewed;
         res = await send(renewed);
         ownUnauthorized = await isOwnUnauthorized(res);
      }
   }

   const body = parseEnvelope<T>(await res.text());
   if (!res.ok) {
      const failure = toFailure(res.status, body);
      // 요청 자체의 오류인 401은 로그인 만료 안내를 띄우지 않는다. (호출한 화면이 서버 문구를 직접 보여 준다.)
      failure.notified = ownUnauthorized ? false : notifyIfUnauthorized(res.status, token);
      throw failure;
   }
   return body?.data as T;
}

// 서버가 연결을 열어 둔 채 이벤트를 계속 흘려보내는 요청(SSE). 로그인 토큰을 헤더로 붙인다.
// 브라우저의 EventSource는 Authorization 헤더를 보낼 수 없어서 fetch로 연다.
// 연결에 성공하면 본문을 읽기 전의 Response를 돌려주고, 호출한 쪽이 body를 끝까지 읽는다. (읽는 일은 sse.ts의 readSse가 한다.)
// 실패는 다른 요청과 같은 ApiError이고, 토큰을 붙였는데 401이면 전역 401 처리(로그아웃 안내)도 함께 한다.
// 호출한 쪽이 signal로 취소하면 ApiError로 바꾸지 않고 그대로(AbortError) 던진다.
// auth가 false면 토큰 없이 연결한다. (누구나 볼 수 있는 구독은 만료 토큰 때문에 재발급·로그아웃이 일어날 이유가 없다.)
async function requestStream(
   path: string,
   { signal, auth = true }: StreamOptions = {},
): Promise<Response> {
   let token = auth ? getAccessToken() : null;

   const send = async (sendToken: string | null): Promise<Response> => {
      // JSON도 받는다고 알린다. 이벤트 스트림만 받는다고 하면 서버가 실패 안내(JSON)를 만들지 못해, 없는 글(404)이 본문 없는 500으로 온다.
      // 그러면 다시 시도해도 소용없는 오류인지 알 수 없어 계속 재연결하게 된다.
      const headers = new Headers({ Accept: 'text/event-stream, application/json' });
      if (sendToken) headers.set('Authorization', `Bearer ${sendToken}`);
      try {
         return await fetch(apiUrl(path), { headers, signal, cache: 'no-store' });
      } catch (error) {
         if (error instanceof ApiError || signal?.aborted) throw error;
         throw new ApiError('NETWORK_ERROR', '네트워크 연결을 확인해주세요');
      }
   };

   // 토큰을 붙였는데 401이면 토큰을 재발급받아 한 번만 다시 연결한다.
   let res = await send(token);
   if (res.status === 401 && token) {
      const renewed = await renewAfterUnauthorized(token);
      if (renewed) {
         token = renewed;
         res = await send(renewed);
      }
   }

   if (!res.ok) {
      const failure = toFailure(res.status, parseEnvelope<unknown>(await res.text()));
      failure.notified = notifyIfUnauthorized(res.status, token);
      throw failure;
   }
   return res;
}

// 파일을 올리는 요청이 이 시간(2분) 안에 끝나지 않으면 실패로 본다.
const UPLOAD_TIMEOUT_MS = 120_000;

interface UploadOptions extends ApiRequestOptions {
   // 0~100. 브라우저가 보낸 만큼의 진행률이다. (100이 되어도 서버 처리가 끝난 것은 아니다.)
   onProgress?: (percent: number) => void;
   // 취소하면 요청을 중단하고 AbortError를 던진다.
   signal?: AbortSignal;
}

// 파일 요청을 한 번 보낸 결과. 상태와 공통 모양으로 읽은 본문이다. (네트워크 오류·시간 초과·취소는 reject)
interface UploadResponse<T> {
   status: number;
   body: ApiEnvelope<T> | null;
}

function sendForm<T>(
   url: string,
   form: FormData,
   token: string | null,
   withCredentials: boolean,
   { onProgress, signal }: Pick<UploadOptions, 'onProgress' | 'signal'>,
): Promise<UploadResponse<T>> {
   return new Promise<UploadResponse<T>>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.withCredentials = withCredentials;

      xhr.upload.onprogress = (event) => {
         if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => resolve({ status: xhr.status, body: parseEnvelope<T>(xhr.responseText) });
      xhr.onerror = () => reject(new ApiError('NETWORK_ERROR', '네트워크 연결을 확인해주세요'));
      // 서버가 연결만 받고 응답하지 않아도 "등록 중"에 영원히 머무르지 않게 한다. (사진이 커서 오래 걸리는 경우를 넉넉히 기다린다.)
      xhr.timeout = UPLOAD_TIMEOUT_MS;
      xhr.ontimeout = () =>
         reject(new ApiError('TIMEOUT', '응답이 너무 오래 걸려요. 잠시 후 다시 시도해주세요'));
      xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));

      if (signal) {
         if (signal.aborted) {
            reject(new DOMException('Aborted', 'AbortError'));
            return;
         }
         signal.addEventListener('abort', () => xhr.abort(), { once: true });
      }

      xhr.send(form);
   });
}

// 파일이 들어 있는 multipart(FormData) 요청. fetch는 올리는 진행률을 알 수 없어서 XMLHttpRequest를 쓴다.
// Content-Type은 브라우저가 경계값(boundary)과 함께 정하므로 직접 적지 않는다. 로그인 토큰은 apiFetch와 같은 방식으로 붙인다.
// 토큰을 붙였는데 401이면 토큰을 재발급받아 한 번만 다시 보낸다. (진행률은 다시 0부터 시작한다.)
async function requestForm<T>(
   path: string,
   form: FormData,
   { onProgress, signal, auth = true, withCredentials = false }: UploadOptions = {},
): Promise<T> {
   const url = apiUrl(path);
   let token = auth ? getAccessToken() : null;

   let res = await sendForm<T>(url, form, token, withCredentials, { onProgress, signal });
   if (res.status === 401 && token) {
      const renewed = await renewAfterUnauthorized(token);
      if (renewed) {
         token = renewed;
         res = await sendForm<T>(url, form, renewed, withCredentials, { onProgress, signal });
      }
   }

   if (res.status >= 200 && res.status < 300) return res.body?.data as T;

   const failure = toFailure(res.status, res.body);
   failure.notified = notifyIfUnauthorized(res.status, token);
   throw failure;
}

// ── 공개 요청 함수 ──
// 위의 requestJson·requestStream·requestForm이 실제 요청을 하고, 아래 함수들은 그 결과가 실패일 때 오류 보고(Sentry)에 알리는 일만 덧붙인다.
// 보고할 오류의 기준(서버 오류, 연결 실패 등)은 reportApiError가 정한다. 던지는 오류는 그대로이므로 호출하는 쪽의 처리는 달라지지 않는다.
async function reported<T>(method: string, path: string, task: () => Promise<T>): Promise<T> {
   try {
      return await task();
   } catch (error) {
      if (error instanceof ApiError) reportApiError(error, { method, path });
      throw error;
   }
}

// 일반 요청. requestJson의 설명을 따른다.
export function apiFetch<T>(
   path: string,
   options: RequestInit & JsonRequestOptions = {},
): Promise<T> {
   return reported(options.method ?? 'GET', path, () => requestJson<T>(path, options));
}

// 서버가 연결을 열어 둔 채 이벤트를 흘려보내는 요청(SSE). requestStream의 설명을 따른다.
export function apiStream(path: string, options: StreamOptions = {}): Promise<Response> {
   return reported('GET', path, () => requestStream(path, options));
}

// 파일이 들어 있는 multipart 요청. requestForm의 설명을 따른다.
export function apiUploadForm<T>(
   path: string,
   form: FormData,
   options: UploadOptions = {},
): Promise<T> {
   return reported('POST', path, () => requestForm<T>(path, form, options));
}
