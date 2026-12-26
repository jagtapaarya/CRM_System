
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../service/user.service';
import { timeout } from 'rxjs/operators';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  loading = true;
  hasError = false;
  lastUpdated = new Date();

  leads: any[] = [];
  contacts: any[] = [];
  deals: any[] = [];
  tickets: any[] = [];

  totalLeads = 0;
  totalCustomers = 0;
  totalDeals = 0;
  totalRevenue = 0;
  wonDeals = 0;
  openTickets = 0;
  resolvedTickets = 0;

  leadStatuses: any[] = [];
  monthlySales: any[] = [];

  private months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('REPORTS INITIALIZED');
    this.loadReports();
  }

  loadReports(): void {

    this.loading = true;
    this.hasError = false;

    let completed = 0;

    const finishRequest = (): void => {

      completed++;

      console.log(`Reports requests completed: ${completed}/4`);

      if (completed === 4) {

        this.calculateReports();

        this.lastUpdated = new Date();
        this.loading = false;

        console.log('ALL REPORTS REQUESTS FINISHED');
        console.log('Loading status:', this.loading);
        console.log('Total revenue:', this.totalRevenue);

        // Force Angular to update the HTML
        this.cdr.detectChanges();
      }
    };

    // 1. LEADS
    this.userService.getAdminLeads()
      .pipe(timeout(15000))
      .subscribe({
        next: (data: any) => {
          console.log('LEADS SUCCESS:', data);
          this.leads = Array.isArray(data) ? data : [];
          finishRequest();
        },
        error: (error: any) => {
          console.error('LEADS FAILED:', error);
          this.leads = [];
          this.hasError = true;
          finishRequest();
        }
      });

    // 2. CONTACTS
    this.userService.getContacts()
      .pipe(timeout(15000))
      .subscribe({
        next: (data: any) => {
          console.log('CONTACTS SUCCESS:', data);
          this.contacts = Array.isArray(data) ? data : [];
          finishRequest();
        },
        error: (error: any) => {
          console.error('CONTACTS FAILED:', error);
          this.contacts = [];
          this.hasError = true;
          finishRequest();
        }
      });

    // 3. DEALS
    this.userService.getDeals()
      .pipe(timeout(15000))
      .subscribe({
        next: (data: any) => {
          console.log('DEALS SUCCESS:', data);
          this.deals = Array.isArray(data) ? data : [];
          finishRequest();
        },
        error: (error: any) => {
          console.error('DEALS FAILED:', error);
          this.deals = [];
          this.hasError = true;
          finishRequest();
        }
      });

    // 4. SUPPORT
    this.userService.getSupportTickets()
      .pipe(timeout(15000))
      .subscribe({
        next: (data: any) => {
          console.log('SUPPORT SUCCESS:', data);
          this.tickets = Array.isArray(data) ? data : [];
          finishRequest();
        },
        error: (error: any) => {
          console.error('SUPPORT FAILED:', error);
          this.tickets = [];
          this.hasError = true;
          finishRequest();
        }
      });
  }

  private calculateReports(): void {

    this.totalLeads = this.leads.length;
    this.totalCustomers = this.contacts.length;
    this.totalDeals = this.deals.length;

    const won = this.deals.filter(
      deal => String(deal.status || '').toUpperCase() === 'WON'
    );

    this.wonDeals = won.length;

    this.totalRevenue = won.reduce(
      (sum, deal) => sum + Number(
        deal.amount ?? deal.dealValue ?? deal.value ?? 0
      ),
      0
    );

    this.openTickets = this.tickets.filter(ticket => {
      const status = String(ticket.status || '').toUpperCase();
      return status === 'OPEN' || status === 'IN_PROGRESS';
    }).length;

    this.resolvedTickets = this.tickets.filter(
      ticket => String(ticket.status || '').toUpperCase() === 'RESOLVED'
    ).length;

    const statuses = [
      'NEW',
      'CONTACTED',
      'IN_PROGRESS',
      'QUALIFIED',
      'CONVERTED',
      'CLOSED'
    ];

    this.leadStatuses = statuses.map(status => {

      const count = this.leads.filter(
        lead => String(lead.status || '').toUpperCase() === status
      ).length;

      return {
        name: status.replace('_', ' '),
        count,
        percentage: this.totalLeads
          ? (count / this.totalLeads) * 100
          : 0
      };
    });

    this.calculateMonthlySales();
  }

  private calculateMonthlySales(): void {

    const today = new Date();
    this.monthlySales = [];

    for (let i = 5; i >= 0; i--) {

      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const revenue = this.deals
        .filter(deal => {

          if (String(deal.status || '').toUpperCase() !== 'WON') {
            return false;
          }

          const dateValue =
            deal.closingDate ||
            deal.closedAt ||
            deal.closeDate ||
            deal.updatedAt ||
            deal.createdAt;

          if (!dateValue) {
            return false;
          }

          const dealDate = new Date(dateValue);

          return !isNaN(dealDate.getTime()) &&
            dealDate.getMonth() === date.getMonth() &&
            dealDate.getFullYear() === date.getFullYear();
        })
        .reduce((sum, deal) => {
          return sum + Number(
            deal.amount ?? deal.dealValue ?? deal.value ?? 0
          );
        }, 0);

      this.monthlySales.push({
        month: this.months[date.getMonth()],
        revenue
      });
    }

    const max = Math.max(
      ...this.monthlySales.map(item => item.revenue),
      1
    );

    this.monthlySales = this.monthlySales.map(item => ({
      ...item,
      height: item.revenue > 0
        ? Math.max((item.revenue / max) * 100, 5)
        : 0
    }));
  }

  getCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  getTicketPercentage(): number {
    return this.tickets.length
      ? Math.round(
          (this.resolvedTickets / this.tickets.length) * 100
        )
      : 0;
  }
}
