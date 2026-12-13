// '2026-12-04T21:10:30' → '2026.12.04'
export function formatDeployDate(value: string): string {
   return value ? value.slice(0, 10).replaceAll('-', '.') : '-';
}

// '2026-12-04T21:12:05' → '2026.12.04 21:12'
export function formatErrorTime(value: string): string {
   return value ? value.slice(0, 16).replace('T', ' ').replaceAll('-', '.') : '-';
}
