import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Commande {
  id: number;
  adresse: string;
  telephone: string;
  ville: string;
  livraison: string;
  paiement: string;
  total: number;
  dateCommande: string;
}

@Component({
  selector: 'app-portefeuille',
  templateUrl: './portefeuille.component.html',
  styleUrls: ['./portefeuille.component.css']
})
export class PortefeuilleComponent implements OnInit {
  commandes: Commande[] = [];
  totalGeneral: number = 0;
  dateRecherche: string = '';
  searchType: 'jour' | 'mois' = 'mois';

  constructor(private http: HttpClient ,private router: Router ) {}

  ngOnInit(): void {
    this.http.get<Commande[]>('http://localhost:8081/api/commandes')
      .subscribe(data => {
        this.commandes = data.sort((a, b) => new Date(b.dateCommande).getTime() - new Date(a.dateCommande).getTime());
        this.totalGeneral = this.commandes.reduce((sum, c) => sum + c.total, 0);
      });
  }

  openAdminPanel(): void {
    this.router.navigate(['/liste-produits']);
  }

  openAdminPanel2(): void {
    this.router.navigate(['/commandes']);
  }

  isAdmin(): boolean {
    const role = localStorage.getItem('role');
    return role?.toUpperCase() === 'ADMIN';
  }

  get commandesFiltrees(): Commande[] {
    if (!this.dateRecherche) return this.commandes;

    if (this.searchType === 'mois') {
      // مقارنة بالشهر فقط (yyyy-MM)
      return this.commandes.filter(c =>
        new Date(c.dateCommande).toISOString().substring(0,7) === this.dateRecherche
      );
    } else {
      // مقارنة باليوم (yyyy-MM-dd)
      return this.commandes.filter(c =>
        new Date(c.dateCommande).toISOString().substring(0,10) === this.dateRecherche
      );
    }
  }

  get totalFiltre(): number {
    return this.commandesFiltrees.reduce((sum, c) => sum + c.total, 0);
  }
}
