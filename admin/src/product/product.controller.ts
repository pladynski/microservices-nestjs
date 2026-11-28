import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Inject,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { ClientProxy } from '@nestjs/microservices';
import { GraftConfig, ProductEvents } from '@graft/npm-nestjs-user-service';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    @Inject('USER_SERVICE') private readonly client: ClientProxy,
  ) {
    // Graftcode: user service graft calls travel over the same broker and user_queue (RabbitMQ plugin)
    const amqp = new URL(process.env.AMQP_URL);
    GraftConfig.setConfig(JSON.stringify({ configurations: { '@graft/npm-nestjs-user-service': { plugin: {
      name: 'RabbitmqPlugin', host: amqp.hostname, port: Number(amqp.port || 5672), queue: 'user_queue',
      user: decodeURIComponent(amqp.username), password: decodeURIComponent(amqp.password),
      vhost: decodeURIComponent(amqp.pathname.slice(1)) || '/' } } } }));
    this.client.connect().catch(console.error); // declares user_queue (durable: false) as before
  }

  @Post()
  async create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    const product = await this.productService.create(createProductDto);

    ProductEvents.productCreated(JSON.stringify(product)).catch(console.error);

    return product;
  }

  @Get()
  async find(): Promise<Product[]> {
    return await this.productService.find();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return await this.productService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.productService.update(id, updateProductDto);

    ProductEvents.productUpdated(JSON.stringify(product)).catch(console.error);

    return product;
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    // Graftcode: no call here; the user service has no 'product_deleted' handler (the event was dropped there)

    return await this.productService.delete(id);
  }

  @Patch(':id/like')
  async like(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    return await this.productService.like(id, updateProductDto);
  }
}
