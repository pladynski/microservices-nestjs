// Graftcode contract of the user service's RabbitMQ listener (src/listener.ts), hosted by Graftcode Gateway (gg)
// in its own process. gg's RabbitMQ plugin consumes the original 'user_queue' and calls these methods; they run the
// unchanged ProductController event handlers ('product_created', 'product_updated') of the built app (npm run build).
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { ProductController } = require('../dist/product/product.controller');

const controller = NestFactory.createApplicationContext(AppModule).then((app) => app.get(ProductController));

class ProductEvents {
  static async productCreated(product) {
    await (await controller).create(JSON.parse(product));
    return true;
  }

  static async productUpdated(product) {
    await (await controller).updateOne(JSON.parse(product));
    return true;
  }
}

module.exports = { ProductEvents };
