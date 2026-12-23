# EduLoan

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.0.5.

## Development server

To start a local development server, run:

```bash
npm run start:dev
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

University searches use the application's server-side `/api/universities` endpoint,
which retrieves the configured university API. Run the Angular SSR server when
hosting the application; serving only static browser files will not support this endpoint.

The enquiry portal is available at `/track` and the staff portal at `/staff`.
Customers verify their mobile number via a server-generated SMS OTP before seeing
enquiries. The API migrations, portal secrets, SMS provider configuration and
staff provisioning are prerequisites for these screens.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Deploying to Azure App Service

The GitHub Actions workflow deploys pushes to the `development` branch to a Linux Node.js App Service. Configure these in the client GitHub repository under **Settings > Secrets and variables > Actions**:

- Secret `AZURE_CREDENTIALS`: Azure service principal credentials, in the same JSON format used by the API workflow. The principal must have deployment access to the client App Service.
- Variable `AZURE_WEBAPP_NAME`: the name of the client App Service, not the API App Service.

Configure the client App Service to use Node.js 22. The deployment package's `npm start` script runs the compiled SSR server. Leave the App Service startup command empty, or set it to:

```bash
node dist/edu-loan/server/server.mjs
```

The workflow builds the application and packages its production dependencies, so disable App Service build automation (`SCM_DO_BUILD_DURING_DEPLOYMENT`) for this deployment.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
