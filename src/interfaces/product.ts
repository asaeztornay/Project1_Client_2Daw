import type { Category } from "./category";

export interface ProductPost {
    title: string;
    description: string;
    price: number;
    category: number;
    mainPhoto: string;
}

export interface Product extends Omit<ProductPost,'category'> {
    id: number;
    category: Category
}

export interface ProductsResponse {
    products: Product[];
}

export interface SingleProductResponse {
    product: Product;
}