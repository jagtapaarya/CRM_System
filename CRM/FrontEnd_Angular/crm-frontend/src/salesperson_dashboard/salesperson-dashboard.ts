
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { forkJoin, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

import { UserService } from '../app/service/user.service';

@Component({
  selector: 'app-salesperson-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './salesperson-dashboard.html',
  styleUrl: './salesperson-dashboard.css'
})
export class SalespersonDashboard implements OnInit {

  salespersonName =
    localStorage.getItem('userName') || 'Salesperson';

  salespersonId =
    Number(localStorage.getItem('userId'));

  loading = true;
  errorMessage = '';

  summary: any = {
    totalEnquiries: 0,
    newEnquiries: 0,
    inProgressEnquiries: 0,
    totalDeals: 0,
    openDeals: 0,
    wonDeals: 0,
    totalRevenue: 0
  };

  enquiries: any[] = [];
  deals: any[] = [];

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage =
        'Salesperson ID not found. Please log in again.';

      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    forkJoin({

      summary: this.userService
        .getSalespersonDashboard(this.salespersonId)
        .pipe(
          timeout(15000),
          catchError(error => {
            console.error('Summary API error:', error);
            return of(null);
          })
        ),

      enquiries: this.userService
        .getAssignedEnquiries(this.salespersonId)
        .pipe(
          timeout(15000),
          catchError(error => {
            console.error('Enquiries API error:', error);
            return of(null);
          })
        ),

      deals: this.userService
        .getAssignedDeals(this.salespersonId)
        .pipe(
          timeout(15000),
          catchError(error => {
            console.error('Deals API error:', error);
            return of(null);
          })
        )

    }).subscribe({

      next: (result) => {

        console.log('Dashboard result:', result);

        if (result.summary) {
          this.summary = {
            ...this.summary,
            ...(result.summary.summary ?? result.summary)
          };
        }

        this.enquiries = Array.isArray(result.enquiries)
          ? [...result.enquiries]
          : [];

        this.deals = Array.isArray(result.deals)
          ? [...result.deals]
          : [];

        console.log('Displayed enquiries:', this.enquiries);
        console.log('Displayed deals:', this.deals);

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Dashboard loading error:', error);

        this.errorMessage =
          'Unable to load dashboard data.';

        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  getStatusClass(status: string): string {
    return (status || 'NEW')
      .toLowerCase()
      .replace(/\s+/g, '-');
  }

  logout(): void {

    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');

    window.location.href = '/';
  }
}
