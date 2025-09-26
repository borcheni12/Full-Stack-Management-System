// src/app/inscription/inscription.component.ts
import { Component } from '@angular/core';
import { UserService, User } from '../services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inscription',
  templateUrl: './inscription.component.html',
  styleUrls: ['./inscription.component.css']
})
export class InscriptionComponent {
  user: Partial<User> = {
    name: '',
    email: '',
    password: ''
  };

  showSuccess: boolean = false;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.userService.registerUser(this.user as User).subscribe({
      next: (response) => {
        // تخزين اسم المستخدم في localStorage
        localStorage.setItem('username', response.name);

        this.showSuccess = true;

        // بعد 3 ثواني، إخفاء الرسالة والانتقال للصفحة الرئيسية
        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/']);
        }, 3000);
      },
      error: (error) => {
        console.error('Erreur lors de l\'inscription', error);
      }
    });
  }
}
