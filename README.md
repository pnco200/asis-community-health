# ASIS · Community health surveys

**Angular 20 · TypeScript · Java 17 · Jersey · Hibernate · MySQL 8.0 · Tomcat 11**

ASIS helps public health teams analyze neighborhood surveys. A campaign links household conditions to individual responses so staff can ask questions such as **how many people reported a consultation and live in a home with piped water?** Staff can explore matches on a map, compare answers in charts and share PDF reports.

[Run the demo](#run-the-demo) · [REST API](ProyectoFinal/README.md) · [Angular client](front-angular/README.md) · [Course materials](#course-materials)

## From survey to result

The [sample campaign](examples/surveys/) contains eight people in three households. Six people reported a consultation. These charts come directly from the Angular application's Chart.js canvases using synthetic data.

| Health coverage | Age group | Transportation |
| :---: | :---: | :---: |
| ![Three public, two obra social and one prepaid plan](docs/images/coverage.png) | ![Three aged 18–39, two aged 40–59 and one aged 60 or over](docs/images/age.png) | ![Three by bus, two on foot and one by car](docs/images/transport.png) |

Adding the household condition narrows the result to **four people in two homes**. The list includes both kinds of survey. Each person's `Vivienda ID` points to the corresponding household's `Encuesta ID`.

![ASIS results for the two filters, with two household rows followed by four linked individual rows](docs/images/combined-filter.png)

## How it works

1. The [campaign form](front-angular/src/app/controllers/campanias/components/campania-form/campania-form.component.ts) parses two CSV files with Papa Parse. The [import endpoint](ProyectoFinal/src/main/java/asis/api/CampaniaController.java) matches each person's `ec5_branch_owner_uuid` to a household's `ec5_uuid`.
2. Each [survey](ProyectoFinal/src/main/java/asis/models/Encuesta.java) stores answers as [question and value pairs](ProyectoFinal/src/main/java/asis/models/Renglon.java). New questions can appear as CSV headers without adding a database column for each one.
3. [RenglonDAO](ProyectoFinal/src/main/java/asis/dao/RenglonDAO.java) filters homes and residents separately in MySQL and joins the matches by household. The [results view](front-angular/src/app/controllers/renglones/components/renglones-list/renglones-list.component.ts) sends distinct survey IDs for aggregation and plots coordinates with Leaflet.

## Run the demo

Use Docker Compose and Node.js 22.12+ from the repository root. For a native setup, start the [API](ProyectoFinal/README.md) and [client](front-angular/README.md) instead, then follow the same demo steps.

1. Copy [.env.example](.env.example) to `.env`. Set `ASIS_DB_PASSWORD` to a unique local password before the first start. Keep the demo on localhost and use fictional data only.
2. Run `docker compose up --build -d`. Wait until [the roles endpoint](http://127.0.0.1:8080/ProyectoFinal/api/roles) returns `[]`. The [Compose configuration](compose.yaml) keeps MySQL and uploaded reports in separate volumes.
3. Run `node examples/demo.mjs seed` once against the empty database. The [demo script](examples/demo.mjs) creates an administrator, a neighborhood and the **Acceso a la salud** campaign. Save the generated login locally.
4. Open [ASIS](http://127.0.0.1:8080/) or the [development client](http://localhost:4200/). Select **Iniciar Sesion**, sign in and open **Campañas → Editar**. Choose [households.csv](examples/surveys/households.csv) for **Archivo de Viviendas** and [people.csv](examples/surveys/people.csv) for **Archivo de Personas**. **Uploading replaces the campaign's surveys before the API validates both lists.** Use the empty demo campaign and select **Actualizar**.
5. Open **Ver**, select `Consulta (PERSONA)` = `Si` and click **GUARDAR → Ver Gráficos → Ver Gráfico**. For the combined result, reopen the campaign, select both `Consulta` = `Si` and `Agua (VIVIENDA)` = `Red` using **+**, then click **GUARDAR → Ver Lista**.
6. Run `node examples/demo.mjs check` to verify the coverage counts and household links through the API. Stop the containers with `docker compose down`. The volumes persist between runs.

## Course materials

The Spanish [user stories](docs/coursework/user-stories/), [wireframes](docs/coursework/wireframes.pptx), [database design](docs/coursework/database.pdf) and [presentation](docs/coursework/presentation.pptx) document the project from requirements to delivery.

## Credits

**Gastón Amantea and Nicolás Panico** · Group 10, Java y Aplicaciones Avanzadas sobre Internet, Universidad Nacional de La Plata, 2025.

Additional repository contributions by José Francisco Blanco, Diego Bellante and Jorge Rosso. Map data © OpenStreetMap contributors.
