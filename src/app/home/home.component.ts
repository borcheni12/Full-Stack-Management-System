import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService, Product } from '../services/product.service';
import { VenteService } from '../services/vente.service';
import { PanierService } from '../services/panier.service';
import Swal from 'sweetalert2';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  cart: CartItem[] = [];
  username: string | null = null;
  isLoggedIn = false;
  showCart = false;
  showCheckoutModal = false;
  showSuccessPopup = false;

  constructor(
    private productService: ProductService,
    private venteService: VenteService,
    private router: Router,
    private panierService: PanierService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.cart = this.panierService.getPanier() || [];
    this.username = localStorage.getItem('username');
    this.isLoggedIn = !!this.username;
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe(data => this.products = data);
  }

  addToCart(product: Product): void {
    const item = this.cart.find(ci => ci.product.id === product.id);
    const requestedQuantity = item ? item.quantity + 1 : 1;

    this.productService.checkStock(product.id, requestedQuantity).subscribe(res => {
      if (!res.available) {
        Swal.fire({
          icon: 'warning',
          title: 'Stock insuffisant',
          text: res.message || 'La quantité maximale disponible est atteinte.',
          confirmButtonText: 'OK'
        });
        return;
      }

      if (item) {
        item.quantity++;
      } else {
        this.cart.push({ product, quantity: 1 });
      }

      product.quantity--; 
      this.panierService.updatePanier(this.cart);
    }, err => {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de vérifier le stock.',
        confirmButtonText: 'OK'
      });
    });
  }

  increaseQuantity(item: CartItem): void {
    const requestedQuantity = item.quantity + 1;

    this.productService.checkStock(item.product.id, requestedQuantity).subscribe(res => {
      if (!res.available) {
        alert(res.message || 'Stock insuffisant');
        return;
      }
      item.quantity++;
      item.product.quantity--;
      this.panierService.updatePanier(this.cart);
    }, err => {
      alert('Erreur lors de la vérification du stock');
    });
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      item.quantity--;
      item.product.quantity++;
    } else {
      this.removeFromCart(item.product.id);
      item.product.quantity++;
    }
    this.panierService.updatePanier(this.cart);
  }
onQuantityChange(item: any) {
  if (item.quantity < 0 || isNaN(item.quantity)) {
    item.quantity = 0;
  }
  this.productService.checkStock(item.product.id, item.quantity).subscribe({
    next: (res) => {
      if (!res.available) {
        Swal.fire({
          icon: 'warning',
          title: 'Stock insuffisant',
          text: res.message || 'La quantité maximale disponible est atteinte.',
          confirmButtonText: 'OK'
        });
        // رجع الكمية القديمة إذا ما فيه مخزون
        const panierItem = this.panierService.getPanier().find(ci => ci.product.id === item.product.id);
        if (panierItem) {
          item.quantity = panierItem.quantity;
        }
      } else {
        // إذا فيه مخزون، خزّن التغيير في البانير
        this.panierService.updatePanier(this.cart);
      }
    },
    error: () => {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de vérifier le stock.',
        confirmButtonText: 'OK'
      });
    }
  });

  
}
  removeFromCart(productId: number): void {
    const item = this.cart.find(ci => ci.product.id === productId);
    if (item) {
      item.product.quantity += item.quantity;
    }
    this.cart = this.cart.filter(ci => ci.product.id !== productId);
    this.panierService.updatePanier(this.cart);
  }

  getCartTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  }

  getCartItemCount(): number {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  toggleCart(): void {
    this.showCart = !this.showCart;
  }

  logout(): void {
    localStorage.clear();
    this.username = null;
    this.isLoggedIn = false;
    this.cart = [];
    this.showCart = false;
    this.showCheckoutModal = false;
  }

  checkout(): void {
    if (!this.isLoggedIn) {
      alert('Vous devez être connecté pour passer commande.');
      return;
    }
    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      alert('Utilisateur non trouvé.');
      return;
    }
    if (this.cart.length === 0) {
      alert('Votre panier est vide.');
      return;
    }
    this.showCheckoutModal = true;
  }

  confirmCheckout(): void {
    if (this.cart.length === 0) {
      alert('Votre panier est vide.');
      return;
    }
    const commandePayload = {
      adresse: '123 rue Exemple',
      telephone: '0123456789',
      ville: 'Paris',
      livraison: 'standard',
      paiement: 'carte',
      produits: this.cart.map(item => ({
        produitId: item.product.id,
        quantite: item.quantity,
        prixUnitaire: item.product.price,
        nom: item.product.name
      }))
    };
    this.venteService.passerCommande(commandePayload).subscribe({
      next: () => {
        this.cart = [];
        this.panierService.clearPanier();
        this.showCheckoutModal = false;
        this.loadProducts();
        Swal.fire('Succès', 'Commande passée avec succès !', 'success');
      },
      error: (err) => {
        console.error('Erreur lors de la commande', err);
        Swal.fire('Erreur', 'Erreur lors de la commande, veuillez réessayer.', 'error');
      }
    });
  }

  cancelCheckout(): void {
    this.showCheckoutModal = false;
  }

  isAdmin(): boolean {
    const role = localStorage.getItem('role');
    return role?.toUpperCase() === 'ADMIN';
  }

  openAdminPanel(): void {
    this.router.navigate(['/liste-produits']);
  }

  openAdminPanel2(): void {
    this.router.navigate(['/commandes']);
  }
}
