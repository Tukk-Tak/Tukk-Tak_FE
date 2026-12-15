import { BrandLoading } from '@/shared/ui/BrandLoading';

// 로그인 확인이나 사이트 불러오기를 기다리는 동안의 화면. 무엇을 기다리는지는 화면마다 글자로 알려 준다.
export function EditorLoading({ label }: { label: string }) {
   return (
      <div className="flex h-dvh items-center justify-center">
         <BrandLoading label={label} />
      </div>
   );
}
