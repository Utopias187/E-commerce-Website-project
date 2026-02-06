const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi    = require('swagger-ui-express');

const spec = swaggerJsdoc({
  definition:{
    openapi:'3.0.0',
    info:{ title:'Da Sto API', version:'1.0.0' }
  },
  apis:['./routes/*.js']
});

module.exports = app =>
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
