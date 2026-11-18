import type { Product } from "./product";
import type { User } from "./user";

export interface RatingInsert {
  rating: number;
  comment: string;
  product: number;
}

export interface Rating extends Omit<RatingInsert, "product"> {
  product: Product;
  user: User;
}

// Shape returned by GET /ratings/user/me and GET /ratings/user/:idUser.
// The API sends only some fields of the product and the other party.
export interface ReceivedRating extends Omit<RatingInsert, "product"> {
  product: Pick<Product, "id" | "title" | "price" | "status">;
  user: Pick<User, "id" | "name" | "photo">;
}
