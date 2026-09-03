import { ProductItem } from './product.item';

/**
 * Domain logic shared by Graftcode ProductFacade.
 * Mirrors user ProductService.create / updateOne (EventPattern handlers)
 * without Mongo/Nest so the gg node can host it.
 */
const products: ProductItem[] = [];

export class ProductLogic {
  static create(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): ProductItem {
    const product = new ProductItem(
      Number(id),
      String(name),
      String(description),
      String(imagePath),
      Number(likes) || 0,
    );
    products.push(product);
    return product;
  }

  static updateOne(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): ProductItem {
    const product = ProductLogic.findOne(id);
    product.name = String(name);
    product.description = String(description);
    product.imagePath = String(imagePath);
    product.likes = Number(likes) || 0;
    return product;
  }

  static delete(id: number): string {
    const idx = products.findIndex((p) => p.id === Number(id));
    if (idx >= 0) {
      products.splice(idx, 1);
    }
    return 'ok';
  }

  static find(): ProductItem[] {
    return products.slice();
  }

  static findOne(id: number): ProductItem {
    const product = products.find((p) => p.id === Number(id));
    if (!product) {
      throw new Error('Product with an ID of ' + id + ' was not found.');
    }
    return product;
  }

  static getProductIds(): number[] {
    return products.map((p) => p.id);
  }
}
