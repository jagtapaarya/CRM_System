
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
}

@Component({
  selector: 'app-leads',
  imports: [FormsModule],
  templateUrl: './leads.html',
  styleUrl: './leads.css',
})
export class Leads {

  leads: Lead[] = [
    {
      id: 1,
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      phone: '9876543210',
      status: 'New'
    },
    {
      id: 2,
      name: 'Amit Patil',
      email: 'amit@gmail.com',
      phone: '9988776655',
      status: 'Contacted'
    },
    {
      id: 3,
      name: 'Priya Joshi',
      email: 'priya@gmail.com',
      phone: '9123456789',
      status: 'Qualified'
    }
  ];

  showForm = false;
  editingId: number | null = null;

  newLead: Lead = this.emptyLead();

  private emptyLead(): Lead {
    return {
      id: 0,
      name: '',
      email: '',
      phone: '',
      status: 'New'
    };
  }

  addLead() {
    this.editingId = null;
    this.newLead = this.emptyLead();
    this.showForm = true;
  }

  editLead(lead: Lead) {
    this.editingId = lead.id;
    this.newLead = { ...lead };
    this.showForm = true;
  }

  saveLead() {
    if (
      !this.newLead.name.trim() ||
      !this.newLead.email.trim() ||
      !this.newLead.phone.trim()
    ) {
      return;
    }

    if (this.editingId !== null) {
      const index = this.leads.findIndex(
        lead => lead.id === this.editingId
      );

      if (index !== -1) {
        this.leads[index] = { ...this.newLead };
      }
    } else {
      const nextId = this.leads.length
        ? Math.max(...this.leads.map(lead => lead.id)) + 1
        : 1;

      this.leads.push({
        ...this.newLead,
        id: nextId
      });
    }

    this.cancelForm();
  }

  deleteLead(id: number) {
    const confirmed = confirm('Are you sure you want to delete this lead?');

    if (confirmed) {
      this.leads = this.leads.filter(lead => lead.id !== id);
    }
  }

  cancelForm() {
    this.showForm = false;
    this.editingId = null;
    this.newLead = this.emptyLead();
  }
}
