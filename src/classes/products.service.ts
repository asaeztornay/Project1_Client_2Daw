import { SERVER } from "../constants.js";
import type {
    SingleProductResponse,
    Product,
    ProductPost
} from "../interfaces/product.js";
import type { ProductsResponse } from "../interfaces/responses.js";
import { Http } from "./http.class.js";

export class ProductsService {
  #http = new Http();

  async getAll(): Promise<ProductsResponse> {
    const resp = await this.#http.get<ProductsResponse>(`${SERVER}/products`);
    return resp;
  }

  async get(params: URLSearchParams): Promise<ProductsResponse> {
    const resp = await this.#http.get<ProductsResponse>(`${SERVER}/products?${params.toString()}`);
    return resp;
  }

  async post(product: ProductPost): Promise<Product> {
    const resp = await this.#http.post<SingleProductResponse, ProductPost>(
      `${SERVER}/products`,
      product
    );
    return resp.product;
  }

  async delete(id: number): Promise<void> {
    await this.#http.delete(`${SERVER}/products/${id}`);
  }
}
