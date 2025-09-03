# Use a lightweight base image for production
FROM node:lts-alpine AS builder

RUN apk add --no-cache openssl libc6-compat
RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN npx prisma generate

RUN pnpm build

FROM node:lts-alpine

RUN mkdir -p /etc/nginx/conf.d && \
apk add --no-cache openssl libc6-compat nginx && \ 
npm install -g pnpm && \
addgroup -g 1001 jub3 && adduser -D -u 1001 -G jub3 jub3

WORKDIR /app

COPY --from=builder /app/start.sh /start.sh
COPY --from=builder /app/nginx.conf /etc/nginx/nginx.conf
COPY --from=builder --chown=jub3 /app/.next ./.next
COPY --from=builder --chown=jub3 /app/node_modules ./node_modules
COPY --from=builder --chown=jub3 /app/public ./public
COPY --from=builder --chown=jub3 /app/styles ./styles
COPY --from=builder --chown=jub3 /app/package.json ./package.json

RUN chmod +x /start.sh

ENV NODE_ENV production

EXPOSE 80

CMD ["/start.sh"]