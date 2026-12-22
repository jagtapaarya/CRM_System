import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { of } from 'rxjs';
import { catchError, timeout, finalize } from 'rxjs/operators';

import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-salesperson-deals',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './deals.html',
  styleUrl: './deals.css'
})
export class SalespersonDeals implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  deals: any[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  showEditForm = false;
  selectedDealId: number | null = null;

  editDeal = {
    amount: 0,
    status: 'OPEN',
    closingDate: ''
  };

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDeals();
  }

  // LOAD DEALS
  loadDeals(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.getAssignedDeals(this.salespersonId)
      .pipe(
        timeout(15000),

        catchError((error: any) => {
          console.error('Deals API error:', error);
          this.errorMessage =
            error.error?.message ||
            'Unable to load your deals. Please try again.';

          return of([]);
        }),

        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((data: any) => {

        console.log('Deals API response:', data);

        this.deals = Array.isArray(data) ? data : [];

        if (!Array.isArray(data)) {
          this.errorMessage =
            'Unexpected response received from the server.';
        }

        console.log('Deals displayed:', this.deals);
      });
  }

  // OPEN EDIT FORM
  openEditForm(deal: any): void {

    this.selectedDealId = deal.id;

    this.editDeal = {
      amount: Number(deal.amount || 0),
      status: (deal.status || 'OPEN').toUpperCase(),
      closingDate: deal.closingDate || ''
    };

    this.errorMessage = '';
    this.successMessage = '';

    this.showEditForm = true;
  }

  // CLOSE EDIT FORM
  closeEditForm(): void {

    this.showEditForm = false;
    this.selectedDealId = null;

    this.editDeal = {
      amount: 0,
      status: 'OPEN',
      closingDate: ''
    };
  }

  // SAVE UPDATED DEAL
  saveDeal(): void {

    if (this.selectedDealId === null) {
      return;
    }

    if (
      this.editDeal.amount === null ||
      this.editDeal.amount < 0 ||
      !this.editDeal.status
    ) {
      this.errorMessage = 'Please enter valid deal details.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const updatedData = {
      amount: this.editDeal.amount,
      status: this.editDeal.status,
      closingDate: this.editDeal.closingDate || null
    };

    this.userService.updateSalespersonDeal(
      this.salespersonId,
      this.selectedDealId,
      updatedData
    )
    .pipe(
      finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({

      next: () => {

        this.closeEditForm();

        this.successMessage = 'Deal updated successfully!';

        this.loadDeals();

      },

      error: (error: any) => {

        console.error('Deal update error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to update deal. Please try again.';
      }

    });
  }

  // STATISTICS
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
      .reduce(
        (total, deal) => total + Number(deal.amount || 0),
        0
      );
  }

  // STATUS CLASS
  getStatusClass(status: string): string {
    return (status || 'OPEN')
      .toLowerCase()
      .replace(/\s+/g, '-');
  }

  // LOGOUT
  logout(): void {

    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');

    window.location.href = '/';
  }
}