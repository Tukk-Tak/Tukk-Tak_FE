'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useRemainingAi } from '@/entities/plan';
import {
   AiDraftFormProvider,
   BasicInfoStep,
   ConfirmStep,
   type EditableStepId,
   GenerateConfirmModal,
   MoodStep,
   isMoodComplete,
   isScaleComplete,
   isSectionsComplete,
   SectionsStep,
   ScaleStep,
   isStepComplete,
   hasAiDraftInput,
   LeaveConfirmModal,
   type LeaveModalKind,
   useLeaveGuard,
   isBasicInfoComplete,
   useAiDraftForm,
   useGenerateAiDraft,
} from '@/features/ai-draft';
import { CREATE_PATH, getEditorPathWithTemplate } from '@/shared/config/routes';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import { AI_DRAFT_STEP_COUNT, AI_DRAFT_STEPS } from '../model/steps';
import { FlowProgress } from './FlowProgress';
import { StepNav } from './StepNav';
import { StepPanel } from './StepPanel';
import { WizardFooter } from './WizardFooter';

// 입력값은 이 화면 안에서만 들고 있는다. 화면을 벗어나면 Provider가 사라지면서 값도 함께 사라진다.
export function AiDraftWizard() {
   return (
      <AiDraftFormProvider>
         <WizardBody />
      </AiDraftFormProvider>
   );
}

// AI 초안 입력 화면의 틀. 위에 큰 흐름, 왼쪽에 입력 5단계, 가운데에 단계별 내용, 아래에 이동 버튼을 둔다.
// 단계는 주소가 아니라 화면 상태로 바꾼다. 그래서 브라우저 뒤로 가기는 단계가 아니라 허브로 나간다.
function WizardBody() {
   const router = useRouter();
   const remainingAi = useRemainingAi();
   const { values } = useAiDraftForm();
   const [current, setCurrent] = useState(0);
   const viewportRef = useRef<HTMLDivElement>(null);
   // 직접 누른 [이전](1단계)과 [건너뛰고 직접 편집하기]의 확인 모달. 뒤로 가기·헤더 링크는 useLeaveGuard가 맡는다.
   // 마지막 단계의 [AI로 초안 만들기]를 누르면 한 번 더 확인한다.
   const [confirmingSubmit, setConfirmingSubmit] = useState(false);
   const { generate, pending: generating } = useGenerateAiDraft();
   const [leaveRequest, setLeaveRequest] = useState<Exclude<LeaveModalKind, 'page'> | null>(null);

   // 입력한 값이 하나라도 있을 때만 나가기 전에 확인을 받는다.
   const hasInput = hasAiDraftInput(values);
   const guard = useLeaveGuard(hasInput);

   // 단계는 필수 항목을 비워 둬도 넘어갈 수 있다. 마지막 단계의 [AI로 초안 만들기]만 모든 필수 항목을 채워야 켜진다.
   const canSubmit =
      isBasicInfoComplete(values) &&
      isMoodComplete(values) &&
      isScaleComplete(values) &&
      isSectionsComplete(values);
   // 필수 항목을 모두 채운 단계는 사이드바에서 숫자 대신 체크로 보여 준다.
   const completed = AI_DRAFT_STEPS.map((step) => isStepComplete(step.id, values));

   // 모든 단계 이동(이전, 다음, 단계 목록, 수정 버튼)이 이 함수를 거친다. 새 단계의 제목이 보이도록 본문을 맨 위로 올린다.
   const moveTo = (next: number) => {
      setCurrent(next);
      viewportRef.current?.scrollTo({ top: 0 });
   };

   const goPrev = () => {
      if (current > 0) {
         moveTo(current - 1);
         return;
      }
      if (hasInput) setLeaveRequest('restart');
      else router.push(CREATE_PATH);
   };

   // 최종 확인의 [수정]에서 해당 단계로 돌아간다.
   const goToStep = (stepId: EditableStepId) =>
      moveTo(AI_DRAFT_STEPS.findIndex((step) => step.id === stepId));

   const isLast = current === AI_DRAFT_STEP_COUNT - 1;

   const goNext = () => moveTo(Math.min(current + 1, AI_DRAFT_STEP_COUNT - 1));

   const confirmSubmit = () => {
      setConfirmingSubmit(false);
      void generate(values);
   };

   const skip = () => {
      if (hasInput) setLeaveRequest('skip');
      else router.push(getEditorPathWithTemplate('blank'));
   };

   const confirmLeave = () => {
      const request = leaveRequest;
      setLeaveRequest(null);
      if (request === 'restart') router.push(CREATE_PATH);
      if (request === 'skip') router.push(getEditorPathWithTemplate('blank'));
   };

   return (
      <div className="flex h-full flex-col">
         <FlowProgress />

         <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            <aside className="shrink-0 md:w-85 md:border-r md:border-brand-line md:pr-8 md:pl-15 md:py-3">
               <p className="mb-3 hidden px-4 text-sm text-[#A6A09B] font-semibold md:block">
                  입력 단계
               </p>
               <div className="md:hidden">
                  <ScrollArea className="w-full" orientation="horizontal">
                     <StepNav
                        variant="tabs"
                        current={current}
                        completed={completed}
                        onSelect={moveTo}
                     />
                  </ScrollArea>
               </div>
               <div className="hidden md:block">
                  <StepNav
                     variant="list"
                     current={current}
                     completed={completed}
                     onSelect={moveTo}
                  />
               </div>
            </aside>

            <div className="relative min-h-0 min-w-0 flex-1">
               <ScrollArea className="h-full" viewportRef={viewportRef}>
                  <div className="px-[4%] py-4 md:pl-10 md:pr-15 md:py-4">
                     <StepPanel current={current}>
                        {current === 0 && <BasicInfoStep />}
                        {current === 1 && <MoodStep />}
                        {current === 2 && <ScaleStep />}
                        {current === 3 && <SectionsStep />}
                        {current === 4 && <ConfirmStep onEdit={goToStep} />}
                     </StepPanel>
                  </div>
               </ScrollArea>
            </div>
         </div>

         <WizardFooter
            isLast={isLast}
            canSubmit={canSubmit && !generating}
            remainingAi={remainingAi}
            onPrev={goPrev}
            onNext={isLast ? () => setConfirmingSubmit(true) : goNext}
            onSkip={skip}
         />

         {guard.request && (
            <LeaveConfirmModal kind="page" onConfirm={guard.confirm} onCancel={guard.cancel} />
         )}
         {confirmingSubmit && (
            <GenerateConfirmModal
               onConfirm={confirmSubmit}
               onCancel={() => setConfirmingSubmit(false)}
            />
         )}
         {leaveRequest && (
            <LeaveConfirmModal
               kind={leaveRequest}
               onConfirm={confirmLeave}
               onCancel={() => setLeaveRequest(null)}
            />
         )}
      </div>
   );
}
