import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import { parseIsoDate } from '@/shared/lib/date';
import type { PlanName } from '@/shared/config/plans';
import type { QueuedPlan, Subscription } from '../types';

const FAILED = '구독 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요';

type Raw = Record<string, unknown>;

const record = (value: unknown): Raw | null =>
   typeof value === 'object' && value !== null ? (value as Raw) : null;

const planName = (value: unknown): PlanName | null =>
   value === 'FREE' || value === 'BASIC' || value === 'PREMIUM' ? value : null;

const date = (value: unknown): string | null =>
   typeof value === 'string' && parseIsoDate(value) ? value : null;

const count = (value: unknown): number | null =>
   typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;

function toQueued(value: unknown): QueuedPlan | null {
   const item = record(value);
   const name = planName(item?.planName);
   const startDate = date(item?.startDate);
   const endDate = date(item?.endDate);
   if (!name || !startDate || !endDate) return null;
   return { planName: name, startDate, endDate, paused: item?.paused === true };
}

// 구독 조회 GET /subscriptions/me
// 화면에 보여 줄 값(플랜, 한도, 사용량)을 읽을 수 없으면 틀린 값을 보여 주지 않고 오류로 알린다.
export async function getSubscription(signal?: AbortSignal): Promise<Subscription> {
   const data = record(await apiFetch<unknown>('/subscriptions/me', { signal }));
   const current = record(data?.current);
   const limits = record(data?.limits);
   const usage = record(data?.usage);

   const name = planName(current?.planName);
   const aiUsageLimit = count(limits?.aiUsageLimit);
   const publishLimit = count(limits?.publishLimit);
   const saveLimit = count(limits?.saveLimit);
   const aiUsed = count(usage?.aiUsed);
   const publishedCount = count(usage?.publishedCount);
   const savedCount = count(usage?.savedCount);
   if (
      !name ||
      aiUsageLimit === null ||
      publishLimit === null ||
      saveLimit === null ||
      aiUsed === null ||
      publishedCount === null ||
      savedCount === null
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }

   const queued = Array.isArray(data?.queued) ? data.queued : [];
   return {
      current: {
         planName: name,
         startDate: date(current?.startDate),
         endDate: date(current?.endDate),
         unlimited: current?.unlimited === true,
      },
      queued: queued.map(toQueued).filter((item): item is QueuedPlan => item !== null),
      limits: { aiUsageLimit, publishLimit, saveLimit },
      usage: { aiUsed, publishedCount, savedCount },
   };
}
