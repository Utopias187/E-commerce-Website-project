const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi    = require('swagger-ui-express');

const text = { type: 'string' };

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Da Sto API', version: '1.0.0' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        Product: {
          type: 'object',
          required: ['name', 'price'],
          properties: {
            name: text, price: { type: 'number', minimum: 0 }, category: text,
            images: { type: 'array', items: text }, stock: { type: 'integer' }, description: text
          }
        },
        Shipping: {
          type: 'object',
          required: ['name', 'address', 'city', 'state', 'zip'],
          properties: { name: text, address: text, city: text, state: text, zip: text, country: text }
        }
      }
    }
  },
  apis: [path.join(__dirname, 'routes', '*.js').replace(/\\/g, '/')]
});

module.exports = app =>
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
module.exports.spec = spec;
