import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../services/department';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department.html',
  styleUrls: ['./department.css']
})
export class DepartmentComponent implements OnInit {

  private cdr = inject(ChangeDetectorRef);
  private departmentService = inject(DepartmentService);

  // UI state
  showForm = false;
  isEditMode = false;

  // Search / sort / paging
  searchText = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage = 1;
  pageSize = 5;
  totalPages = 0;

  // Data
  departmentList: any[] = [];
  filteredDepartmentList: any[] = [];
  pagedDepartmentList: any[] = [];

  departmentobj = {
    id: 0,
    name: '',
    active: true
  };

  ngOnInit(): void {
    this.loadDepartments();
  }

  //  INITIAL LOAD (CRITICAL detectChanges)
  loadDepartments(): void {
    this.departmentService.getAll().subscribe(res => {
      this.departmentList = res;
      this.filteredDepartmentList = [...res];
      this.currentPage = 1;

      this.applyPagination();
      this.cdr.detectChanges(); 
    });
  }

  // ADD
  onAddDepartment(): void {
    this.resetForm();
    this.isEditMode = false;
    this.showForm = true;
    this.cdr.detectChanges(); 
  }

  //  EDIT
  onEditDept(dept: any): void {
    this.departmentobj = { ...dept };
    this.isEditMode = true;
    this.showForm = true;
    this.cdr.detectChanges(); 
  }

  //  SAVE / UPDATE
  onSaveDept(): void {
    if (!this.departmentobj.name?.trim()) return;

    const request$ = this.isEditMode
      ? this.departmentService.update(this.departmentobj.id, this.departmentobj)
      : this.departmentService.add(this.departmentobj);

    request$.subscribe(() => {
      this.loadDepartments();
      this.closeForm();
      this.cdr.detectChanges(); 
    });
  }

  //  DELETE
  onDeleteDept(id: number): void {
    if (!confirm('Are you sure you want to delete this department?')) return;

    this.departmentService.delete(id).subscribe(() => {
      this.loadDepartments();
      this.cdr.detectChanges(); 
    });
  }

  //  CANCEL
  onCancel(): void {
    this.closeForm();
  }

  //  SEARCH
  onSearchDepartment(): void {
    const text = this.searchText.toLowerCase().trim();

    this.filteredDepartmentList = !text
      ? [...this.departmentList]
      : this.departmentList.filter(d =>
          d.name.toLowerCase().includes(text)
        );

    this.currentPage = 1;
    this.applyPagination();
    this.cdr.detectChanges(); 
  }

  //  SORT
  sortByDepartmentName(): void {
    this.sortDirection =
      this.sortDirection === 'asc' ? 'desc' : 'asc';

    this.filteredDepartmentList.sort((a, b) =>
      this.sortDirection === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );

    this.applyPagination();
    this.cdr.detectChanges(); 
  }

  //  PAGINATION
  applyPagination(): void {
    this.totalPages = Math.ceil(
      this.filteredDepartmentList.length / this.pageSize
    );

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedDepartmentList =
      this.filteredDepartmentList.slice(start, end);

    this.cdr.detectChanges(); 
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.applyPagination();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyPagination();
  }

  private resetForm(): void {
    this.departmentobj = { id: 0, name: '', active: true };
    this.isEditMode = false;
  }

  private closeForm(): void {
    this.showForm = false;
    this.resetForm();
    this.cdr.detectChanges(); 
  }

  
onClearForm(): void {
  this.departmentobj = {
    id: this.isEditMode ? this.departmentobj.id : 0,
    name: '',
    active: true
  };

  this.cdr.detectChanges();
}

}