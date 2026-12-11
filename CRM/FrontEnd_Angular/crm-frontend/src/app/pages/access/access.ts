
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-access',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './access.html',
  styleUrl: './access.css'
})
export class Access {

  role = '';
  isRegister = true;

  name = '';
  email = '';
  password = '';

  message = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {
    this.role = (
      this.route.snapshot.paramMap.get('role') || ''
    ).toUpperCase();

    this.isRegister =
      this.role === 'LEAD' || this.role === 'CUSTOMER';
  }

  // Customer Registration
  register() {
    this.message = '';
    this.error = '';

    this.userService.register({
      name: this.name,
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.message = response.message;
        this.isRegister = false;
        this.password = '';
      },
      error: (err) => {
        this.error = err.error?.message || 'Registration failed.';
      }
    });
  }

  // Lead Registration
  registerLead() {
    this.message = '';
    this.error = '';

    this.userService.registerLead({
      name: this.name,
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.message = 'Registration successful! Please login.';
        this.isRegister = false;
        this.password = '';
      },
      error: (err) => {
        this.error = err.error?.message || 'Lead registration failed.';
      }
    });
  }

  // User Login
  login() {
    this.message = '';
    this.error = '';

    this.userService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {

        if (response.role !== this.role) {
          this.error =
            'You are not authorized to log in with this role.';
          return;
        }

        this.message =
          'Login successful! Welcome ' + response.name;

        if (this.role === 'LEAD') {
          this.router.navigate(['/lead-enquiry']);
        }

      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed.';
      }
    });
  }
}
