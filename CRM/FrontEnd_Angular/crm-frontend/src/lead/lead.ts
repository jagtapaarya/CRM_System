
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../app/service/user.service';

@Component({
  selector: 'app-lead',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lead.html',
  styleUrl: './lead.css'
})
export class Lead implements OnInit {

  leadName = localStorage.getItem('userName') || '';
  email = localStorage.getItem('userEmail') || '';
  phone = localStorage.getItem('userPhone') || '';

  enquiries: any[] = [];
  loading = false;
  submitting = false;

  showEnquiryForm = false;

  successMessage = '';
  errorMessage = '';

  enquiry = {
    company: '',
    requirementType: '',
    productServiceName: '',
    requirements: '',
    quantity: null as number | null,
    estimatedBudget: null as number | null,
    expectedPurchaseDate: ''
  };

  constructor(
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEnquiries();
  }

  // OPEN ABOUT US PAGE
  openAboutUs(): void {
    this.router.navigate(['/about-us']);
  }

  openEnquiryForm(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.showEnquiryForm = true;
  }

  closeEnquiryForm(): void {
    if (!this.submitting) {
      this.showEnquiryForm = false;
      this.errorMessage = '';
    }
  }

  loadEnquiries(): void {
    this.loading = true;

    this.userService.getMyLeadEnquiries().subscribe({
      next: (data: any[]) => {
        this.enquiries = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Unable to load your enquiries. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  submitEnquiry(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.enquiry.requirementType ||
      !this.enquiry.productServiceName ||
      !this.enquiry.requirements
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.submitting = true;

    const payload = {
  ...this.enquiry,
  phone: this.phone
};

this.userService.submitMyLeadEnquiry(payload).subscribe({
      next: () => {
        this.successMessage = 'Your enquiry has been submitted successfully!';

        this.enquiry = {
          company: '',
          requirementType: '',
          productServiceName: '',
          requirements: '',
          quantity: null,
          estimatedBudget: null,
          expectedPurchaseDate: ''
        };

        this.submitting = false;
        this.showEnquiryForm = false;

        this.loadEnquiries();
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Unable to submit your enquiry. Please try again.';
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    return (status || 'NEW').toLowerCase().replace(/_/g, '-');
  }

  getStatusMessage(status: string): string {
    const messages: { [key: string]: string } = {
      NEW: 'Your enquiry has been received.',
      CONTACTED: 'A salesperson has contacted you.',
      IN_PROGRESS: 'Your enquiry is currently being handled.',
      QUALIFIED: 'Your enquiry has been qualified.',
      CONVERTED: 'Your enquiry has been converted successfully.',
      CLOSED: 'Your enquiry has been closed.'
    };

    return messages[(status || 'NEW').toUpperCase()] ||
      'Your enquiry is being reviewed.';
  }

  logout(): void {
    this.userService.logout().subscribe({
      next: () => this.finishLogout(),
      error: () => this.finishLogout()
    });
  }

  private finishLogout(): void {
    localStorage.clear();
    this.router.navigate(['/']);
  }
}
