
import { Component, OnInit } from '@angular/core';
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

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadTickets();
    this.loadSummary();
  }

  loadTickets(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getSupportTickets().subscribe({
      next: (data) => {
        this.tickets = data || [];
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Unable to load support tickets.';
        console.error(error);
      }
    });
  }

  loadSummary(): void {
    this.userService.getSupportSummary().subscribe({
      next: (data) => {
        this.summary = data || this.summary;
      },
      error: (error) => {
        console.error('Unable to load support summary:', error);
      }
    });
  }

  get filteredTickets(): any[] {
    return this.tickets.filter(ticket => {

      const search = this.searchText.toLowerCase();

      const matchesSearch =
        (ticket.customerName || '').toLowerCase().includes(search) ||
        (ticket.subject || '').toLowerCase().includes(search) ||
        (ticket.email || '').toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        ticket.status === this.selectedStatus;

      const matchesPriority =
        this.selectedPriority === 'ALL' ||
        ticket.priority === this.selectedPriority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
  }

  editTicket(ticket: any): void {
    this.editingId = ticket.id;

    this.ticketForm = {
      subject: ticket.subject || '',
      description: ticket.description || '',
      priority: ticket.priority || 'MEDIUM',
      status: ticket.status || 'OPEN'
    };

    this.showForm = true;
  }

  saveTicket(): void {

    if (this.editingId === null) {
      return;
    }

    if (!this.ticketForm.priority || !this.ticketForm.status) {
      alert('Please select priority and status.');
      return;
    }

    const updateData = {
      priority: this.ticketForm.priority,
      status: this.ticketForm.status
    };

    this.userService.updateSupportTicket(
      this.editingId,
      updateData
    ).subscribe({
      next: () => {
        alert('Support ticket updated successfully.');
        this.closeForm();
        this.refreshData();
      },
      error: (error) => {
        console.error('Ticket update error:', error);
        alert('Unable to update support ticket. Please try again.');
      }
    });
  }

  deleteTicket(id: number): void {

    if (!confirm('Are you sure you want to delete this ticket?')) {
      return;
    }

    this.userService.deleteSupportTicket(id).subscribe({
      next: () => {
        this.refreshData();
      },
      error: (error) => {
        console.error(error);
        alert('Unable to delete support ticket.');
      }
    });
  }

  refreshData(): void {
    this.loadTickets();
    this.loadSummary();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

}
