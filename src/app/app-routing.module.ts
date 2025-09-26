import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ListeProduitsComponent } from './liste-produits/liste-produits.component';
import { InscriptionComponent } from './inscription/inscription.component';
import { ConnexionComponent } from './connexion/connexion.component';
import { PasserCommandeComponent } from './passer-commande/passer-commande.component';
import { ListeCommandesComponent } from './liste-commandes/liste-commandes.component';
import { PortefeuilleComponent } from './portefeuille/portefeuille.component';
import { FactureComponent } from './facture/facture.component';
const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'liste-produits', component: ListeProduitsComponent },
  { path: 'users', component: InscriptionComponent },
  { path: 'connexion', component: ConnexionComponent },
  { path: 'passer-commande', component: PasserCommandeComponent },
   { path: 'commandes', component: ListeCommandesComponent },
   { path: 'portfeuille', component: PortefeuilleComponent },
   { path: 'facture', component: FactureComponent },
  { path: '**', redirectTo: '', pathMatch: 'full' }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
