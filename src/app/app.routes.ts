import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { Employee } from './components/employee/employee';
import { DepartmentComponent } from './department/department';
import { LoginComponent } from './auth/login/login';
import { SignupComponent } from './auth/signup/signup';

export const routes: Routes = [

  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      { path: '', redirectTo: 'employees', pathMatch: 'full' },
      { path: 'employees', component: Employee },
      { path: 'departments', component: DepartmentComponent }
    ]
  },

  { path: '**', redirectTo: 'login' }
];