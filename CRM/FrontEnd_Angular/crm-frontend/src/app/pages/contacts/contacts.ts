
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { UserService } from '../../service/user.service';

interface Contact {
  id: number;
  customerName: string;
  email: string;
  phone: string;
  company: string;

  // Converted lead enquiry details
  requirementType?: string;
  productServiceName?: string;
  requirements?: string;
  quantity?: number | null;
  estimatedBudget?: number | null;
  expectedPurchaseDate?: string;

  category: string;
  activityStatus: string;
  activityStatusManuallySet: boolean;
  lastActivityAt: string;
  source?: string;
}

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css'
})
export class Contacts implements OnInit {

  contacts: Contact[] = [];

  showForm = false;
  isEditing = false;
  loading = false;
  errorMessage = '';

  selectedCategory = 'ALL';
  selectedActivity = 'ALL';
  searchText = '';

  emptyContact: Contact = {
    id: 0,
    customerName: '',
    email: '',
    phone: '',
    company: '',
    requirementType: '',
    productServiceName: '',
    requirements: '',
    quantity: null,
    estimatedBudget: null,
    expectedPurchaseDate: '',
    category: 'NEW',
    activityStatus: 'ACTIVE',
    activityStatusManuallySet: false,
    lastActivityAt: '',
    source: 'CONTACT'
  };

  contactForm: Contact = { ...this.emptyContact };

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadContacts();
  }

  // Load all customers including converted leads
  loadContacts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.userService.getContacts().subscribe({

      next: (data: Contact[]) => {

        console.log('CUSTOMER API RESPONSE:', data);

        this.contacts = Array.isArray(data) ? [...data] : [];

        this.loading = false;
        this.errorMessage = '';

        console.log('CUSTOMERS LOADED:', this.contacts.length);
        console.log('CUSTOMER DATA:', this.contacts);

        this.cdr.detectChanges();
      },

      error: (error: any) => {

        console.error('Error loading customers:', error);

        this.errorMessage = 'Unable to load customers.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // Search and filters
  get filteredContacts(): Contact[] {
    return this.contacts.filter(contact => {

      const search = (this.searchText || '').toLowerCase().trim();

      const matchesSearch =
        !search ||
        (contact.customerName || '').toLowerCase().includes(search) ||
        (contact.email || '').toLowerCase().includes(search) ||
        (contact.phone || '').toLowerCase().includes(search) ||
        (contact.productServiceName || '').toLowerCase().includes(search) ||
        (contact.requirements || '').toLowerCase().includes(search);

      const matchesCategory =
        this.selectedCategory === 'ALL' ||
        (contact.category || '').toUpperCase() ===
        this.selectedCategory.toUpperCase();

      const matchesActivity =
        this.selectedActivity === 'ALL' ||
        (contact.activityStatus || '').toUpperCase() ===
        this.selectedActivity.toUpperCase();

      return matchesSearch && matchesCategory && matchesActivity;
    });
  }

  // Dashboard statistics
  get totalCustomers(): number {
    return this.contacts.length;
  }

  get activeCustomers(): number {
    return this.contacts.filter(
      c => c.activityStatus === 'ACTIVE'
    ).length;
  }

  get premiumCustomers(): number {
    return this.contacts.filter(
      c => c.category === 'PREMIUM'
    ).length;
  }

  get needsAttention(): number {
    return this.contacts.filter(
      c => c.activityStatus === 'NEEDS_ATTENTION'
    ).length;
  }

  // Add customer
  addContact(): void {
    this.isEditing = false;
    this.contactForm = { ...this.emptyContact };
    this.showForm = true;
  }

  // Edit customer
  editContact(contact: Contact): void {
    if (contact.source === 'REGISTERED') {
      return;
    }

    this.isEditing = true;
    this.contactForm = { ...contact };
    this.showForm = true;
  }

  // Save customer
  saveContact(): void {

    const request = this.isEditing
      ? this.userService.updateContact(
          this.contactForm.id,
          this.contactForm
        )
      : this.userService.addContact(this.contactForm);

    request.subscribe({

      next: () => {
        this.showForm = false;
        this.loadContacts();
      },

      error: (error: any) => {
        console.error('Error saving customer:', error);
        alert('Unable to save customer.');
      }
    });
  }

  // Delete customer
  deleteContact(id: number): void {

    const contact = this.contacts.find(c => c.id === id);

    if (contact?.source === 'REGISTERED') {
      return;
    }

    if (!confirm('Are you sure you want to delete this customer?')) {
      return;
    }

    this.userService.deleteContact(id).subscribe({

      next: () => this.loadContacts(),

      error: (error: any) => {
        console.error('Error deleting customer:', error);
        alert('Unable to delete customer.');
      }
    });
  }

  // Cancel form
  cancelForm(): void {
    this.showForm = false;
  }
}
