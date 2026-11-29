import { SERVER } from "../constants";
import type { Category } from "../interfaces/category";
import type { CategoriesResponse } from "../interfaces/responses";
import { Http } from "./http";

export class CategoriesService {
  private http = new Http();

  async getAll(): Promise<Category[]> {
    const { categories } = await this.http.get<CategoriesResponse>(
      `${SERVER}/categories`
    );
    return categories;
  }
}
