
import { Routes } from '@angular/router';

import { Welcome } from './pages/welcome/welcome';
import { Access } from './pages/access/access';

import { AdminLayout } from '../layout/admin-layout/admin-layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Leads } from './pages/leads/leads';
import { Contacts } from './pages/contacts/contacts';
import { Sales } from './pages/sales/sales';
import { Support } from './pages/support/support';
import { Reports } from './pages/reports/reports';

// SALESPERSON COMPONENTS
import { SalespersonDashboard } from '../salesperson_dashboard/salesperson-dashboard';
import { AssignedLeads } from '../salesperson_dashboard/assigned-leads/assigned-leads';
import { SalespersonDeals } from '../salesperson_dashboard/deals/deals';
import { SalespersonCustomers } from '../salesperson_dashboard/customers/customers';
import { SalespersonFollowups } from '../salesperson_dashboard/followups/followups';

// CUSTOMER COMPONENTS
import { Customer } from '../Customer/customer';
import { Profile } from '../Customer/profile/profile';
import { Purchases } from '../Customer/purchases/purchases';
import { CustomerSupport } from '../Customer/support/support';

export const routes: Routes = [

  // COMMON
  { path: '', component: Welcome },
  { path: 'access/:role', component: Access },

  // ADMIN
  {
    path: 'admin',
    component: AdminLayout,
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'leads', component: Leads },
      { path: 'contacts', component: Contacts },
      { path: 'sales', component: Sales },
      { path: 'support', component: Support },
      { path: 'reports', component: Reports },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // CUSTOMER
  { path: 'customer-dashboard', component: Customer },
  { path: 'customer-profile', component: Profile },
  { path: 'customer-purchases', component: Purchases },
  { path: 'customer-support', component: CustomerSupport },

  // SALESPERSON
  { path: 'sales-dashboard', component: SalespersonDashboard },
  { path: 'sales-assigned-leads', component: AssignedLeads },
  { path: 'sales-deals', component: SalespersonDeals },
  { path: 'sales-customers', component: SalespersonCustomers },
  { path: 'sales-followups', component: SalespersonFollowups },

  // EXISTING ROUTES
  { path: 'support-dashboard', component: Support },
  { path: 'lead-enquiry', component: Leads },

  // FALLBACK
  { path: '**', redirectTo: '' }

];
