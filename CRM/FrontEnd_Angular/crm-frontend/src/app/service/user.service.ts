
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = 'http://localhost:8080/api/users';
  private enquiryUrl = 'http://localhost:8080/api/enquiries';
  private salespersonUrl = 'http://localhost:8080/api/salesperson';

  constructor(private http: HttpClient) {}

  // USER REGISTRATION & LOGIN

  register(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  registerLead(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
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

registerSalesperson(data: {
  name: string;
  email: string;
  password: string;
  phone: string;
  registrationCode: string;
}): Observable<any> {
  return this.http.post(
    `${this.apiUrl}/register-salesperson`,
    data
  );
}


  login(data: {
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data);
  }

  // USER PROFILE

  getUserProfile(email: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/profile/${encodeURIComponent(email)}`
    );
  }

  updateUserProfile(
    email: string,
    data: { name: string; phone: string }
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/profile/${encodeURIComponent(email)}`,
      data
    );
  }

  // SHARED ENQUIRIES

  submitEnquiry(data: any): Observable<any> {
    return this.http.post(this.enquiryUrl, data);
  }

  getMyEnquiries(email: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.enquiryUrl}/mine/${encodeURIComponent(email)}`
    );
  }

  getAllEnquiries(): Observable<any[]> {
    return this.http.get<any[]>(`${this.enquiryUrl}/admin`);
  }

  getSalespeople(): Observable<any[]> {
    return this.http.get<any[]>(`${this.enquiryUrl}/salespeople`);
  }

  // SALESPERSON PORTAL

  getAssignedEnquiries(salespersonId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/enquiries`
    );
  }

  getAssignedDeals(salespersonId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/deals`
    );
  }

  getSalespersonDashboard(salespersonId: number): Observable<any> {
    return this.http.get<any>(
      `${this.salespersonUrl}/${salespersonId}/summary`
    );
  }

  assignSalesperson(
    enquiryId: number,
    salespersonId: number
  ): Observable<any> {
    return this.http.put(
      `${this.enquiryUrl}/${enquiryId}/assign/${salespersonId}`,
      {}
    );
  }

  getSalespersonDeals(salespersonId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/deals`
    );
  }

  getSalespersonSummary(salespersonId: number): Observable<any> {
    return this.http.get<any>(
      `${this.salespersonUrl}/${salespersonId}/summary`
    );
  }

  // EXISTING ADMIN LEADS

  getAdminLeads(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/leads/admin');
  }

  addLead(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/leads/admin', data);
  }

  updateLead(id: number, data: any): Observable<any> {
    return this.http.put(
      `http://localhost:8080/api/leads/admin/${id}`, data
    );
  }

  deleteLead(id: number): Observable<any> {
    return this.http.delete(
      `http://localhost:8080/api/leads/admin/${id}`
    );
  }

  // CUSTOMERS

  getContacts(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/contacts');
  }

  addContact(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/contacts', data);
  }

  updateContact(id: number, data: any): Observable<any> {
    return this.http.put(
      `http://localhost:8080/api/contacts/${id}`, data
    );
  }

  deleteContact(id: number): Observable<any> {
    return this.http.delete(
      `http://localhost:8080/api/contacts/${id}`
    );
  }

  // SALES / DEALS

  getDeals(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/deals');
  }

  addDeal(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/deals', data);
  }

  updateDeal(id: number, data: any): Observable<any> {
    return this.http.put(
      `http://localhost:8080/api/deals/${id}`, data
    );
  }

  deleteDeal(id: number): Observable<any> {
    return this.http.delete(
      `http://localhost:8080/api/deals/${id}`
    );
  }

  getDealSummary(): Observable<any> {
    return this.http.get<any>('http://localhost:8080/api/deals/summary');
  }

  convertLeadToCustomer(leadId: number): Observable<any> {
    return this.http.post(
      `http://localhost:8080/api/contacts/convert-lead/${leadId}`, {}
    );
  }

  // SUPPORT

  getSupportTickets(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/support');
  }

  addSupportTicket(data: any): Observable<any> {
    return this.http.post('http://localhost:8080/api/support', data);
  }

  updateSupportTicket(id: number, data: any): Observable<any> {
    return this.http.put(
      `http://localhost:8080/api/support/${id}`, data
    );
  }

  deleteSupportTicket(id: number): Observable<any> {
    return this.http.delete(
      `http://localhost:8080/api/support/${id}`
    );
  }

  getSupportSummary(): Observable<any> {
    return this.http.get<any>('http://localhost:8080/api/support/summary');
  }

  getCustomerSupportTickets(email: string): Observable<any[]> {
    return this.http.get<any[]>(
      `http://localhost:8080/api/support/customer/${encodeURIComponent(email)}?_=${Date.now()}`
    );
  }

  addCustomerSupportTicket(data: any): Observable<any> {
    return this.http.post(
      'http://localhost:8080/api/support/customer', data
    );
  }

// SALESPERSON FOLLOW-UPS

getSalespersonFollowUps(salespersonId: number): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.salespersonUrl}/${salespersonId}/followups`
  );
}

addSalespersonFollowUp(salespersonId: number, data: any): Observable<any> {
  return this.http.post(
    `${this.salespersonUrl}/${salespersonId}/followups`,
    data
  );
}

updateSalespersonFollowUp(
  salespersonId: number,
  followUpId: number,
  data: any
): Observable<any> {
  return this.http.put(
    `${this.salespersonUrl}/${salespersonId}/followups/${followUpId}`,
    data
  );
}

deleteSalespersonFollowUp(
  salespersonId: number,
  followUpId: number
): Observable<any> {
  return this.http.delete(
    `${this.salespersonUrl}/${salespersonId}/followups/${followUpId}`
  );
}

}
