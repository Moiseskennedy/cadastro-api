FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /app
COPY pom.xml mvnw ./
COPY .mvn/ .mvn/
COPY src/ src/
RUN sh ./mvnw -B -DskipTests package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /app/target/cadastro-api-*.jar app.jar
ENV SERVER_PORT=10000
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "app.jar"]