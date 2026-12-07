import { ConfirmModal } from '@/shared/ui/ConfirmModal';

interface UnpublishedModalProps {
   onStay: () => void;
   onLeave: () => void;
}

// 저장은 했지만 배포 사이트에 반영하지 않은 수정이 있을 때, 에디터를 나가려는 경우에 알려 주는 모달.
export function UnpublishedModal({ onStay, onLeave }: UnpublishedModalProps) {
   return (
      <ConfirmModal
         title="사이트 수정을 마무리할까요?"
         description={
            '수정사항은 성공적으로 저장되었지만 아직 배포 사이트에 반영되지 않았어요.\n수정사항 반영을 원한다면 저장 버튼 옆 수정사항 반영 버튼을 클릭해주세요.'
         }
         confirmLabel="나가기"
         cancelLabel="에디터로 돌아가기"
         onConfirm={onLeave}
         onCancel={onStay}
      />
   );
}
