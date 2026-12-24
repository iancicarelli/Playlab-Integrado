# Compilación
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src src
# Las pruebas necesitan Docker: las ejecuta el CI
RUN mvn -B -q clean package -DskipTests

# Ejecución
FROM eclipse-temurin:17-jre
RUN useradd --system --no-create-home playlab
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
USER playlab
EXPOSE 8080
# La memoria se ajusta al límite del contenedor
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=50 -XX:+UseSerialGC -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "-jar", "app.jar"]
