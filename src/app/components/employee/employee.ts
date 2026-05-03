import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { EmployeeService } from '../../services/employee';
import { DepartmentService } from '../../services/department';


@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './employee.html',
  styleUrls: ['./employee.scss']
})

export class Employee implements OnInit {


  errorMessage: string = '';
  successMessage: string = '';


  dojMinDate: string = '2026-03-18';
  dojMaxDate: string = '2026-03-22';

  salaryMinDate: string = '2026-04-19';
  salaryMaxDate: string = '2026-04-30';


  searchText: string = '';
  filteredEmployeeList: any[] = [];

  sortDirection: 'asc' | 'desc' = 'asc';
  sortField: string = 'firstName';

  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 0;
  pagedEmployeeList: any[] = [];

  isModalOpen: boolean = false;
  isEditMode: boolean = false;
  today = new Date();
  private cdr = inject(ChangeDetectorRef);
  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);

  EmployeeObj: any = {
    id: 0,
    firstName: '',
    lastName: '',
    email: '',
    departmentId: 0,
    departmentName: '',
    doj: '',
    salary: 0,
    salaryDate: '',
    isDeleted: false,
    isActive: true
  };

  EmployeeList: any[] = [];
  departments: any[] = [];
  maxAllowedDate: string = '2026-04-30';

  ngOnInit(): void {
    this.getAllEmployees();
    this.getDepartments();
  }

  formatDateForInput(date: string | Date): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0]; //date format helper method 
  }

  //under the specific input field there should be this field is required 
  //save should be disabled until all the fields are required 


  getAllEmployees(): void {
    this.employeeService.getAll().subscribe({
      next: result => {
        this.EmployeeList = result;
        this.filteredEmployeeList = result;
        this.currentPage = 1;
        this.applyPagination();
        console.log('Employees loaded:', result);
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load employees';
      }
    });
  }


  getDepartments(): void {
    this.departmentService.getAll().subscribe({
      next: result => {
        this.departments = result;
        this.cdr.detectChanges();
      }
    });
  }


  saveEmployee() {
    this.clearMessages();
    if (this.isEditMode) {
      alert('UPDATE PATH HIT');
      this.updateEmployee();
      return;
    }

    const firstName = this.EmployeeObj.firstName?.trim();
    const lastName = this.EmployeeObj.lastName?.trim();
    const email = this.EmployeeObj.email?.trim().toLowerCase();
    const departmentId = (this.EmployeeObj.departmentId);
    const salary = Number(this.EmployeeObj.salary);
    const doj = this.EmployeeObj.doj;
    const salaryDate = this.EmployeeObj.salaryDate;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!firstName || !lastName || !email || !doj || !salaryDate) {
      this.errorMessage = 'All fields are required';
      return;
    }


    if (!emailRegex.test(email)) {
      this.errorMessage = 'Email must be in the format anystring@domain.com';
      return;
    }

    if (salary <= 0) {
      this.errorMessage = 'Salary must be greater than zero';
      return;
    }

    if (!departmentId) {
      this.errorMessage = 'Please select a department';
      return;
    }

    if (
      new Date(doj) < new Date(this.dojMinDate) ||
      new Date(doj) > new Date(this.dojMaxDate)
    ) {
      this.errorMessage = `Date of Joining must be between ${this.dojMinDate} and ${this.dojMaxDate}`;
      return;
    }

    if (
      new Date(salaryDate) < new Date(this.salaryMinDate) ||
      new Date(salaryDate) > new Date(this.salaryMaxDate)
    ) {
      this.errorMessage = `Salary Date must be between ${this.salaryMinDate} and ${this.salaryMaxDate}`;
      return;
    }

    if (new Date(salaryDate) <= new Date(doj)) {
      this.errorMessage = 'Salary Date must be after Date of Joining';
      return;
    }

    if (this.isEditMode) {
      this.updateEmployee();
      return;
    }

    const payload = {
      firstName,
      lastName,
      email,
      departmentId,
      doj: new Date(doj).toISOString(),
      salary,
      salaryDate: new Date(salaryDate).toISOString(),
      isActive: this.EmployeeObj.isActive
    };

    this.employeeService.add(payload).subscribe({
      next: () => {
        this.successMessage = 'Employee added successfully';
        this.getAllEmployees();
        this.resetForm();
        this.isModalOpen = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.errorMessage =
          err?.error?.errors?.Email?.[0] || 'Failed to add employee';
        alert(this.errorMessage);
      }
    });
  }


  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }


  updateEmployee() {
    this.clearMessages();

    const email = this.EmployeeObj.email?.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;
    const departmentId = Number(this.EmployeeObj.departmentId);

    if (!email || !emailRegex.test(email)) {
      this.errorMessage = 'Invalid email format';
      return;
    }

    if (!departmentId) {
      this.errorMessage = 'Department is required';
      return;
    }


    if (
      new Date(this.EmployeeObj.doj) < new Date(this.dojMinDate) ||
      new Date(this.EmployeeObj.doj) > new Date(this.dojMaxDate)
    ) {
      this.errorMessage = `Date of Joining must be between ${this.dojMinDate} and ${this.dojMaxDate}`;
      return;
    }

    if (
      new Date(this.EmployeeObj.salaryDate) < new Date(this.salaryMinDate) ||
      new Date(this.EmployeeObj.salaryDate) > new Date(this.salaryMaxDate)
    ) {
      this.errorMessage = `Salary Date must be between ${this.salaryMinDate} and ${this.salaryMaxDate}`;
      return;
    }

    const payload = {
      id: this.EmployeeObj.id,
      firstName: this.EmployeeObj.firstName?.trim(),
      lastName: this.EmployeeObj.lastName?.trim(),
      email,
      departmentId,
      doj: new Date(this.EmployeeObj.doj).toISOString(),
      salary: Number(this.EmployeeObj.salary),
      salaryDate: new Date(this.EmployeeObj.salaryDate).toISOString()
    };

    this.employeeService.update(this.EmployeeObj.id, payload).subscribe({
      next: () => {
        this.successMessage = 'Employee updated successfully';
        this.getAllEmployees();
        this.resetForm();
        this.isEditMode = false;
        this.isModalOpen = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.errorMessage =
          err?.error?.errors?.Email?.[0] || 'Failed to update employee';
      }
    });
  }


  openEditEmployee(emp: any) {
    this.isEditMode = true;

    this.EmployeeObj = {
      ...emp,
      departmentId: Number(emp.departmentId),
      doj: this.formatDateForInput(emp.doj),
      salaryDate: this.formatDateForInput(emp.salaryDate)
    };

    this.isModalOpen = true;
  }


  deleteEmployee(id: number) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    this.clearMessages();

    this.employeeService.delete(id)
      .subscribe({
        next: () => {
          this.successMessage = 'Employee deleted successfully';
          this.getAllEmployees();
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'Failed to delete employee';
        }
      });
  }


  onSearch(): void {    //filtering the employee list based on search text
    const text = this.searchText.toLowerCase().trim();

    if (!text) {
      this.filteredEmployeeList = this.EmployeeList;
      return;
    }

    this.filteredEmployeeList = this.EmployeeList.filter(emp =>
      emp.firstName.toLowerCase().includes(text) ||
      emp.lastName.toLowerCase().includes(text) ||
      emp.email.toLowerCase().includes(text)
    );

    this.currentPage = 1;
    this.applyPagination();

  }


  sortBy(field: string, type: 'string' | 'number' | 'date' = 'string'): void {
    // Toggle sort direction
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortField = field;

    this.filteredEmployeeList.sort((a: any, b: any) => {

      let valueA = a[field];
      let valueB = b[field];

      // Handle dates
      if (type === 'date') {
        valueA = new Date(valueA).getTime();
        valueB = new Date(valueB).getTime();
      }

      // Handle strings
      if (type === 'string') {
        valueA = valueA?.toLowerCase() || '';
        valueB = valueB?.toLowerCase() || '';
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    this.currentPage = 1;
    this.applyPagination();
  }


  applyPagination(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.totalPages = Math.ceil(this.filteredEmployeeList.length / this.pageSize);
    this.pagedEmployeeList = this.filteredEmployeeList.slice(startIndex, endIndex);

    this.cdr.detectChanges();
  }


  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyPagination();
  }


  onPageSizeChange(): void {
    this.currentPage = 1;
    this.applyPagination();
  }


  resetForm() {
    this.EmployeeObj = {
      id: 0,
      firstName: '',
      lastName: '',
      email: '',
      departmentId: 0,
      departmentName: '',
      doj: '',
      salary: 0,
      salaryDate: '',
      isActive: true
    };
  }
  //to reset the form for newly added or updated data 


}