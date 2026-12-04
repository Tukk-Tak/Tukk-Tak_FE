// 화면에서 새로 만드는 블록·줄·항목에 붙이는 짧은 id (16진수 8자리).
// crypto.randomUUID는 HTTPS나 localhost에서만 쓸 수 있어서, HTTP 주소로 접속해도 동작하는 getRandomValues를 쓴다.
export function createId(prefix: string): string {
   const [value] = crypto.getRandomValues(new Uint32Array(1));
   return `${prefix}-${value.toString(16).padStart(8, '0')}`;
}
