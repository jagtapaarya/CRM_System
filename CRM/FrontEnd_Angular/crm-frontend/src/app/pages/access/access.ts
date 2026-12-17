
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';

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
  ownerCode = '';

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
      this.role === 'LEAD' ||
      this.role === 'CUSTOMER' ||
      this.role === 'ADMIN';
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
      next: (response: any) => {
        this.message = response.message;
        this.isRegister = false;
        this.password = '';
      },
      error: (err: any) => {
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
     next: (response: any) => {
        this.message = response.message;
        this.isRegister = false;
        this.password = '';
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Lead registration failed.';
      }
    });
  }

  // Admin Registration
  registerAdmin() {
    this.message = '';
    this.error = '';

    this.userService.registerAdmin({
      name: this.name,
      email: this.email,
      password: this.password,
      ownerCode: this.ownerCode
    })
    .subscribe({
      next: (response: any) => {
        this.message = response.message;
        this.isRegister = false;
        this.password = '';
        this.ownerCode = '';
      },
      error: (err: any) => {
        this.error =
          err.error?.message || 'Admin registration failed.';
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
      next: (response: any) => {

        const userRole = (response.role || '').toUpperCase();

        if (userRole !== this.role) {
          this.error =
            'You are not authorized to log in with this role.';
          return;
        }

        this.message =
          'Login successful! Welcome ' + response.name;

        switch (userRole) {
          case 'ADMIN':
            this.router.navigate(['/admin/dashboard']);
            break;

          case 'CUSTOMER':
            this.router.navigate(['/customer-dashboard']);
            break;

          case 'LEAD':
            this.router.navigate(['/lead-enquiry']);
            break;

          case 'SALES':
            this.router.navigate(['/sales-dashboard']);
            break;

          case 'SUPPORT':
            this.router.navigate(['/support-dashboard']);
            break;

          default:
            this.error = 'Invalid user role.';
        }
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Login failed.';
      }
    });
  }
}
