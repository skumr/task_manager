FROM node:22-bookworm-slim AS frontend
WORKDIR /task_manager/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM eclipse-temurin:21-jdk-noble AS backend
WORKDIR /task_manager/demo
COPY demo/ .
RUN chmod +x mvnw && ./mvnw -DskipTests package

FROM eclipse-temurin:21-jre-noble
RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-client \
    && rm -rf /var/lib/apt/lists/*
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

WORKDIR /task_manager
COPY --from=backend /task_manager/demo/target/demo-0.0.1-SNAPSHOT.jar /task_manager/demo.jar
COPY --from=frontend /task_manager/frontend /task_manager/frontend
COPY db/create-database.sql /task_manager/db/create-database.sql
COPY docker-entrypoint.sh /task_manager/docker-entrypoint.sh
RUN chmod +x /task_manager/docker-entrypoint.sh

ENV SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/task_manager
EXPOSE 5001 5173
ENTRYPOINT ["/task_manager/docker-entrypoint.sh"]
