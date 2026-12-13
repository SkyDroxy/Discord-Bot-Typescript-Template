FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY tsconfig.json ./
COPY src ./src

USER node
# Pass the variables with `docker run --env-file .env` (the .env file is not copied)
CMD ["./node_modules/.bin/tsx", "src/index.ts"]
