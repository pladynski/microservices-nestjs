import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { ProductGraftClient } from './product.graft-client';

@Controller('products')
export class ProductController {
  private readonly userGraft = new ProductGraftClient();

  constructor(private readonly productService: ProductService) {}

  @Post()
  async create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    const product = await this.productService.create(createProductDto);

    await this.userGraft.productCreated(
      product.id,
      product.name,
      product.description,
      product.imagePath,
      product.likes || 0,
    );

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

    await this.userGraft.productUpdated(
      product.id,
      product.name,
      product.description,
      product.imagePath,
      product.likes || 0,
    );

    return product;
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.userGraft.productDeleted(id);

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
