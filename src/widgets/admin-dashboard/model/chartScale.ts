// Y축 눈금. 눈금 개수를 4칸이나 5칸으로 두고, 깔끔한 간격(1·2·3·5 × 10의 거듭제곱) 중 맨 위가 가장 낮은 쪽을 고른다.
// 값이 작아도 맨 위는 50 이상으로 둔다. (기록이 없을 때도 0~50 눈금이 보이도록)
const NICE_MANTISSAS = [1, 2, 3, 5, 10];
const MIN_TOP = 50;

export interface ChartScale {
   top: number;
   ticks: number[]; // 아래(0)에서 위 순서
}

function niceStep(rawStep: number): number {
   const magnitude = 10 ** Math.floor(Math.log10(rawStep));
   const mantissa = NICE_MANTISSAS.find((value) => value * magnitude >= rawStep - 1e-9) ?? 10;
   return mantissa * magnitude;
}

export function getChartScale(maxValue: number): ChartScale {
   const max = Math.max(maxValue, MIN_TOP);
   const candidates = [4, 5].map((intervals) => {
      const step = niceStep(max / intervals);
      return { intervals, step, top: step * intervals };
   });
   const best = candidates.reduce((a, b) => (b.top < a.top ? b : a));
   return {
      top: best.top,
      ticks: Array.from({ length: best.intervals + 1 }, (_, index) => index * best.step),
   };
}
