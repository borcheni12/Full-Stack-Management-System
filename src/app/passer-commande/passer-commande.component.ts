import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { PanierService } from '../services/panier.service';
import jsPDF from 'jspdf';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  quantity: number;
}

@Component({
  selector: 'app-passer-commande',
  templateUrl: './passer-commande.component.html',
  styleUrls: ['./passer-commande.component.css']
})
export class PasserCommandeComponent implements OnInit {
  commandeForm!: FormGroup;
  popupVisible: boolean = false;
  panierItems: any[] = [];
   username: string | null = null;
  currentDate: Date = new Date();
  
  constructor(private fb: FormBuilder, private http: HttpClient, private panierService: PanierService) {}

ngOnInit(): void {
  this.commandeForm = this.fb.group({
    adresse: ['', [Validators.required, Validators.minLength(5)]],
    telephone: ['', [Validators.required, Validators.pattern(/^\+?\d{7,15}$/)]],
    ville: ['', Validators.required],
    livraison: ['domicile', Validators.required],
    paiement: [''],
    numeroCarte: [''],
    cvc: ['']
  });
  this.username = localStorage.getItem('username');
  this.commandeForm.get('livraison')?.valueChanges.subscribe(mode => {
    if (mode === 'domicile') {
      this.commandeForm.get('paiement')?.setValidators([Validators.required]);
      this.commandeForm.get('numeroCarte')?.setValidators([
        Validators.required,
        Validators.pattern(/^(\d{4}\s){3}\d{4}$/)
      ]);
      this.commandeForm.get('cvc')?.setValidators([
        Validators.required,
        Validators.pattern(/^\d{3}$/)
      ]);
    } else {
      this.commandeForm.get('paiement')?.clearValidators();
      this.commandeForm.get('numeroCarte')?.clearValidators();
      this.commandeForm.get('cvc')?.clearValidators();
    }

    this.commandeForm.get('paiement')?.updateValueAndValidity();
    this.commandeForm.get('numeroCarte')?.updateValueAndValidity();
    this.commandeForm.get('cvc')?.updateValueAndValidity();
  });

  this.panierItems = this.panierService.getPanier() || [];
}


  formatCardNumber() {
    let value = this.commandeForm.get('numeroCarte')?.value || '';
    value = value.replace(/\D/g, '');
    if (value.length > 16) value = value.substr(0, 16);
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.substr(i, 4));
    }
    this.commandeForm.get('numeroCarte')?.setValue(parts.join(' '), { emitEvent: false });
  }

 


  decreaseQuantity(index: number) {
    const item = this.panierItems[index];
    if (item.quantity > 1) {
      item.quantity--;
      this.panierService.updatePanier(this.panierItems);
    }
  }

 increaseQuantity(index: number) {
  const item = this.panierItems[index];
  const productId = item.product.id;
  const newQuantity = item.quantity + 1;

  this.http.get<boolean>(`http://localhost:8081/api/commandes/check-stock/${productId}?quantity=${newQuantity}`)
    .subscribe({
      next: (disponible) => {
        if (disponible) {
          item.quantity = newQuantity;
          this.panierService.updatePanier(this.panierItems);
        } else {
          alert('Stock insuffisant pour ce produit.');
        }
      },
      error: (err) => {
        console.error('Erreur lors de la vérification du stock', err);
        alert('Erreur lors de la vérification du stock.');
      }
    });
}
removeProduct(index: number) {
  
    this.panierItems.splice(index, 1);
    this.panierService.updatePanier(this.panierItems);
  
}

totalCommande: number = 0;

calculateTotal(): number {
  let total = 0;
  for (const item of this.panierItems) {
    total += item.quantity * item.product.price;
  }
  if (this.commandeForm && this.commandeForm.get('livraison')?.value === 'domicile') {
    total += 7;
  }
  return total;
}

getTotalPanier(): number {
  let total = 0;
  for (const item of this.panierItems) {
    total += item.quantity * item.product.price;
    console.log("non domicile " ,total)
  }
  if (this.commandeForm && this.commandeForm.get('livraison')?.value === 'domicile') {
    total += 7;
    console.log("a domicile " ,total)
  }
  
  return total;
}


generatePDF() {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Votre commande', 14, 22);

    doc.setFontSize(12);
    doc.text(`Client: ${this.username || 'Invité'}`, 14, 32);
    doc.text(`Date: ${this.currentDate.toLocaleDateString()}`, 14, 40);

    let y = 50;
    doc.text('Produits:', 14, y);

    this.panierItems.forEach(item => {
      y += 10;
      const line = `${item.product.name} x${item.quantity} - ${(item.product.price * item.quantity).toFixed(2)} TND`;
      doc.text(line, 20, y);
    });

    y += 15;
    doc.setFontSize(14);
    doc.text(`Total: ${this.getTotalPanier().toFixed(2)} TND`, 14, y);

    doc.save('commande.pdf');
  }


onSubmit(): void {
  if (this.panierItems.length === 0) {
    alert("Votre panier est vide.");
    return;
  }

  const livraison = this.commandeForm.value.livraison;

  if (livraison === 'local') {
    if (
      !this.commandeForm.value.adresse ||
      !this.commandeForm.value.telephone ||
      !this.commandeForm.value.ville
    ) {
      alert('Veuillez remplir adresse, téléphone et ville.');
      return;
    }
  } else if (livraison === 'domicile') {
    if (this.commandeForm.invalid) {
      alert('Veuillez remplir correctement tous les champs requis.');
      return;
    }
  }

  const commande = {
    adresse: this.commandeForm.value.adresse,
    telephone: this.commandeForm.value.telephone,
    ville: this.commandeForm.value.ville,
    livraison: livraison,
    paiement: this.commandeForm.value.paiement,
    dateCommande: new Date(),
    detailCommandes: this.panierItems.map(item => ({
      produit: item.product,
      quantite: item.quantity,
      prixUnitaire: item.product.price
    }))
  };
this.totalCommande = this.calculateTotal();
  this.http.post('http://localhost:8081/api/commandes/savecommande', commande, { responseType: 'text' }).subscribe({
    next: res => {
      this.popupVisible = true;
      this.commandeForm.reset({ livraison: 'domicile' });
      this.panierService.clearPanier();
      this.panierItems = [];
      
    },
    error: err => {
      alert('Erreur lors de la commande. Veuillez vérifier la console.');
      console.error(err);
    }
  });
}


  fermerPopup(): void {
    this.popupVisible = false;
    window.location.href = 'http://localhost:4200';
  }
}
