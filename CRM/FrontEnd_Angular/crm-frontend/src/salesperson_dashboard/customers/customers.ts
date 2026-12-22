
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { of } from 'rxjs';
import { catchError, timeout, finalize } from 'rxjs/operators';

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
  loading = false;
  errorMessage = '';

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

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
      .pipe(
        timeout(15000),

        catchError((error: any) => {
          console.error('Customers API error:', error);
          this.errorMessage = 'Unable to load your customers. Please try again.';
          return of([]);
        }),

        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (deals: any) => {

          console.log('Customer deals response:', deals);

          const uniqueCustomers = new Map<string, any>();

          const dealList = Array.isArray(deals) ? deals : [];

          dealList.forEach((deal: any) => {

            if (!deal.customerName && !deal.email) {
              return;
            }

            const customerKey = deal.contactId
              ? String(deal.contactId)
              : String(deal.email || deal.customerName).toLowerCase();

            if (!uniqueCustomers.has(customerKey)) {
              uniqueCustomers.set(customerKey, {
                contactId: deal.contactId,
                customerName: deal.customerName || 'N/A',
                email: deal.email || 'N/A',
                totalDeals: 0,
                totalValue: 0,
                wonDeals: 0,
                latestClosingDate: deal.closingDate || 'N/A'
              });
            }

            const customer = uniqueCustomers.get(customerKey);

            customer.totalDeals++;
            customer.totalValue += Number(deal.amount || 0);

            if ((deal.status || '').toUpperCase() === 'WON') {
              customer.wonDeals++;
            }

            if (
              deal.closingDate &&
              (
                customer.latestClosingDate === 'N/A' ||
                deal.closingDate > customer.latestClosingDate
              )
            ) {
              customer.latestClosingDate = deal.closingDate;
            }

          });

          this.customers = Array.from(uniqueCustomers.values());

          console.log('Customers displayed:', this.customers);
        }
      });
  }

  get customersWithWonDeals(): number {
    return this.customers.filter(
      customer => customer.wonDeals > 0
    ).length;
  }

  getTotalDeals(): number {
    return this.customers.reduce(
      (total, customer) => total + customer.totalDeals,
      0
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
