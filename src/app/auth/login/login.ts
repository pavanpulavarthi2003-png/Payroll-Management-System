import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']   // ✅ THIS IS MANDATORY
})

export class LoginComponent {

  loginData = {
    email: '',
    password: ''
  };

  constructor(
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router
  ) { }


  login(): void {
    console.log('Login button clicked', this.loginData);

    this.authService.login(this.loginData).subscribe({
      next: (res: any) => {
        console.log('Login success', res);
        this.authService.storeToken(res.token);
        this.toastr.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Login error', error);
        this.toastr.error('Invalid email or password');
      }
    });
  }


  goToSignup(): void {
    this.router.navigate(['/signup']);
  }
}