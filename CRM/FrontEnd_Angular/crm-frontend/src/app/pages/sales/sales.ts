
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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
    this.loadSalespeople();
  }

  loadDeals(): void {
    this.loading = true;

    this.userService.getDeals().subscribe({
      next: (data) => {
        this.deals = data || [];
        console.log('Deals loaded:', this.deals);
        this.loading = false;
      },
      error: (error) => {
        console.error('Unable to load deals:', error);
        this.errorMessage = 'Unable to load deals.';
        this.loading = false;
      }
    });
  }

  loadSummary(): void {
    this.userService.getDealSummary().subscribe({
      next: (data) => {
        this.summary = data;
      },
      error: (error) => console.error(error)
    });
  }

  loadCustomers(): void {
    this.userService.getContacts().subscribe({
      next: (data) => {
        this.customers = data || [];
      },
      error: (error) => console.error(error)
    });
  }

  loadSalespeople(): void {
    this.userService.getSalespeople().subscribe({
      next: (data) => {
        this.salespeople = data || [];
        console.log('Salespeople loaded:', this.salespeople);
      },
      error: (error) => {
        console.error('Unable to load salespeople:', error);
        this.salespeople = [];
      }
    });
  }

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

  filterByStatus(status: string): void {
    this.selectedStatus = status;
  }

  addDeal(): void {
    this.isEditing = false;
    this.dealForm = { ...this.emptyDeal };
    this.showForm = true;
  }

  editDeal(deal: Deal): void {
    this.isEditing = true;
    this.dealForm = { ...deal };
    this.showForm = true;
  }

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
      salespersonId: this.dealForm.salespersonId
        ? Number(this.dealForm.salespersonId)
        : null
    };

    console.log('Selected salesperson ID:', this.dealForm.salespersonId);
    console.log('Deal data being sent:', data);

    if (this.isEditing) {
      this.userService.updateDeal(this.dealForm.id, data).subscribe({
        next: (response) => {
          console.log('UPDATE RESPONSE:', response);

          alert('Deal updated successfully.');
          this.closeForm();
          this.refreshData();
        },
        error: (error) => {
          console.error('UPDATE ERROR:', error);
          console.error('Backend message:', error.error);
          alert('Unable to update deal. Check console.');
        }
      });

    } else {
      this.userService.addDeal(data).subscribe({
        next: (response) => {
          console.log('ADD RESPONSE:', response);

          alert('Deal added successfully.');
          this.closeForm();
          this.refreshData();
        },
        error: (error) => {
          console.error('ADD ERROR:', error);
          console.error('Backend message:', error.error);
          alert('Unable to add deal.');
        }
      });
    }
  }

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

  refreshData(): void {
    this.loadDeals();
    this.loadSummary();
  }

  closeForm(): void {
    this.showForm = false;
    this.dealForm = { ...this.emptyDeal };
  }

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
