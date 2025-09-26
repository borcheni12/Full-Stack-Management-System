import { Component } from '@angular/core';
import { UserService, User } from '../services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-connexion',
  templateUrl: './connexion.component.html',
  styleUrls: ['./connexion.component.css']
})
export class ConnexionComponent {
  credentials = {
    email: '',
    password: ''
  };

  loginFailed = false;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  onLogin(): void {
    this.userService.loginUser(this.credentials).subscribe({
      next: (user: User) => {
        console.log('User data:', user);

        localStorage.setItem('username', user.name);
        localStorage.setItem('userId', user.id.toString());

        if (user.role) {
          localStorage.setItem('role', user.role);
        } else {
          console.warn('Role is missing from user data.');
          localStorage.setItem('role', '');
        }

        this.router.navigate(['/']);
      },
      error: () => {
        this.loginFailed = true;
      }
    });
  }
}
