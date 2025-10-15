import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AngularFireAuth } from '@angular/fire/compat/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  email: string = '';
  password: string = '';

  constructor(private router: Router, private afAuth: AngularFireAuth) {
    console.log('LoginPage constructor - router:', !!router);
  }

  async login() {
    console.log('login() invoked', { email: this.email });
    if (!this.email || !this.password) {
      alert('Por favor completa todos los campos.');
      return;
    }

    try {
      await this.afAuth.signInWithEmailAndPassword(this.email, this.password);
      console.log('Login OK - navegando a /map');
      this.router.navigateByUrl('/map').catch(err => {
        console.error('navigateByUrl /map error', err);
        window.location.href = '/map';
      });
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      alert('Correo o contraseña incorrectos');
    }
  }

  goToRegister() {
    console.log('goToRegister() invoked');
    // Intento normal
    this.router.navigateByUrl('/register').then(ok => {
      console.log('router.navigateByUrl returned', ok);
    }).catch(err => {
      console.error('router.navigateByUrl error:', err);
      // Intento alternativo
      try {
        this.router.navigate(['/register']);
      } catch (e) {
        console.error('router.navigate fallback error', e);
        // Último recurso: forzar navegación por URL
        window.location.href = '/register';
      }
    });
  }
}
