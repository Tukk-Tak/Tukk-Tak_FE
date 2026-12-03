import type { ReactNode } from 'react';

export interface DataTableColumn<Row> {
   header: string;
   width: string; // 열 너비 클래스. 모든 열의 합이 100%가 되게 정한다.
   cell: (row: Row) => ReactNode;
   title?: (row: Row) => string; // 글자가 잘렸을 때 마우스를 올리면 보여 줄 전체 값
   className?: string; // 이 열의 본문 칸에만 더하는 모양
   align?: 'left' | 'center'; // 이 열만 표의 정렬과 다르게 할 때
}

interface DataTableProps<Row> {
   columns: DataTableColumn<Row>[];
   rows: Row[];
   rowKey: (row: Row) => string | number;
   // 머리글과 본문의 정렬. 기본은 왼쪽이다.
   align?: 'left' | 'center';
}

// 왼쪽 정렬일 때만 첫 열을 테두리에서 조금 더 띄운다.
const ALIGN_CLASS = {
   left: 'text-left first:pl-8',
   center: 'text-center',
};

// 목록 표의 모양(테두리, 머리글 색, 줄 구분선). 열에 무엇을 보여 줄지는 쓰는 쪽이 정한다.
// 열 너비가 고정이라 넘치는 글자는 말줄임으로 줄인다.
export function DataTable<Row>({ columns, rows, rowKey, align = 'left' }: DataTableProps<Row>) {
   return (
      <div className="border-brand-line overflow-hidden rounded-2xl border bg-white">
         <table className="w-full table-fixed text-[13px]">
            <thead className="bg-[#F7F0E8] text-xs text-[#79716B]">
               <tr>
                  {columns.map(({ header, width, align: columnAlign = align }) => (
                     <th
                        key={header}
                        scope="col"
                        className={`${width} ${ALIGN_CLASS[columnAlign]} px-2.5 py-3.5 font-bold`}
                     >
                        {header}
                     </th>
                  ))}
               </tr>
            </thead>
            <tbody className="text-[#57534D]">
               {rows.map((row) => (
                  <tr key={rowKey(row)} className="border-brand-line border-t">
                     {columns.map(
                        ({ header, cell, title, className = '', align: columnAlign = align }) => (
                           <td
                              key={header}
                              title={title?.(row)}
                              className={`${ALIGN_CLASS[columnAlign]} truncate px-2.5 py-3.5 ${className}`}
                           >
                              {cell(row)}
                           </td>
                        ),
                     )}
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
}
