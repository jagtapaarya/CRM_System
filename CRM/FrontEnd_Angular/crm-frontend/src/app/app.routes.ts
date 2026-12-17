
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

import { Customer } from '../Customer/customer';

export const routes: Routes = [

  { path: '', component: Welcome },

  { path: 'access/:role', component: Access },

  // ADMIN ROUTES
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

  // CUSTOMER ROUTE
  { path: 'Customer', component: Customer},

  // EXISTING ROUTES
  { path: 'sales-dashboard', component: Sales },
  { path: 'support-dashboard', component: Support },
  { path: 'lead-enquiry', component: Leads },

  { path: '**', redirectTo: '' }
];
