
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../app/service/user.service';
@Component({
  selector: 'app-salesperson-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './salesperson-dashboard.html',
  styleUrl: './salesperson-dashboard.css'
})
export class SalespersonDashboard implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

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

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Salesperson ID not found. Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getSalespersonDashboard(this.salespersonId)
      .subscribe({
        next: (data) => {
          this.summary = data;
        },
        error: () => {
          this.errorMessage = 'Unable to load dashboard summary.';
        }
      });

    this.userService.getAssignedEnquiries(this.salespersonId)
      .subscribe({
        next: (data) => {
          this.enquiries = data || [];
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Unable to load assigned enquiries.';
          this.loading = false;
        }
      });

    this.userService.getAssignedDeals(this.salespersonId)
      .subscribe({
        next: (data) => {
          this.deals = data || [];
        },
        error: () => {
          this.errorMessage = 'Unable to load deals.';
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
