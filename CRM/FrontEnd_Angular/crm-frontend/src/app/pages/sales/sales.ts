
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';

interface Deal {
  id: number;
  contactId: number;
  customerName: string;
  email: string;
  salespersonId: number | null;
  salespersonName: string;
  amount: number;
  closingDate: string;
  status: string;
  description?: string;
}

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales.html',
  styleUrl: './sales.css'
})
export class Sales implements OnInit {

  deals: Deal[] = [];
  customers: any[] = [];
  salespeople: any[] = [];

  loading = false;
  errorMessage = '';

  searchText = '';
  selectedStatus = 'ALL';

  showForm = false;
  isEditing = false;

  selectedFilter = 'ALL';

  summary: any = {
    totalRevenue: 0,
    totalDeals: 0,
    wonDeals: 0,
    openDeals: 0,
    lostDeals: 0,
    monthlyRevenue: []
  };

  emptyDeal: Deal = {
    id: 0,
    contactId: 0,
    customerName: '',
    email: '',
    salespersonId: null,
    salespersonName: '',
    amount: 0,
    closingDate: '',
    status: 'OPEN',
    description: ''
  };

  dealForm: Deal = { ...this.emptyDeal };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadDeals();
    this.loadSummary();
    this.loadCustomers();
  }

  // LOAD DEALS
  loadDeals(): void {
    this.loading = true;

    this.userService.getDeals().subscribe({
      next: (data) => {
        this.deals = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to load deals.';
        this.loading = false;
      }
    });
  }

  // LOAD SUMMARY
  loadSummary(): void {
    this.userService.getDealSummary().subscribe({
      next: (data) => {
        this.summary = data;
      },
      error: (error) => {
        console.error(error);
      }
    });
  }

  // LOAD CUSTOMERS
  loadCustomers(): void {
    this.userService.getContacts().subscribe({
      next: (data) => {
        this.customers = data;
      },
      error: (error) => console.error(error)
    });
  }

  // FILTERED DEALS
  get filteredDeals(): Deal[] {
    return this.deals.filter(deal => {

      const matchesSearch =
        deal.customerName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        deal.email?.toLowerCase().includes(this.searchText.toLowerCase());

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        deal.status === this.selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }

  // STATUS FILTER
  filterByStatus(status: string): void {
    this.selectedStatus = status;
  }

  // OPEN ADD FORM
  addDeal(): void {
    this.isEditing = false;
    this.dealForm = { ...this.emptyDeal };
    this.showForm = true;
  }

  // OPEN EDIT FORM
  editDeal(deal: Deal): void {
    this.isEditing = true;
    this.dealForm = { ...deal };
    this.showForm = true;
  }

  // SAVE DEAL
  saveDeal(): void {

    if (!this.dealForm.contactId || this.dealForm.amount <= 0) {
      alert('Please select a customer and enter a valid amount.');
      return;
    }

    const data = {
      contactId: this.dealForm.contactId,
      amount: this.dealForm.amount,
      status: this.dealForm.status,
      closingDate: this.dealForm.closingDate || null,
      salespersonId: this.dealForm.salespersonId || null
    };

    if (this.isEditing) {

      this.userService.updateDeal(this.dealForm.id, data).subscribe({
        next: () => {
          alert('Deal updated successfully.');
          this.closeForm();
          this.refreshData();
        },
        error: (error) => {
          console.error(error);
          alert('Unable to update deal.');
        }
      });

    } else {

      this.userService.addDeal(data).subscribe({
        next: () => {
          alert('Deal added successfully.');
          this.closeForm();
          this.refreshData();
        },
        error: (error) => {
          console.error(error);
          alert('Unable to add deal.');
        }
      });
    }
  }

  // DELETE DEAL
  deleteDeal(id: number): void {

    if (!confirm('Are you sure you want to delete this deal?')) {
      return;
    }

    this.userService.deleteDeal(id).subscribe({
      next: () => {
        alert('Deal deleted successfully.');
        this.refreshData();
      },
      error: (error) => {
        console.error(error);
        alert('Unable to delete deal.');
      }
    });
  }

  // REFRESH DATA
  refreshData(): void {
    this.loadDeals();
    this.loadSummary();
  }

  // CLOSE FORM
  closeForm(): void {
    this.showForm = false;
    this.dealForm = { ...this.emptyDeal };
  }

  // PIPELINE COUNTS
  get wonCount(): number {
    return this.deals.filter(d => d.status === 'WON').length;
  }

  get openCount(): number {
    return this.deals.filter(d => d.status === 'OPEN').length;
  }

  get lostCount(): number {
    return this.deals.filter(d => d.status === 'LOST').length;
  }

}
