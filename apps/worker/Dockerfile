FROM node:24-alpine AS build
RUN npm i -g pnpm@12.11.2
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile --filter @kadr/worker...
RUN pnpm deploy --filter @kadr/worker --prod /out

FROM node:24-alpine
WORKDIR /repo/apps/worker
COPY --from=build /repo/tsconfig.base.json /repo/tsconfig.base.json
COPY --from=build /out .
ENV NODE_ENV=production
USER node
CMD ["node", "--import", "tsx", "src/main.ts"]
