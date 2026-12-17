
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

  loadContacts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.userService.getContacts().subscribe({

      next: (data: Contact[]) => {

        console.log('CUSTOMER API RESPONSE:', data);

        this.contacts = [...(data || [])];

        this.loading = false;
        this.errorMessage = '';

        console.log('CUSTOMERS LOADED:', this.contacts.length);
        console.log('CUSTOMER DATA:', this.contacts);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error loading customers:', error);

        this.errorMessage = 'Unable to load customers.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  get filteredContacts(): Contact[] {
    return this.contacts.filter(contact => {

      const search = (this.searchText || '').toLowerCase().trim();

      const matchesSearch =
        !search ||
        (contact.customerName || '').toLowerCase().includes(search) ||
        (contact.email || '').toLowerCase().includes(search) ||
        (contact.phone || '').toLowerCase().includes(search);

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

  addContact(): void {
    this.isEditing = false;
    this.contactForm = { ...this.emptyContact };
    this.showForm = true;
  }

  editContact(contact: Contact): void {
    if (contact.source === 'REGISTERED') {
      return;
    }

    this.isEditing = true;
    this.contactForm = { ...contact };
    this.showForm = true;
  }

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

      error: (error) => {
        console.error('Error saving customer:', error);
        alert('Unable to save customer.');
      }
    });
  }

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

      error: (error) => {
        console.error('Error deleting customer:', error);
        alert('Unable to delete customer.');
      }
    });
  }

  cancelForm(): void {
    this.showForm = false;
  }
}
