import type { Product } from "./product";
import type { User } from "./user";

export interface RatingInsert {
  rating: number;
  comment: string;
  product: number;
}

export interface Rating {
  product: Pick<Product, "id" | "title">;
  user: Pick<User, "id" | "name">;
  rating?: number | null;
  comment?: string | null;
}
