FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --prefer-offline
COPY . .
RUN mkdir -p /app/uploads
EXPOSE 4100
CMD ["node", "server.js"]
