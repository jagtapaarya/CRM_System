
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';

interface Lead {
  id: number;
  leadName: string;
  email: string;
  phone: string;
  requirements: string;
  quantity: number | null;
  estimatedBudget: number | null;
  expectedPurchaseDate: string;
  status: string;
}

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './leads.html',
  styleUrl: './leads.css',
})
export class Leads implements OnInit {

  leads: Lead[] = [];
  loading = false;
  errorMessage = '';

  showForm = false;
  editingId: number | null = null;

  newLead: Lead = this.emptyLead();

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLeads();
  }

  private emptyLead(): Lead {
    return {
      id: 0,
      leadName: '',
      email: '',
      phone: '',
      requirements: '',
      quantity: null,
      estimatedBudget: null,
      expectedPurchaseDate: '',
      status: 'NEW'
    };
  }

  // Load leads and hide converted leads
  loadLeads(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.userService.getAdminLeads().subscribe({
      next: (data: Lead[]) => {

        this.leads = Array.isArray(data)
          ? data.filter(lead => lead.status !== 'CONVERTED')
          : [];

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Loading leads error:', error);
        this.errorMessage = 'Unable to load leads. Please check the backend.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Add new lead
  addLead(): void {
    this.editingId = null;
    this.newLead = this.emptyLead();
    this.showForm = true;
  }

  // Edit lead
  editLead(lead: Lead): void {
    this.editingId = lead.id;
    this.newLead = { ...lead };
    this.showForm = true;
  }

  // Save lead
  saveLead(): void {
    if (
      !this.newLead.leadName.trim() ||
      !this.newLead.email.trim() ||
      !this.newLead.phone.trim()
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    const isEditing = this.editingId !== null;

    const request = isEditing
      ? this.userService.updateLead(this.editingId!, this.newLead)
      : this.userService.addLead(this.newLead);

    request.subscribe({
      next: () => {
        alert(isEditing
          ? 'Lead updated successfully!'
          : 'Lead added successfully!');

        this.cancelForm();
        this.loadLeads();
      },

      error: (error: any) => {
        console.error('Save lead error:', error);
        alert('Unable to save lead. Please check the backend.');
      }
    });
  }

  // Delete lead
  deleteLead(id: number): void {
    if (!confirm('Are you sure you want to delete this lead?')) {
      return;
    }

    this.userService.deleteLead(id).subscribe({
      next: () => {
        alert('Lead deleted successfully!');
        this.loadLeads();
      },

      error: (error: any) => {
        console.error('Delete lead error:', error);
        alert('Unable to delete lead. Please check the backend.');
      }
    });
  }

  // Convert qualified lead into customer
  convertLead(lead: Lead): void {
    if (lead.status !== 'QUALIFIED') {
      alert('Only qualified leads can be converted.');
      return;
    }

    if (!confirm(`Convert ${lead.leadName} into a customer?`)) {
      return;
    }

    this.userService.convertLeadToCustomer(lead.id).subscribe({
      next: (response: any) => {
        alert(response.message || 'Lead converted successfully!');
        this.loadLeads();
      },

      error: (error: any) => {
        console.error('Lead conversion error:', error);
        alert(
          error.error?.message ||
          'Unable to convert lead. Please check the backend.'
        );
      }
    });
  }

  // Cancel form
  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newLead = this.emptyLead();
  }
}
