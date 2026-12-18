
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-customer-support',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './support.html',
  styleUrl: './support.css'
})
export class CustomerSupport implements OnInit {

  subject = '';
  description = '';
  priority = 'MEDIUM';

  message = '';
  error = '';

  loadingTickets = false;
  submittingTicket = false;

  tickets: any[] = [];

  customerName = '';
  customerEmail = '';
  customerInitials = '';

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.customerName = localStorage.getItem('userName') || 'Customer';
    this.customerEmail = localStorage.getItem('userEmail') || '';
    this.customerInitials = this.getInitials(this.customerName);

    this.loadTickets();
  }

  getInitials(name: string): string {
    if (!name || name === 'Customer') {
      return 'C';
    }

    return name.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  loadTickets(): void {

    if (!this.customerEmail) {
      this.error = 'Please login again to view your support tickets.';
      return;
    }

    this.loadingTickets = true;
    this.cdr.detectChanges();

    this.userService.getCustomerSupportTickets(this.customerEmail)
      .subscribe({

        next: (response: any[]) => {

          console.log('CUSTOMER SUPPORT RESPONSE:', response);

          this.tickets = Array.isArray(response) ? [...response] : [];

          this.loadingTickets = false;
          this.cdr.detectChanges();

        },

        error: (err: any) => {

          console.error('Loading tickets failed:', err);

          this.error = 'Unable to load support tickets.';
          this.loadingTickets = false;

          this.cdr.detectChanges();

        }

      });
  }

  submitTicket(): void {

    this.message = '';
    this.error = '';

    if (!this.subject.trim() || !this.description.trim()) {
      this.error = 'Please enter both subject and description.';
      return;
    }

    if (!this.customerEmail) {
      this.error = 'Please login again before submitting a ticket.';
      return;
    }

    if (this.submittingTicket) {
      return;
    }

    const ticketData = {
      email: this.customerEmail,
      subject: this.subject.trim(),
      description: this.description.trim(),
      priority: this.priority
    };

    this.submittingTicket = true;

    this.userService.addCustomerSupportTicket(ticketData)
      .subscribe({

        next: () => {

          this.subject = '';
          this.description = '';
          this.priority = 'MEDIUM';

          this.message = 'Support ticket submitted successfully!';

          this.submittingTicket = false;

          this.loadTickets();
          this.cdr.detectChanges();

        },

        error: (err: any) => {

          console.error('Ticket submission failed:', err);

          this.error =
            err.error?.message || 'Ticket submission failed.';

          this.submittingTicket = false;
          this.cdr.detectChanges();

        }

      });
  }
}
