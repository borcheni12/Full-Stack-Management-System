import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';  // <-- ajouter ReactiveFormsModule
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';
import { HomeComponent } from './home/home.component';
import { ListeProduitsComponent } from './liste-produits/liste-produits.component';
import { InscriptionComponent } from './inscription/inscription.component';
import { ConnexionComponent } from './connexion/connexion.component';
import { PasserCommandeComponent } from './passer-commande/passer-commande.component';
import { ListeCommandesComponent } from './liste-commandes/liste-commandes.component';
import { PortefeuilleComponent } from './portefeuille/portefeuille.component';
import { FactureComponent } from './facture/facture.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    ListeProduitsComponent,
    InscriptionComponent,
    ConnexionComponent,
    PasserCommandeComponent,
    ListeCommandesComponent,
    PortefeuilleComponent,
    FactureComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule  // <--- Ajout ici
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
