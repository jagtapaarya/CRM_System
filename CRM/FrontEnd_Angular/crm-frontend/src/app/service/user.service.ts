
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = 'http://localhost:8080/api/users';

  constructor(private http: HttpClient) {}

  // ================= REGISTRATION =================

  register(data: {
    name: string;
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  registerLead(data: {
    name: string;
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register-lead`, data);
  }

  registerAdmin(data: {
    name: string;
    email: string;
    password: string;
    ownerCode: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register-admin`, data);
  }

  // ================= LOGIN =================

  login(data: {
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data);
  }

  // ================= LEADS MANAGEMENT =================

  getAdminLeads(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/leads/admin');
  }

  addLead(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/leads/admin', data);
  }

  updateLead(id: number, data: any): Observable<any> {
    return this.http.put(`http://localhost:8080/api/leads/admin/${id}`, data);
  }

  deleteLead(id: number): Observable<any> {
    return this.http.delete(`http://localhost:8080/api/leads/admin/${id}`);
  }

  // ================= CUSTOMERS MANAGEMENT =================

  getContacts(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/contacts');
  }

  addContact(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/contacts', data);
  }

  updateContact(id: number, data: any): Observable<any> {
    return this.http.put(`http://localhost:8080/api/contacts/${id}`, data);
  }

  deleteContact(id: number): Observable<any> {
    return this.http.delete(`http://localhost:8080/api/contacts/${id}`);
  }

  // ================= SALES MANAGEMENT =================

  getDeals(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/deals');
  }

  addDeal(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/deals', data);
  }

  updateDeal(id: number, data: any): Observable<any> {
    return this.http.put(`http://localhost:8080/api/deals/${id}`, data);
  }

  deleteDeal(id: number): Observable<any> {
    return this.http.delete(`http://localhost:8080/api/deals/${id}`);
  }

  getDealSummary(): Observable<any> {
    return this.http.get<any>('http://localhost:8080/api/deals/summary');
  }

  // ================= SUPPORT MANAGEMENT =================

  getSupportTickets(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/support');
  }

  addSupportTicket(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/support', data);
  }

  updateSupportTicket(id: number, data: any): Observable<any> {
    return this.http.put(`http://localhost:8080/api/support/${id}`, data);
  }

    // Convert qualified lead into customer
  convertLeadToCustomer(leadId: number): Observable<any> {
    return this.http.post(
      `http://localhost:8080/api/contacts/convert-lead/${leadId}`,
      {}
    );
  }
  deleteSupportTicket(id: number): Observable<any> {
    return this.http.delete(`http://localhost:8080/api/support/${id}`);
  }

  getSupportSummary(): Observable<any> {
    return this.http.get<any>('http://localhost:8080/api/support/summary');
  }

}
