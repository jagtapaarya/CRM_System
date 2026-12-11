
import { Routes } from '@angular/router';

import { Welcome } from './pages/welcome/welcome';
import { Access } from './pages/access/access';

import { Dashboard } from './pages/dashboard/dashboard';
import { Leads } from './pages/leads/leads';
import { Contacts } from './pages/contacts/contacts';
import { Sales } from './pages/sales/sales';
import { Support } from './pages/support/support';
import { Reports } from './pages/reports/reports';

export const routes: Routes = [

  { path: '', component: Welcome },

  { path: 'access/:role', component: Access },

  { path: 'dashboard', component: Dashboard },
  { path: 'leads', component: Leads },
  { path: 'contacts', component: Contacts },
  { path: 'sales', component: Sales },
  { path: 'support', component: Support },
  { path: 'reports', component: Reports },

  { path: '**', redirectTo: '' }

];
