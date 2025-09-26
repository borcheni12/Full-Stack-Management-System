import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface DetailCommandes {
  id?: number;
  nom: string;
  quantite: number;
  prixUnitaire: number;
}

interface Commande {
  id?: number;
  adresse?: string;
  telephone?: string;
  ville?: string;
  livraison?: string;
  paiement?: string;
  total?: number;
  dateCommande?: string;
  detailCommandes?: DetailCommandes[];
}

@Component({
  selector: 'app-liste-commandes',
  templateUrl: './liste-commandes.component.html',
  styleUrls: ['./liste-commandes.component.css']
})
export class ListeCommandesComponent implements OnInit {
  commandes: Commande[] = [];
  selectedCommande: Commande | null = null;

  dateRecherche: string = '';
  searchType: 'jour' | 'mois' = 'mois';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<Commande[]>('http://localhost:8081/api/commandes').subscribe({
      next: data => {
        this.commandes = data
          .map(cmd => {
            const produits: DetailCommandes[] = cmd.detailCommandes?.map(ele => ({
              id: ele.id,
              nom: (ele as any).produit?.name || ele.nom || 'Nom inconnu',
              quantite: ele.quantite,
              prixUnitaire: ele.prixUnitaire
            })) || [];

            return {
              ...cmd,
              detailCommandes: produits
            };
          })
          .sort((a, b) => {
            const dateA = new Date(a.dateCommande || '').getTime();
            const dateB = new Date(b.dateCommande || '').getTime();
            return dateB - dateA;
          });
      },
      error: err => {
        console.error('Erreur récupération commandes', err);
      }
    });
  }

  get commandesFiltrees(): Commande[] {
    if (!this.dateRecherche) return this.commandes;

    return this.commandes.filter(c => {
      if (!c.dateCommande) return false;
      const isoDate = new Date(c.dateCommande).toISOString();

      if (this.searchType === 'mois') {
        return isoDate.substring(0, 7) === this.dateRecherche;
      } else {
        return isoDate.substring(0, 10) === this.dateRecherche;
      }
    });
  }

  openDetails(cmd: Commande) {
    this.selectedCommande = cmd;
  }

  navigate(path: string[]) {
    this.router.navigate(path);
  }
}
