# ==========================================
# 1. Deps Stage: 의존성 설치 (캐싱 최적화)
# ==========================================
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ==========================================
# 2. Builder Stage: 소스 복사 및 빌드
# ==========================================
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG API_URL
ENV NEXT_PUBLIC_API_URL=$API_URL

# 구글 로그인에 쓰는 OAuth 클라이언트 ID. 비어 있으면 구글 로그인 버튼이 비활성으로 보인다.
ARG GOOGLE_CLIENT_ID
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID

# 서비스의 공개 주소(예: https://example.com). 사이트맵·robots의 기준 주소다. 공개되어도 되는 값이다.
# 비어 있으면 사이트맵을 비워 두고 robots는 사이트맵 안내만 뺀다. (틀린 주소를 검색엔진에 알리지 않는다.)
ARG SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$SITE_URL

# 토스 결제창에 쓰는 클라이언트 키. 공개되어도 되는 값이다. (시크릿 키는 백엔드만 가진다.) 비어 있으면 토스로 결제할 수 없다.
ARG TOSS_CLIENT_KEY
ENV NEXT_PUBLIC_TOSS_CLIENT_KEY=$TOSS_CLIENT_KEY

# 오류 보고(Sentry). DSN은 공개되어도 되는 값이라 빌드 인자로 받는다. 비어 있으면 오류를 보고하지 않는다.
# SENTRY_RELEASE는 어느 배포에서 난 오류인지 구분하는 이름(커밋 해시)이다.
ARG SENTRY_DSN
ENV NEXT_PUBLIC_SENTRY_DSN=$SENTRY_DSN
ARG SENTRY_RELEASE
ENV SENTRY_RELEASE=$SENTRY_RELEASE

# 소스맵 업로드용 인증 토큰은 비밀 값이라 ARG/ENV로 넘기지 않는다. (이미지 기록에 남기 때문이다.)
# BuildKit 시크릿으로 이 명령이 실행되는 동안에만 읽을 수 있게 하고, 없으면(로컬 빌드 등) 업로드만 건너뛴다.
RUN --mount=type=secret,id=sentry_auth_token \
    SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token 2>/dev/null || true)" \
    npm run build

# ==========================================
# 3. Runner Stage: 실제 실행할 가벼운 이미지
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3030
ENV PORT=3030
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
