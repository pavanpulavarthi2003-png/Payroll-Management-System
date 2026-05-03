import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss']  
})
export class SignupComponent {

  signupData = {
    name: '',
    email: '',
    password: ''
  };

  constructor(
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router
  ) { }

  register(): void {
    this.authService.signup(this.signupData).subscribe({
      next: (response) => {
        if (response.status === 200) {
          this.toastr.success('User successfully registered. Please login.');
          this.router.navigate(['/login']);
        }
      },
      error: (error) => {
        if (error.status === 400) {
          this.toastr.error('Email already exists');
        } else {
          this.toastr.error('Signup failed. Please try again.');
        }
      }
    });
  }
}
