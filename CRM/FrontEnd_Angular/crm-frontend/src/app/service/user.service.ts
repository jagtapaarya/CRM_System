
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
  private dealUrl = 'http://localhost:8080/api/deals';

  // ADMIN LEADS
  private leadUrl = 'http://localhost:8080/api/leads/admin';

  // LEAD USER PORTAL
  private leadPortalUrl = 'http://localhost:8080/api/leads/my';

  private contactUrl = 'http://localhost:8080/api/contacts';
  private supportUrl = 'http://localhost:8080/api/support';

  private readonly options = {
    withCredentials: true
  };

  constructor(private http: HttpClient) {}

  // =====================================
  // USER REGISTRATION & LOGIN
  // =====================================

  register(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register`,
      data,
      this.options
    );
  }

  registerLead(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register-lead`,
      data,
      this.options
    );
  }

  registerAdmin(data: {
    name: string;
    email: string;
    password: string;
    ownerCode: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register-admin`,
      data,
      this.options
    );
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
      data,
      this.options
    );
  }

  login(data: {
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/login`,
      data,
      this.options
    );
  }

  logout(): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/logout`,
      {},
      this.options
    );
  }

  // =====================================
  // USER PROFILE
  // =====================================

  getUserProfile(email: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/profile/${encodeURIComponent(email)}`,
      this.options
    );
  }

  updateUserProfile(
    email: string,
    data: {
      name: string;
      phone: string;
    }
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/profile/${encodeURIComponent(email)}`,
      data,
      this.options
    );
  }

  // =====================================
  // SHARED ENQUIRIES
  // =====================================

  submitEnquiry(data: any): Observable<any> {
    return this.http.post(
      this.enquiryUrl,
      data,
      this.options
    );
  }

  getMyEnquiries(email: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.enquiryUrl}/mine/${encodeURIComponent(email)}`,
      this.options
    );
  }

  getAllEnquiries(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.enquiryUrl}/admin`,
      this.options
    );
  }

  getSalespeople(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.enquiryUrl}/salespeople`,
      this.options
    );
  }

  assignSalesperson(
    enquiryId: number,
    salespersonId: number
  ): Observable<any> {
    return this.http.put(
      `${this.enquiryUrl}/${enquiryId}/assign/${salespersonId}`,
      {},
      this.options
    );
  }

  // =====================================
  // LEAD USER PORTAL
  // =====================================

  // Get enquiries belonging to logged-in Lead
  getMyLeadEnquiries(): Observable<any[]> {
    return this.http.get<any[]>(
      this.leadPortalUrl,
      this.options
    );
  }

  // Submit a new enquiry from Lead portal
  submitMyLeadEnquiry(data: {
    company?: string;
    requirementType: string;
    productServiceName: string;
    requirements: string;
    quantity?: number | null;
    estimatedBudget?: number | null;
    expectedPurchaseDate?: string;
  }): Observable<any> {
    return this.http.post(
      this.leadPortalUrl,
      data,
      this.options
    );
  }

  // =====================================
  // SALESPERSON DASHBOARD
  // =====================================

  getSalespersonDashboard(
    salespersonId: number
  ): Observable<any> {
    return this.http.get<any>(
      `${this.salespersonUrl}/${salespersonId}/summary`,
      this.options
    );
  }

  getSalespersonSummary(
    salespersonId: number
  ): Observable<any> {
    return this.getSalespersonDashboard(salespersonId);
  }

  getAssignedEnquiries(
    salespersonId: number
  ): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/enquiries`,
      this.options
    );
  }

  getAssignedDeals(
    salespersonId: number
  ): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/deals`,
      this.options
    );
  }

  getSalespersonDeals(
    salespersonId: number
  ): Observable<any[]> {
    return this.getAssignedDeals(salespersonId);
  }

  // =====================================
  // ADMIN LEADS
  // =====================================

  getAdminLeads(): Observable<any[]> {
    return this.http.get<any[]>(
      this.leadUrl,
      this.options
    );
  }

  addLead(data: any): Observable<any> {
    return this.http.post(
      this.leadUrl,
      data,
      this.options
    );
  }

  updateLead(
    id: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.leadUrl}/${id}`,
      data,
      this.options
    );
  }

  deleteLead(id: number): Observable<any> {
    return this.http.delete(
      `${this.leadUrl}/${id}`,
      this.options
    );
  }

  convertLeadToCustomer(leadId: number): Observable<any> {
    return this.http.post(
      `${this.contactUrl}/convert-lead/${leadId}`,
      {},
      this.options
    );
  }

  // =====================================
  // CUSTOMERS / CONTACTS
  // =====================================

  getContacts(): Observable<any[]> {
    return this.http.get<any[]>(
      this.contactUrl,
      this.options
    );
  }

  addContact(data: any): Observable<any> {
    return this.http.post(
      this.contactUrl,
      data,
      this.options
    );
  }

  updateContact(
    id: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.contactUrl}/${id}`,
      data,
      this.options
    );
  }

  deleteContact(id: number): Observable<any> {
    return this.http.delete(
      `${this.contactUrl}/${id}`,
      this.options
    );
  }

  // =====================================
  // SALES / DEALS
  // =====================================

  getDeals(): Observable<any[]> {
    return this.http.get<any[]>(
      this.dealUrl,
      this.options
    );
  }

  addDeal(data: any): Observable<any> {
    return this.http.post(
      this.dealUrl,
      data,
      this.options
    );
  }

  updateDeal(
    id: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.dealUrl}/${id}`,
      data,
      this.options
    );
  }

  deleteDeal(id: number): Observable<any> {
    return this.http.delete(
      `${this.dealUrl}/${id}`,
      this.options
    );
  }

  getDealSummary(): Observable<any> {
    return this.http.get<any>(
      `${this.dealUrl}/summary`,
      this.options
    );
  }

  // =====================================
  // SUPPORT
  // =====================================

  getSupportTickets(): Observable<any[]> {
    return this.http.get<any[]>(
      this.supportUrl,
      this.options
    );
  }

  addSupportTicket(data: any): Observable<any> {
    return this.http.post(
      this.supportUrl,
      data,
      this.options
    );
  }

  updateSupportTicket(
    id: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.supportUrl}/${id}`,
      data,
      this.options
    );
  }

  deleteSupportTicket(id: number): Observable<any> {
    return this.http.delete(
      `${this.supportUrl}/${id}`,
      this.options
    );
  }

  getSupportSummary(): Observable<any> {
    return this.http.get<any>(
      `${this.supportUrl}/summary`,
      this.options
    );
  }

  // =====================================
  // CUSTOMER SUPPORT
  // =====================================

  getCustomerSupportTickets(
    email: string
  ): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.supportUrl}/customer/${encodeURIComponent(email)}?_=${Date.now()}`,
      this.options
    );
  }

  addCustomerSupportTicket(data: any): Observable<any> {
    return this.http.post(
      `${this.supportUrl}/customer`,
      data,
      this.options
    );
  }

  // =====================================
  // SALESPERSON FOLLOW-UPS
  // =====================================

  getSalespersonFollowUps(
    salespersonId: number
  ): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.salespersonUrl}/${salespersonId}/followups`,
      this.options
    );
  }

  addSalespersonFollowUp(
    salespersonId: number,
    data: any
  ): Observable<any> {
    return this.http.post(
      `${this.salespersonUrl}/${salespersonId}/followups`,
      data,
      this.options
    );
  }

  updateSalespersonFollowUp(
    salespersonId: number,
    followUpId: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.salespersonUrl}/${salespersonId}/followups/${followUpId}`,
      data,
      this.options
    );
  }

  deleteSalespersonFollowUp(
    salespersonId: number,
    followUpId: number
  ): Observable<any> {
    return this.http.delete(
      `${this.salespersonUrl}/${salespersonId}/followups/${followUpId}`,
      this.options
    );
  }

  // =====================================
  // UPDATE SALESPERSON DEAL
  // =====================================

  updateSalespersonDeal(
    salespersonId: number,
    dealId: number,
    data: any
  ): Observable<any> {
    return this.http.put<any>(
      `${this.salespersonUrl}/${salespersonId}/deals/${dealId}`,
      data,
      this.options
    );
  }

}
