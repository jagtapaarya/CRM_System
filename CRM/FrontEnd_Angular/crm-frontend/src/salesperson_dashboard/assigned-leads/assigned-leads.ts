
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-sales-assigned-leads',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './assigned-leads.html',
  styleUrl: './assigned-leads.css'
})
export class AssignedLeads implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  enquiries: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadEnquiries();
  }

  loadEnquiries(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Salesperson ID not found. Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getAssignedEnquiries(this.salespersonId)
      .pipe(
        timeout(15000),
        catchError((error: any) => {
          console.error('Assigned enquiries API error:', error);
          this.errorMessage = 'Unable to load assigned enquiries. Please try again.';
          return of(null);
        })
      )
      .subscribe({
        next: (result: any) => {

          console.log('Assigned enquiries response:', result);

          if (Array.isArray(result)) {
            this.enquiries = result;
          } else {
            this.enquiries = [];

            if (result !== null) {
              this.errorMessage = 'Unexpected response received from the server.';
            }
          }

          console.log('Enquiries displayed:', this.enquiries);
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Loading error:', error);
          this.errorMessage = 'Unable to load assigned enquiries.';
          this.loading = false;
        }
      });
  }

  getStatusClass(status: string): string {
    return (status || 'NEW').toLowerCase().replace(/\s+/g, '-');
  }

  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');

    window.location.href = '/';
  }
}
