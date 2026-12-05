// 도우미 버튼의 아이콘 (반짝임이 있는 말풍선). lucide에 같은 모양이 없어서 직접 그린다.
export function HelperIcon({ className = '' }: { className?: string }) {
   return (
      <svg
         aria-hidden
         viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         strokeWidth="2"
         strokeLinecap="round"
         strokeLinejoin="round"
         className={className}
      >
         <path d="M3 4h18v13H8l-5 4z" />
         <path d="M15 6.5l1.1 2.9 2.9 1.1-2.9 1.1L15 14.5l-1.1-2.9-2.9-1.1 2.9-1.1z" />
      </svg>
   );
}
