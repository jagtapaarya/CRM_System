
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-salesperson-deals',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './deals.html',
  styleUrl: './deals.css'
})
export class SalespersonDeals implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  deals: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadDeals();
  }

  loadDeals(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getAssignedDeals(this.salespersonId)
      .subscribe({
        next: (data) => {
          this.deals = data || [];
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Unable to load your deals.';
          this.loading = false;
        }
      });
  }

  get wonDeals(): number {
    return this.deals.filter(
      deal => (deal.status || '').toUpperCase() === 'WON'
    ).length;
  }

  get openDeals(): number {
    return this.deals.filter(
      deal => (deal.status || '').toUpperCase() === 'OPEN'
    ).length;
  }

  get totalRevenue(): number {
    return this.deals
      .filter(deal => (deal.status || '').toUpperCase() === 'WON')
      .reduce((total, deal) => total + Number(deal.amount || 0), 0);
  }

  getStatusClass(status: string): string {
    return (status || 'OPEN').toLowerCase().replace(/\s+/g, '-');
  }

  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  }
}
