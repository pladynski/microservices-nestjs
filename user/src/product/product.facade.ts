import { ProductLogic } from './product.logic';
import { ProductItem } from './product.item';

/**
 * Public Graftcode contract wrapping user ProductController EventPattern
 * handlers (product_created / product_updated) plus admin product_deleted emit.
 */
export class ProductFacade {
  static hostPid(): number {
    return process.pid;
  }

  /** @EventPattern('product_created') -> productService.create */
  static productCreated(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): string {
    // eslint-disable-next-line no-console
    console.log(
      '[user pid=' +
        process.pid +
        '] productCreated(' +
        id +
        ',' +
        name +
        ')',
    );
    ProductLogic.create(id, name, description, imagePath, likes);
    return 'ok';
  }

  /** @EventPattern('product_updated') -> productService.updateOne */
  static productUpdated(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): string {
    // eslint-disable-next-line no-console
    console.log(
      '[user pid=' +
        process.pid +
        '] productUpdated(' +
        id +
        ',' +
        name +
        ')',
    );
    ProductLogic.updateOne(id, name, description, imagePath, likes);
    return 'ok';
  }

  /** admin ProductController client.emit('product_deleted', id) */
  static productDeleted(id: number): string {
    // eslint-disable-next-line no-console
    console.log('[user pid=' + process.pid + '] productDeleted(' + id + ')');
    return ProductLogic.delete(id);
  }

  static getProductCount(): number {
    // eslint-disable-next-line no-console
    console.log('[user pid=' + process.pid + '] getProductCount()');
    return ProductLogic.find().length;
  }

  static getProductIds(): number[] {
    return ProductLogic.getProductIds();
  }

  static getProductName(id: number): string {
    // eslint-disable-next-line no-console
    console.log('[user pid=' + process.pid + '] getProductName(' + id + ')');
    return ProductLogic.findOne(id).name;
  }

  static getProductDescription(id: number): string {
    return ProductLogic.findOne(id).description;
  }

  static getProductImagePath(id: number): string {
    return ProductLogic.findOne(id).imagePath;
  }

  static getProductLikes(id: number): number {
    return ProductLogic.findOne(id).likes;
  }
}

export { ProductItem };
