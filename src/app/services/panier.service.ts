import { Injectable } from '@angular/core';
import { Product } from './product.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class PanierService {
  private key = 'panier';

  getPanier(): CartItem[] {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  updatePanier(cart: CartItem[]): void {
    localStorage.setItem(this.key, JSON.stringify(cart));
  }

  addToPanier(product: Product, quantity: number): void {
    let panier = this.getPanier();
    const index = panier.findIndex(item => item.product.id === product.id);

    if (index !== -1) {
      panier[index].quantity += quantity;
    } else {
      panier.push({ product, quantity });
    }
    this.updatePanier(panier);
  }

  clearPanier(): void {
    localStorage.removeItem(this.key);
  }
}
