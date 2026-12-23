# Local development image (docker compose --profile app). To publish the client, see docs/SETUP.md.
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
EXPOSE 5173
# 0.0.0.0 is needed inside the container; docker-compose.yml publishes it on this machine only
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]
