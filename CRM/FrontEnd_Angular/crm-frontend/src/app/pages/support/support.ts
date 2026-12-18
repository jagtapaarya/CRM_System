
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './support.html',
  styleUrl: './support.css'
})
export class Support implements OnInit {

  tickets: any[] = [];

  loading = false;
  errorMessage = '';

  searchText = '';
  selectedStatus = 'ALL';
  selectedPriority = 'ALL';

  showForm = false;
  editingId: number | null = null;

  summary: any = {
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0
  };

  ticketForm: any = {
    subject: '',
    description: '',
    priority: 'MEDIUM',
    status: 'OPEN'
  };

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  // LOAD ALL SUPPORT TICKETS
  loadTickets(): void {

    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.userService.getSupportTickets().subscribe({

      next: (data: any[]) => {

        console.log('ADMIN SUPPORT API RESPONSE:', data);

        this.tickets = Array.isArray(data) ? data : [];

        this.calculateSummary();

        this.loading = false;

        console.log('ADMIN TICKETS LOADED:', this.tickets.length);
        console.log('ADMIN SUMMARY:', this.summary);

        this.cdr.detectChanges();

      },

      error: (error: any) => {

        console.error('ADMIN SUPPORT ERROR:', error);

        this.tickets = [];
        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to load support tickets.';

        this.calculateSummary();
        this.cdr.detectChanges();

      }

    });
  }

  // CALCULATE SUMMARY
  calculateSummary(): void {

    this.summary = {
      totalTickets: this.tickets.length,

      openTickets: this.tickets.filter(
        ticket => this.normalize(ticket.status) === 'OPEN'
      ).length,

      inProgressTickets: this.tickets.filter(
        ticket => this.normalize(ticket.status) === 'IN_PROGRESS'
      ).length,

      resolvedTickets: this.tickets.filter(
        ticket => this.normalize(ticket.status) === 'RESOLVED'
      ).length
    };

  }

  normalize(value: any): string {
    return String(value || '').trim().toUpperCase();
  }

  // SEARCH AND FILTER
  get filteredTickets(): any[] {

    return this.tickets.filter(ticket => {

      const search = this.searchText.trim().toLowerCase();

      const matchesSearch =
        String(ticket.customerName || '').toLowerCase().includes(search) ||
        String(ticket.subject || '').toLowerCase().includes(search) ||
        String(ticket.email || '').toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        this.normalize(ticket.status) === this.selectedStatus;

      const matchesPriority =
        this.selectedPriority === 'ALL' ||
        this.normalize(ticket.priority) === this.selectedPriority;

      return matchesSearch && matchesStatus && matchesPriority;

    });

  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
  }

  // EDIT TICKET
  editTicket(ticket: any): void {

    this.editingId = ticket.id;

    this.ticketForm = {
      subject: ticket.subject || '',
      description: ticket.description || '',
      priority: this.normalize(ticket.priority) || 'MEDIUM',
      status: this.normalize(ticket.status) || 'OPEN'
    };

    this.showForm = true;
  }

  // SAVE UPDATED TICKET
  saveTicket(): void {

    if (this.editingId === null) {
      return;
    }

    const updateData = {
      priority: this.normalize(this.ticketForm.priority),
      status: this.normalize(this.ticketForm.status)
    };

    this.userService.updateSupportTicket(
      this.editingId,
      updateData
    ).subscribe({

      next: () => {

        alert('Support ticket updated successfully.');

        this.closeForm();
        this.loadTickets();

      },

      error: (error: any) => {

        console.error('Ticket update error:', error);

        alert('Unable to update support ticket.');

      }

    });

  }

  // DELETE TICKET
  deleteTicket(id: number): void {

    if (!confirm('Are you sure you want to delete this ticket?')) {
      return;
    }

    this.userService.deleteSupportTicket(id).subscribe({

      next: () => {

        alert('Support ticket deleted successfully.');
        this.loadTickets();

      },

      error: (error: any) => {

        console.error('Ticket deletion error:', error);

        alert('Unable to delete support ticket.');

      }

    });

  }

  closeForm(): void {

    this.showForm = false;
    this.editingId = null;

    this.ticketForm = {
      subject: '',
      description: '',
      priority: 'MEDIUM',
      status: 'OPEN'
    };

  }

}
