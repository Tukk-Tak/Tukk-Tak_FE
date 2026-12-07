import { ConfirmModal } from '@/shared/ui/ConfirmModal';

interface ApplyDraftModalProps {
   onConfirm: () => void;
   onCancel: () => void;
}

// [초안 적용하기]를 누르면 한 번 더 확인한다. 적용만으로는 저장되지 않는다는 것을 미리 알려 준다.
export function ApplyDraftModal({ onConfirm, onCancel }: ApplyDraftModalProps) {
   return (
      <ConfirmModal
         title="이 초안을 적용할까요?"
         description={'적용하면 바로 수정할 수 있어요.\n저장해야 내 사이트로 남아요.'}
         confirmLabel="적용하기"
         cancelLabel="취소"
         onConfirm={onConfirm}
         onCancel={onCancel}
      />
   );
}
