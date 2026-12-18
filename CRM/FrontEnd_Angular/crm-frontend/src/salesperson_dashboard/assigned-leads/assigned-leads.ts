
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-assigned-leads',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './assigned-leads.html',
  styleUrl: './assigned-leads.css'
})
export class AssignedLeads implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  enquiries: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadEnquiries();
  }

  loadEnquiries(): void {

    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Please log in again.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getAssignedEnquiries(this.salespersonId)
      .subscribe({
        next: (data) => {
          this.enquiries = data || [];
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Unable to load assigned enquiries.';
          this.loading = false;
        }
      });
  }

  getStatusClass(status: string): string {
    return (status || 'NEW').toLowerCase().replace(/\s+/g, '-');
  }

  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  }
}
