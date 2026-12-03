// '2026-10-12T14:20' → '2026.10.12 14:20'. 초 이하가 붙어 와도 분까지만 보여 준다.
export function formatPaidAt(value: string): string {
   return value.slice(0, 16).replace('T', ' ').replaceAll('-', '.');
}
