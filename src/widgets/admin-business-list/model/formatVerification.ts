import {
   VERIFICATION_FAIL_REASON_LABEL,
   type BusinessVerification,
} from '@/entities/admin-business';

// '2026-12-02T14:21:08' → '2026.12.02 14:21'
export function formatVerifiedAt(value: string): string {
   return value ? value.slice(0, 16).replace('T', ' ').replaceAll('-', '.') : '-';
}

// '닉네임(이름)'. 이름이 없으면 닉네임만 보여 준다.
export function formatMember({ nickname, name }: BusinessVerification): string {
   return name ? `${nickname}(${name})` : nickname;
}

export function formatFailReason({ failReason }: BusinessVerification): string {
   return failReason ? VERIFICATION_FAIL_REASON_LABEL[failReason] : '-';
}
