# Images to deploy the app. How to use them: docs/DEPLOY.md
#   docker build -t justina .                   → everything in one container (last stage: "all")
#   docker compose -f deploy/docker-compose.yml → separate containers ("server" and "web")

FROM node:22-alpine AS client-build
WORKDIR /app
COPY client/package.json client/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY client/ ./
# "/" means that the API answers in the same address as the app, whatever it is: nginx passes it the requests
ENV VITE_API_URL=/
# Only for a demo with login buttons: anyone can read this password in the page
ARG VITE_DEMO_PASSWORD=
RUN VITE_DEMO_PASSWORD="$VITE_DEMO_PASSWORD" npm run build

FROM eclipse-temurin:21-jdk AS server-build
WORKDIR /app
COPY server/ ./
# The cache mount keeps the Maven downloads between builds
RUN --mount=type=cache,target=/root/.m2 ./mvnw -q -B package -Dmaven.test.skip=true && mv target/server-*.jar app.jar

FROM eclipse-temurin:21-jre-alpine AS server
WORKDIR /app
COPY --from=server-build /app/app.jar ./
USER nobody
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=60s --retries=6 \
  CMD wget -qO /dev/null http://localhost:8080/v1/api/render/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]

FROM nginx:1.29-alpine AS web
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=client-build /app/dist /usr/share/nginx/html
ENV PORT=8080 API_UPSTREAM=server:8080 NGINX_ENVSUBST_FILTER="^(PORT|API_UPSTREAM)$"
EXPOSE 8080

# Ubuntu 24.04: its PostgreSQL is 16, the same as in the other ways to run the app
FROM eclipse-temurin:21-jre-noble AS all
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl gettext-base nginx-light postgresql-16 \
  && rm -rf /var/lib/apt/lists/* /var/lib/postgresql/16/main /etc/nginx/sites-enabled/default
COPY deploy/nginx.conf.template /etc/justina/nginx.conf.template
COPY deploy/all-in-one.sh /usr/local/bin/all-in-one.sh
COPY --from=client-build /app/dist /usr/share/nginx/html
COPY --from=server-build /app/app.jar /app/app.jar
ENV PORT=8080
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=90s --retries=6 \
  CMD curl -fsS -o /dev/null "http://localhost:$PORT/v1/api/render/health" || exit 1
ENTRYPOINT ["bash", "/usr/local/bin/all-in-one.sh"]
