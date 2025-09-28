import type { Express } from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Patient API',
      version: '1.0.0',
      description: 'API for managing patients and identifiers'
    },
    servers: [
      {
        url: 'http://localhost:4000'
      }
    ]
  },
  apis: [
    './src/docs/components.yaml',
    './src/core/http/server.ts',
    './src/modules/**/routers/*.ts',
    './dist/core/http/server.js',
    './dist/modules/**/routers/*.js'
  ]
};

const swaggerSpec = swaggerJSDoc(options);

export function setupSwagger(app: Express): void {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
