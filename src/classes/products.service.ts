import { SERVER } from "../constants.js";
import type { Product, ProductPost } from "../interfaces/product.js";
import type {
  ProductsResponse,
  SingleProductResponse,
} from "../interfaces/responses.js";
import { Http } from "./http.class.js";

export class ProductsService {
  #http = new Http();

  async getAll(): Promise<ProductsResponse> {
    const resp = await this.#http.get<ProductsResponse>(`${SERVER}/products`);
    return resp;
  }

  async get(params: URLSearchParams): Promise<ProductsResponse> {
    const resp = await this.#http.get<ProductsResponse>(
      `${SERVER}/products?${params.toString()}`
    );
    return resp;
  }

  async getProductId(id: string): Promise<Product> {
    const resp = await this.#http.get<SingleProductResponse>(
      `${SERVER}/products/${id}`
    );
    return resp.product;
  }

  async post(product: ProductPost): Promise<Product> {
    const resp = await this.#http.post<SingleProductResponse, ProductPost>(
      `${SERVER}/products`,
      product
    );
    return resp.product;
  }

  async postBookmark(id: string): Promise<void> {
    await this.#http.ajax<void>("POST", `${SERVER}/products/${id}/bookmarks`);
  }

  async removeBookmark(id: string): Promise<void> {
    await this.#http.ajax<void>("DELETE", `${SERVER}/products/${id}/bookmarks`);
  }

  async buyProduct(id: string): Promise<void> {
    await this.#http.ajax<void>("PUT", `${SERVER}/products/${id}/buy`);
  }

  async delete(id: number): Promise<void> {
    await this.#http.delete(`${SERVER}/products/${id}`);
  }
}
