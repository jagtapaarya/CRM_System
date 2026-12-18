
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../app/service/user.service';
@Component({
  selector: 'app-salesperson-followups',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './followups.html',
  styleUrl: './followups.css'
})
export class SalespersonFollowups implements OnInit {

  salespersonName = localStorage.getItem('userName') || 'Salesperson';
  salespersonId = Number(localStorage.getItem('userId'));

  followups: any[] = [];
  enquiries: any[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  isEditing = false;
  editingId: number | null = null;

  form: any = {
    leadId: '',
    followUpDate: '',
    notes: ''
  };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadData();
  }

  // LOAD ENQUIRIES AND FOLLOW-UPS
  loadData(): void {
    if (!this.salespersonId || isNaN(this.salespersonId)) {
      this.errorMessage = 'Salesperson ID not found. Please log in again.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.userService.getAssignedEnquiries(this.salespersonId).subscribe({
      next: data => {
        this.enquiries = data || [];
      },
      error: () => {
        this.errorMessage = 'Unable to load enquiries.';
      }
    });

    this.userService.getSalespersonFollowUps(this.salespersonId).subscribe({
      next: data => {
        this.followups = data || [];
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load follow-ups.';
        this.loading = false;
      }
    });
  }

  // OPEN ADD FORM
  openAddForm(): void {
    this.isEditing = false;
    this.editingId = null;

    this.form = {
      leadId: '',
      followUpDate: '',
      notes: ''
    };

    this.successMessage = '';
    this.errorMessage = '';
    this.showForm = true;
  }

  // EDIT FOLLOW-UP
  editFollowUp(item: any): void {
    this.isEditing = true;
    this.editingId = item.id;

    this.form = {
      leadId: item.leadId,
      followUpDate: item.followUpDate,
      notes: item.notes
    };

    this.successMessage = '';
    this.errorMessage = '';
    this.showForm = true;
  }

  // SAVE FOLLOW-UP
  saveFollowUp(): void {
    if (!this.form.leadId || !this.form.followUpDate) {
      this.errorMessage = 'Please select an enquiry and follow-up date.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEditing && this.editingId !== null) {

      this.userService.updateSalespersonFollowUp(
        this.salespersonId,
        this.editingId,
        {
          followUpDate: this.form.followUpDate,
          notes: this.form.notes
        }
      ).subscribe({
        next: () => {
          this.successMessage = 'Follow-up updated successfully.';
          this.showForm = false;
          this.loadData();
        },
        error: err => {
          this.errorMessage =
            err.error?.message || 'Unable to update follow-up.';
        }
      });

    } else {

      this.userService.addSalespersonFollowUp(
        this.salespersonId,
        {
          leadId: Number(this.form.leadId),
          followUpDate: this.form.followUpDate,
          notes: this.form.notes
        }
      ).subscribe({
        next: () => {
          this.successMessage = 'Follow-up added successfully.';
          this.showForm = false;
          this.loadData();
        },
        error: err => {
          this.errorMessage =
            err.error?.message || 'Unable to add follow-up.';
        }
      });
    }
  }

  // MARK FOLLOW-UP AS COMPLETED
  completeFollowUp(item: any): void {
    this.userService.updateSalespersonFollowUp(
      this.salespersonId,
      item.id,
      { status: 'COMPLETED' }
    ).subscribe({
      next: () => {
        this.successMessage = 'Follow-up marked as completed.';
        this.loadData();
      },
      error: err => {
        this.errorMessage =
          err.error?.message || 'Unable to update status.';
      }
    });
  }

  // DELETE FOLLOW-UP
  deleteFollowUp(id: number): void {
    if (!confirm('Are you sure you want to delete this follow-up?')) {
      return;
    }

    this.userService.deleteSalespersonFollowUp(
      this.salespersonId,
      id
    ).subscribe({
      next: () => {
        this.successMessage = 'Follow-up deleted successfully.';
        this.loadData();
      },
      error: err => {
        this.errorMessage =
          err.error?.message || 'Unable to delete follow-up.';
      }
    });
  }

  // STATUS CSS CLASS
  getStatusClass(status: string): string {
    return (status || 'PENDING').toLowerCase();
  }

  // COMPLETED FOLLOW-UP COUNT
  get completedCount(): number {
    return this.followups.filter(
      item => item.status === 'COMPLETED'
    ).length;
  }

  // PENDING FOLLOW-UP COUNT
  get pendingCount(): number {
    return this.followups.filter(
      item => item.status !== 'COMPLETED'
    ).length;
  }

  // LOGOUT
  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');

    window.location.href = '/';
  }
}
