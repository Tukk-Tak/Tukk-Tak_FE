import { ConfirmModal } from '@/shared/ui/ConfirmModal';

interface GenerateConfirmModalProps {
   onConfirm: () => void;
   onCancel: () => void;
}

// [AI로 초안 만들기]를 누르면 한 번 더 확인한다. 횟수를 쓰는 동작이라, 걸리는 시간과 차감 조건을 미리 알려 준다.
export function GenerateConfirmModal({ onConfirm, onCancel }: GenerateConfirmModalProps) {
   return (
      <ConfirmModal
         title="AI 초안을 만들까요?"
         description={
            '초안을 만드는 데 1분 정도 걸려요. \n초안이 만들어지면 AI 사용 횟수가 1회 차감돼요. \n초안 만들기에 실패하면 차감되지 않아요.'
         }
         confirmLabel="초안 만들기"
         cancelLabel="취소"
         onConfirm={onConfirm}
         onCancel={onCancel}
      />
   );
}
