import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Commande {
  id: number;
  adresse: string;
  telephone: string;
  ville: string;
  livraison: string;
  paiement: string;
  total: number;
  dateCommande: string;
  produitsJson: string;
}

@Injectable({
  providedIn: 'root'
})

export class CommandeService {
  private apiUrl = 'http://localhost:8081/api/commandes';

  constructor(private http: HttpClient) {}

  getCommandes(): Observable<Commande[]> {
    return this.http.get<Commande[]>(this.apiUrl);
  }
  decrementStock(produits: any[]) {
  return this.http.post('http://localhost:8080/api/products/decrement-stock', produits);
}

}
