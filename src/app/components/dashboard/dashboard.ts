import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee } from '../employee/employee';
import { DepartmentComponent } from '../../department/department';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, Employee, DepartmentComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})


export class DashboardComponent {

  selectedTab: 'employee' | 'department' = 'employee';

  constructor(private router: Router) {}

  selectTab(tab: 'employee' | 'department'): void {
    this.selectedTab = tab;
  }

  logout(): void {
    // Clear login/session data
    localStorage.clear(); // later remove JWT/token here

    // Redirect to login page
    this.router.navigate(['/login']);
  }
}


