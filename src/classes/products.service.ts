import { SERVER } from "../constants";
import type { Product, ProductInsert } from "../interfaces/product";
import type {
  ProductsResponse,
  SingleProductResponse,
} from "../interfaces/responses";
import { Http } from "./http";

export class ProductsService {
  private http = new Http();

  getAll(
    page: number,
    search: string,
    sort: string,
    status: string | null,
    user: string | null
  ): Promise<ProductsResponse> {
    const params = new URLSearchParams({ page: String(page), search, sort });
    if (status) {
      params.append("status", status === "bookmarked" ? "bookmarks" : status);
      if (user) params.append("user", user);
    }
    return this.http.get<ProductsResponse>(`${SERVER}/products?${params}`);
  }

  async add(data: ProductInsert): Promise<Product> {
    const { product } = await this.http.post<
      SingleProductResponse,
      ProductInsert
    >(`${SERVER}/products`, data);
    return product;
  }

  delete(id: number): Promise<void> {
    return this.http.delete<void>(`${SERVER}/products/${id}`);
  }

  buy(id: number): Promise<void> {
    return this.http.put<void, undefined>(`${SERVER}/products/${id}/buy`);
  }

  addBookmark(id: number): Promise<void> {
    return this.http.post<void, undefined>(
      `${SERVER}/products/${id}/bookmarks`
    );
  }

  removeBookmark(id: number): Promise<void> {
    return this.http.delete<void>(`${SERVER}/products/${id}/bookmarks`);
  }

  async getById(id: number): Promise<Product> {
    const { product } = await this.http.get<SingleProductResponse>(
      `${SERVER}/products/${id}`
    );
    return product;
  }
}
