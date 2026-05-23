const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Nexus Platform API',
      version: '0.1.0',
      description: 'Investor & Entrepreneur collaboration platform — backend API.',
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Local dev' },
      { url: 'https://nexus-backend.onrender.com', description: 'Render production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
};

const spec = swaggerJsdoc(options);

module.exports = function swaggerSetup(app) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.get('/api/docs.json', (_req, res) => res.json(spec));
};
