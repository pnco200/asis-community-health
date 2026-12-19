# ASIS web client

The Angular 20 client uses Spanish interface labels. See the [project overview](../README.md) for the survey workflow.

## Start the development server

Use Node.js 22.12+ on the 22.x line or Node.js 24 with npm. Start the [local API](../ProyectoFinal/README.md) on port 8080. From `front-angular/`, run the following commands.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). The home page requests **Reportes Públicos** from the API. Use the [campaign demo](../README.md#run-the-demo) for a signed-in session.

## Build and test

```sh
npx tsc -p tsconfig.app.json --noEmit
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The last command requires Chrome. The [Angular workspace](angular.json) selects the API URL at build time.

| Build | API base |
| --- | --- |
| [Development](src/environments/environment.ts) | `http://localhost:8080/ProyectoFinal/api` |
| [Production](src/environments/environment.prod.ts) | `/ProyectoFinal/api` on the host serving the client |

The production build writes static files to `dist/front-angular/browser/`. The [Dockerfile](../Dockerfile) serves these files at the Tomcat root and installs the [SPA fallback](../frontend-web.xml) for client routes.
