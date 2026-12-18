
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-salesperson-customers',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './customers.html',
  styleUrl: './customers.css'
})
export class SalespersonCustomers implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  customers: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getAssignedDeals(this.salespersonId)
      .subscribe({
        next: (deals) => {

          const uniqueCustomers = new Map<string, any>();

          (deals || []).forEach(deal => {

            if (!deal.customerName && !deal.email) {
              return;
            }

            const key = deal.contactId
              ? String(deal.contactId)
              : (deal.email || deal.customerName).toLowerCase();

            if (!uniqueCustomers.has(key)) {
              uniqueCustomers.set(key, {
                contactId: deal.contactId,
                customerName: deal.customerName || 'N/A',
                email: deal.email || 'N/A',
                totalDeals: 0,
                totalValue: 0,
                wonDeals: 0,
                latestClosingDate: deal.closingDate || 'N/A'
              });
            }

            const customer = uniqueCustomers.get(key);

            customer.totalDeals++;
            customer.totalValue += Number(deal.amount || 0);

            if ((deal.status || '').toUpperCase() === 'WON') {
              customer.wonDeals++;
            }

            if (
              deal.closingDate &&
              (customer.latestClosingDate === 'N/A' ||
               deal.closingDate > customer.latestClosingDate)
            ) {
              customer.latestClosingDate = deal.closingDate;
            }
          });

          this.customers = Array.from(uniqueCustomers.values());
          this.loading = false;
        },

        error: (err) => {
          console.error(err);
          this.errorMessage = 'Unable to load your customers.';
          this.loading = false;
        }
      });
  }
  getTotalDeals(): number {
  return this.customers.reduce(
    (total, customer) => total + customer.totalDeals, 0
  );
}
  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  }
}
