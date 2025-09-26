// src/app/services/product.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Produit complet (reçu de l'API avec ID)
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string;
}

// Produit à créer (POST) — sans ID
export interface NewProduct {
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string;
}

@Injectable({
  providedIn: 'root'
})

export class ProductService {
  private baseUrl = 'http://localhost:8081/api/products';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  updateProduct(product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${product.id}`, product);
  }

  // 👇 Ajout modifié : on n'accepte que des produits sans ID
  addProduct(product: NewProduct): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, product);
  }
  checkStock(productId: number, quantity: number): Observable<{ available: boolean; message?: string }> {
  return this.http.get<{ available: boolean; message?: string }>(
    `${this.baseUrl}/check-stock/${productId}?quantity=${quantity}`
  );
}

}
