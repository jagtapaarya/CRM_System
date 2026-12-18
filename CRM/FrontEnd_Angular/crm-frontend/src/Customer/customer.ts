
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../app/service/user.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './customer.html',
  styleUrl: './customer.css'
})
export class Customer implements OnInit {

  customerName = '';
  customerEmail = '';
  customerInitials = '';

  totalPurchases = 0;
  activePurchases = 0;
  openSupportTickets = 0;

  loadingActivity = true;
  recentActivities: any[] = [];

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.customerName = localStorage.getItem('userName') || 'Customer';
    this.customerEmail = localStorage.getItem('userEmail') || '';

    this.customerInitials = this.getInitials(this.customerName);

    this.loadCustomerActivity();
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

  loadCustomerActivity(): void {

    if (!this.customerEmail) {
      this.loadingActivity = false;
      return;
    }

    this.loadingActivity = true;

    this.userService.getCustomerSupportTickets(this.customerEmail)
      .subscribe({

        next: (response: any[]) => {

          const tickets = Array.isArray(response) ? response : [];

          this.openSupportTickets = tickets.filter(ticket => {
            const status = String(ticket.status || '').toUpperCase();

            return status === 'OPEN' || status === 'IN_PROGRESS';
          }).length;

          this.recentActivities = tickets
            .map(ticket => {

              const status = String(ticket.status || '').toUpperCase();

              return {
                id: ticket.id,
                subject: ticket.subject,
                status: status,
                activity: status === 'OPEN'
                  ? 'Support ticket submitted'
                  : `Support ticket status: ${status.replace('_', ' ')}`
              };
            })
            .sort((a, b) => b.id - a.id);

          this.loadingActivity = false;
          this.cdr.detectChanges();

        },

        error: (err: any) => {

          console.error('Customer dashboard activity error:', err);

          this.openSupportTickets = 0;
          this.recentActivities = [];
          this.loadingActivity = false;

          this.cdr.detectChanges();

        }

      });
  }
}
