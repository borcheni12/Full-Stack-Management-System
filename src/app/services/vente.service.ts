import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface CommandePayload {
  adresse: string;
  telephone: string;
  ville: string;
  livraison: string;
  paiement: string;
  produits: {
    produitId: number;
    quantite: number;
    prixUnitaire: number;
    nom: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class VenteService {
  private apiUrl = 'http://localhost:8081/api/ventes'; 

  constructor(private http: HttpClient) {}

  passerCommande(payload: CommandePayload): Observable<any> {
    return this.http.post(this.apiUrl + '/passer-commande', payload);
  }
}
