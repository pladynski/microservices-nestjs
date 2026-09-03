"use strict";

const products = [];

class ProductItem {
  constructor(id, name, description, imagePath, likes) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.imagePath = imagePath;
    this.likes = likes;
  }
}

class ProductLogic {
  static create(id, name, description, imagePath, likes) {
    const product = new ProductItem(
      Number(id),
      String(name),
      String(description),
      String(imagePath),
      Number(likes) || 0
    );
    products.push(product);
    return product;
  }

  static updateOne(id, name, description, imagePath, likes) {
    const product = ProductLogic.findOne(id);
    product.name = String(name);
    product.description = String(description);
    product.imagePath = String(imagePath);
    product.likes = Number(likes) || 0;
    return product;
  }

  static delete(id) {
    const idx = products.findIndex((p) => p.id === Number(id));
    if (idx >= 0) products.splice(idx, 1);
    return "ok";
  }

  static find() {
    return products.slice();
  }

  static findOne(id) {
    const product = products.find((p) => p.id === Number(id));
    if (!product) {
      throw new Error("Product with an ID of " + id + " was not found.");
    }
    return product;
  }

  static getProductIds() {
    return products.map((p) => p.id);
  }
}

class ProductFacade {
  static hostPid() {
    return process.pid;
  }

  static productCreated(id, name, description, imagePath, likes) {
    console.log("[user pid=" + process.pid + "] productCreated(" + id + "," + name + ")");
    ProductLogic.create(id, name, description, imagePath, likes);
    return "ok";
  }

  static productUpdated(id, name, description, imagePath, likes) {
    console.log("[user pid=" + process.pid + "] productUpdated(" + id + "," + name + ")");
    ProductLogic.updateOne(id, name, description, imagePath, likes);
    return "ok";
  }

  static productDeleted(id) {
    console.log("[user pid=" + process.pid + "] productDeleted(" + id + ")");
    return ProductLogic.delete(id);
  }

  static getProductCount() {
    console.log("[user pid=" + process.pid + "] getProductCount()");
    return ProductLogic.find().length;
  }

  static getProductIds() {
    return ProductLogic.getProductIds();
  }

  static getProductName(id) {
    console.log("[user pid=" + process.pid + "] getProductName(" + id + ")");
    return ProductLogic.findOne(id).name;
  }

  static getProductDescription(id) {
    return ProductLogic.findOne(id).description;
  }

  static getProductImagePath(id) {
    return ProductLogic.findOne(id).imagePath;
  }

  static getProductLikes(id) {
    return ProductLogic.findOne(id).likes;
  }
}

module.exports = { ProductFacade, ProductItem, ProductLogic };
