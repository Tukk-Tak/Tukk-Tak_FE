import { GuideStartButton } from './GuideStartButton';
import { GuideLink, GuideStep } from './GuideStep';

const STEPS = [
   {
      title: '시작 방법을 골라요',
      summary: 'AI가 초안을 만들어 주거나, 템플릿으로 바로 시작할 수 있어요.',
      points: [
         'AI로 시작하면 가게 정보, 분위기(키워드·색), 규모, 넣을 블록을 차근차근 답해요. 만드는 동안 다른 작업을 해도 돼요.',
         '템플릿은 포토형, 메뉴형 등 마음에 드는 구성을 골라 바로 편집해요. AI 횟수를 쓰지 않아요.',
         '빈 화면에서 처음부터 시작할 수도 있어요.',
      ],
      image: '/guide/step-1.png',
      alt: 'AI로 초안 만들기와 템플릿으로 시작하기 카드가 보이는 만들기 화면',
   },
   {
      title: '에디터에서 마음대로 고쳐요',
      summary: '코드 없이 눌러서 바꾸는 에디터예요.',
      points: [
         '사이트 테마에서 색과 모서리 모양을 바꿔요.',
         '섹션 구조에서 블록을 끌어 순서를 바꾸고, 필요한 블록을 추가하거나 지워요.',
         '요소 편집에서 글과 사진, 링크를 바꾸고, PC와 모바일 화면을 번갈아 확인해요.',
      ],
      image: '/guide/step-2.png',
      alt: '가게 소개 페이지를 블록 단위로 고치는 에디터 화면',
   },
   {
      title: '주소를 정하고 배포해요',
      summary: '주소를 정하고 중복확인을 통과하면 누구나 볼 수 있는 페이지가 돼요.',
      points: [
         '주소는 영문 소문자, 숫자, 하이픈으로 3~20자예요.',
         '배포한 뒤에는 주소를 바꿀 수 없어서, 배포 전에 미리보기로 한 번 더 확인해요.',
         '플랜에 따라 배포할 수 있는 개수가 달라요.',
      ],
      notice: (
         <>
            <strong className="font-bold text-black">
               배포는 사업자 인증을 마친 뒤에 할 수 있어요.
            </strong>{' '}
            가입할 때 하지 않았다면 마이페이지의{' '}
            <GuideLink href="/mypage/business">사업자 인증</GuideLink>에서 언제든 할 수 있어요.
         </>
      ),
      image: '/guide/step-3.png',
      alt: '사이트 주소를 입력하고 중복확인한 뒤 배포하는 창',
   },
   {
      title: '커뮤니티에 소개해요',
      summary: '배포가 끝나면 소개 글을 바로 쓸 수 있어요.',
      points: [
         '제목, 사이트 사진, 소개 문구가 자동으로 채워져요.',
         '내용은 등록하기 전에 마음대로 고칠 수 있어요.',
         '태그(최대 5개)를 달면 다른 사장님이 찾기 쉬워요.',
      ],
      image: '/guide/step-4.png',
      alt: '제목과 사이트 사진, 소개 문구가 미리 채워진 커뮤니티 글쓰기 화면',
   },
];

// 메인 화면 아래에 이어지는 이용 방법 안내. 처음 오는 사람이 가입부터 홍보까지의 흐름을 한눈에 보게 한다.
export function HomeGuide() {
   return (
      <section
         aria-labelledby="home-guide-title"
         className="border-brand-line mx-[4%] border-t py-16"
      >
         <div className="text-center">
            <p className="text-brand-orange text-sm font-bold">이용 방법</p>
            <h2
               id="home-guide-title"
               className="font-display mt-2 text-2xl font-black break-keep text-black sm:text-3xl"
            >
               처음이어도 4단계면 끝나요
            </h2>
            <p className="mt-3 text-sm break-keep text-black/60">
               시작부터 홍보까지, 한 번에 따라 해 보세요.
            </p>
         </div>

         <ol className="mx-auto mt-12 flex max-w-5xl flex-col gap-14 md:gap-16">
            {STEPS.map((step, index) => (
               <GuideStep key={step.title} step={index + 1} reversed={index % 2 === 1} {...step} />
            ))}
         </ol>

         <div className="mt-14 flex justify-center">
            <GuideStartButton />
         </div>
      </section>
   );
}
