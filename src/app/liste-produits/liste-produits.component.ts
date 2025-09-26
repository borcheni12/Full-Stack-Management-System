import { Component } from '@angular/core';
import { Product, ProductService } from '../services/product.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-liste-produits',
  templateUrl: './liste-produits.component.html',
  styleUrls: ['./liste-produits.component.css']
})
export class ListeProduitsComponent {
  products: Product[] = [];
  searchTerm: string = '';

  showEditModal = false;
  selectedProduct: Product = { id: 0, name: '', description: '', price: 0, quantity: 0, image: '' };
  isEditMode = false;

 constructor(private productService: ProductService, private router: Router) {}


  ngOnInit(): void {
    this.loadProducts();
  }
navigate(path: string[]) {
  this.router.navigate(path);
}

  loadProducts(): void {
    this.productService.getProducts().subscribe(data => this.products = data);
  }

  deleteProduct(id: number | undefined): void {
    if (!id) return;
    if (confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
    }
  }

  editProduct(product: Product): void {
    this.isEditMode = true;
    this.selectedProduct = { ...product };
    this.showEditModal = true;
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedProduct = {
      id: 0,
      name: '',
      description: '',
      price: 0,
      quantity: 0,
      image: ''
    };
    this.showEditModal = true;
  }

  updateProduct(): void {
    if (this.selectedProduct.quantity < 0 ) {
      this.showPopup('La quantité ne peut pas être négatif.');
    
    return;
    }
    if (this.selectedProduct.price < 0 ) {
      this.showPopup('Le prix ne peut pas être négatif.');
    
    return;
    }
    if ((this.selectedProduct.price < 0) && (this.selectedProduct.quantity < 0)) {
      this.showPopup('La quantité et le prix ne peut pas être négatif.');
    
    return;
    }
    this.productService.updateProduct(this.selectedProduct).subscribe(() => {
      this.loadProducts();
      this.closeModal();
    });
  }

  addProduct(): void {
    if (this.selectedProduct.quantity < 0 ) {
      this.showPopup('La quantité ne peut pas être négatif.');
    
    return;
    }
    if (this.selectedProduct.price < 0 ) {
      this.showPopup('Le prix ne peut pas être négatif.');
    
    return;
    }
    if ((this.selectedProduct.price < 0) && (this.selectedProduct.quantity < 0)) {
      this.showPopup('La quantité et le prix ne peut pas être négatif.');
    
    return;
    }
    

    const newProduct = {
      name: this.selectedProduct.name,
      description: this.selectedProduct.description,
      price: this.selectedProduct.price,
      quantity: this.selectedProduct.quantity,
      image: this.selectedProduct.image
    };

    this.productService.addProduct(newProduct).subscribe(() => {
      this.loadProducts();
      this.closeModal();
    });
  }

  closeModal(): void {
    this.showEditModal = false;
  }

  filteredProducts(): Product[] {
    if (!this.searchTerm) {
      return this.products;
    }
    const lowerSearch = this.searchTerm.toLowerCase();
    return this.products.filter(p => p.name.toLowerCase().includes(lowerSearch));
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.selectedProduct.image = (reader.result as string).split(',')[1];
    };
    reader.readAsDataURL(file);
  }

  // ✅ هذه الدالة الآن في مكانها الصحيح
  showPopup(message: string): void {
    const popup = document.getElementById('popup');
    if (popup) {
      popup.textContent = message;
      popup.style.display = 'block';

      setTimeout(() => {
        popup.style.display = 'none';
      }, 3000);
    } else {
      console.error('Element with id "popup" not found.');
    }
  }
  
}

