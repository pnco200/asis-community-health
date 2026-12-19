# ASIS REST API

The API runs as a Java 17 WAR on Tomcat 11. Jersey handles HTTP requests, Weld injects the data access objects, and Hibernate persists survey records in MySQL 8.0. For the full application, see the [project overview](../README.md).

## Build

Use Maven 3.9 and a JDK with Java 17 support. Set `JAVA_HOME` to the JDK. From `ProyectoFinal/`, run the following command.

```sh
mvn package
```

The output is `target/ProyectoFinal-0.0.1-SNAPSHOT.war`. The [Maven project](pom.xml) targets release 17.

## Run on a local Tomcat instance

1. Create an empty MySQL 8.0 schema named `asis` and a dedicated account with privileges on that schema only. Hibernate uses [schema update](src/main/resources/META-INF/persistence.xml) on startup. Use a disposable database.
2. Set the following variables in the environment of the Tomcat process. [JPAUtil](src/main/java/asis/utils/JPAUtil.java) reads the three database settings at runtime.

   | Variable | Value |
   | --- | --- |
   | `ASIS_DB_URL` | `jdbc:mysql://127.0.0.1:3306/asis` |
   | `ASIS_DB_USER` | Local schema account |
   | `ASIS_DB_PASSWORD` | Unique password for that account |
   | `REPORTS_DIR` | Optional writable folder outside the web root. Defaults to `<user.home>/ProyectoFinal/docs` unless the JVM sets `reports.dir`. |

3. With Tomcat stopped, copy the WAR into a fresh instance as `webapps/ProyectoFinal.war`. Keep this exact name so the [servlet mappings](src/main/webapp/WEB-INF/web.xml) and Angular URLs agree.
4. Start Tomcat on port 8080 with `bin/catalina.bat run` on Windows or `bin/catalina.sh run` on Unix. Open [Swagger UI](http://localhost:8080/ProyectoFinal/swagger-ui/index.html) to explore the [OpenAPI description](http://localhost:8080/ProyectoFinal/openapi).

## Verify the API

```sh
curl -f http://localhost:8080/ProyectoFinal/api/roles
curl -f http://localhost:8080/ProyectoFinal/api/reportes/listar/publico
```

With an empty schema and a new reports directory, both calls return `[]`. The first exercises MySQL. The second reads `public_docs` on disk. [ReporteController](src/main/java/asis/api/ReporteController.java) stores uploads in `public_docs` or `private_docs` and prefixes each filename with a sequence number. The [sample PDFs](../examples/reports/) provide test inputs.

Start the [Angular client](../front-angular/README.md) and follow the [campaign demo](../README.md#run-the-demo) to verify the import and aggregation endpoints.
