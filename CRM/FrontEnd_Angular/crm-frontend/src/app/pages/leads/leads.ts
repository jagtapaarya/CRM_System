
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';

interface Lead {
  id: number;
  leadName: string;
  email: string;
  phone: string;
  company?: string;
  productServiceName?: string;
  requirementType?: string;
  requirements: string;
  quantity: number | null;
  estimatedBudget: number | null;
  expectedPurchaseDate: string;
  status: string;
  originType?: string;
  salespersonId?: number | null;
  salespersonName?: string | null;
  selectedSalespersonId?: number | null;
}

interface Salesperson {
  id: number;
  name: string;
  email: string;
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
  salespeople: Salesperson[] = [];

  loading = false;
  errorMessage = '';
  assignmentLoadingId: number | null = null;

  showForm = false;
  editingId: number | null = null;

  newLead: Lead = this.emptyLead();

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLeads();
    this.loadSalespeople();
  }

  private emptyLead(): Lead {
    return {
      id: 0,
      leadName: '',
      email: '',
      phone: '',
      company: '',
      productServiceName: '',
      requirementType: '',
      requirements: '',
      quantity: null,
      estimatedBudget: null,
      expectedPurchaseDate: '',
      status: 'NEW',
      originType: 'LEAD',
      salespersonId: null,
      salespersonName: null,
      selectedSalespersonId: null
    };
  }

  // Load all Lead and Customer enquiries
  loadLeads(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.userService.getAllEnquiries().subscribe({
      next: (data: Lead[]) => {

        this.leads = Array.isArray(data)
          ? data.map(lead => ({
              ...lead,
              originType: lead.originType || 'LEAD',
              salespersonId: lead.salespersonId ?? null,
              salespersonName: lead.salespersonName ?? null,
              selectedSalespersonId: lead.salespersonId ?? null
            }))
          : [];

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Loading enquiries error:', error);
        this.errorMessage =
          'Unable to load enquiries. Please check the backend.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Load available salespeople
  loadSalespeople(): void {
    this.userService.getSalespeople().subscribe({
      next: (data: Salesperson[]) => {
        this.salespeople = Array.isArray(data) ? data : [];
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Loading salespeople error:', error);
        this.salespeople = [];
        this.cdr.detectChanges();
      }
    });
  }

  // Add manual lead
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
        alert(
          isEditing
            ? 'Lead updated successfully!'
            : 'Lead added successfully!'
        );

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
    if (!confirm('Are you sure you want to delete this enquiry?')) {
      return;
    }

    this.userService.deleteLead(id).subscribe({
      next: () => {
        alert('Enquiry deleted successfully!');
        this.loadLeads();
      },

      error: (error: any) => {
        console.error('Delete enquiry error:', error);
        alert('Unable to delete enquiry. Please check the backend.');
      }
    });
  }

  // Assign salesperson
  assignSalesperson(lead: Lead): void {

    if (!lead.selectedSalespersonId) {
      alert('Please select a salesperson first.');
      return;
    }

    this.assignmentLoadingId = lead.id;

    this.userService.assignSalesperson(
      lead.id,
      lead.selectedSalespersonId
    ).subscribe({
      next: (response: any) => {

        lead.salespersonId = response.salespersonId;
        lead.salespersonName = response.salespersonName;
        lead.status = response.status;
        lead.selectedSalespersonId = response.salespersonId;

        alert('Salesperson assigned successfully!');

        this.assignmentLoadingId = null;
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Salesperson assignment error:', error);

        alert(
          error.error?.message ||
          'Unable to assign salesperson.'
        );

        this.assignmentLoadingId = null;
        this.cdr.detectChanges();
      }
    });
  }

  // Convert qualified Lead into Customer
  convertLead(lead: Lead): void {

    if (lead.originType === 'CUSTOMER') {
      alert('This enquiry already belongs to a customer.');
      return;
    }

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

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newLead = this.emptyLead();
  }
}
