import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AngularFireAuth } from '@angular/fire/compat/auth';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone:false
})
export class RegisterPage {
  email: string = '';
  password: string = '';

  constructor(private afAuth: AngularFireAuth, private router: Router) {}

  async register() {
    if (!this.email || !this.password) {
      alert('Por favor completa todos los campos.');
      return;
    }

    try {
      await this.afAuth.createUserWithEmailAndPassword(this.email, this.password);
      alert('Usuario registrado con éxito');
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error al registrar:', error);
      alert('Error al registrar el usuario.');
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
