/** Plain product DTO (no Nest/Mongoose types on the Graftcode surface). */
export class ProductItem {
  id: number;
  name: string;
  description: string;
  imagePath: string;
  likes: number;
  constructor(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.imagePath = imagePath;
    this.likes = likes;
  }
}
