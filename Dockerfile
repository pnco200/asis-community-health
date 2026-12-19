# =========================
# Backend build (Maven)
# =========================
FROM maven:3.9-eclipse-temurin-17 AS backend-builder
WORKDIR /app/backend
COPY ProyectoFinal/pom.xml .
COPY ProyectoFinal/src src
RUN mvn -q package

# =========================
# Frontend build (Angular)
# =========================
FROM node:20 AS frontend-builder
WORKDIR /app/frontend
COPY front-angular/package.json front-angular/package-lock.json ./
RUN npm ci
COPY front-angular/ .
RUN npm run build

# =========================
# Runtime (Tomcat)
# =========================
FROM tomcat:11.0-jdk17-temurin

# Backend WAR
COPY --from=backend-builder /app/backend/target/ProyectoFinal-0.0.1-SNAPSHOT.war /usr/local/tomcat/webapps/ProyectoFinal.war

# Angular at the root context
RUN rm -rf /usr/local/tomcat/webapps/ROOT
COPY --from=frontend-builder /app/frontend/dist/front-angular/browser /usr/local/tomcat/webapps/ROOT/

# Route client URLs to the Angular entry point
RUN mkdir -p /usr/local/tomcat/webapps/ROOT/WEB-INF
COPY frontend-web.xml /usr/local/tomcat/webapps/ROOT/WEB-INF/web.xml

# Report storage
ENV REPORTS_DIR=/data/reportes
RUN mkdir -p ${REPORTS_DIR}/public_docs ${REPORTS_DIR}/private_docs
VOLUME ["/data/reportes"]
ENV CATALINA_OPTS="-Dreports.dir=/data/reportes -Dtomcat.util.http.parser.HttpParser.requestTargetAllow=[]{}^\|"

EXPOSE 8080
