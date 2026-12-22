# Builds the app into a small image that runs Next's standalone server. See DEPLOY.md.

FROM node:22-alpine AS build

# NEXT_PUBLIC_* values are inlined into the browser bundle at build time, so they are build args. Never pass a secret this way.
ARG AUTH_API_ENDPOINT
ARG APE_TASKS_API_ENDPOINT
ARG GOOGLE_CLIENT_ID

ENV NEXT_PUBLIC_AUTH_API_ENDPOINT=${AUTH_API_ENDPOINT}
ENV NEXT_PUBLIC_APE_TASKS_API_ENDPOINT=${APE_TASKS_API_ENDPOINT}
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS production

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=8080

WORKDIR /app

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node

EXPOSE 8080

CMD ["node", "server.js"]
