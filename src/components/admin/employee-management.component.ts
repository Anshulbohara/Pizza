import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/models';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 fw-bold text-dark">Employee Management</h1>
          <p class="text-secondary">Manage your team members and staff</p>
        </div>
        <button (click)="showCreateForm = !showCreateForm" class="btn btn-primary">
          {{ showCreateForm ? 'Cancel' : 'Add Employee' }}
        </button>
      </div>
      <!-- Create/Edit Form -->
      <div *ngIf="showCreateForm || editingEmployee" class="card mb-4">
        <div class="card-body">
          <h3 class="h5 fw-semibold text-dark mb-3">
            {{ editingEmployee ? 'Edit Employee' : 'Add New Employee' }}
          </h3>
          <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()">
            <div *ngIf="errorMessage" class="alert alert-danger mb-3">
              {{ errorMessage }}
            </div>
            <div *ngIf="successMessage" class="alert alert-success mb-3">
              {{ successMessage }}
            </div>
            <div class="row g-3">
              <div class="col-md-6">
                <label for="firstName" class="form-label">First Name</label>
                <input type="text" id="firstName" formControlName="firstName" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="lastName" class="form-label">Last Name</label>
                <input type="text" id="lastName" formControlName="lastName" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="email" class="form-label">Email</label>
                <input type="email" id="email" formControlName="email" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="phoneNumber" class="form-label">Phone Number</label>
                <input type="tel" id="phoneNumber" formControlName="phoneNumber" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="position" class="form-label">Position</label>
                <input type="text" id="position" formControlName="position" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="branchCode" class="form-label">Branch Code</label>
                <select id="branchCode" formControlName="branchCode" class="form-control">
                  <option value="">Select Branch</option>
                  <option value="BR001">BR001 - Downtown Branch</option>
                  <option value="BR002">BR002 - Mall Road Branch</option>
                  <option value="BR003">BR003 - Airport Branch</option>
                  <option value="BR004">BR004 - University Branch</option>
                  <option value="BR005">BR005 - Tech Park Branch</option>
                </select>
              </div>
              <div class="col-md-6">
                <label for="userName" class="form-label">Username</label>
                <input type="text" id="userName" formControlName="userName" class="form-control">
              </div>
              <div class="col-md-6">
                <label for="password" class="form-label">Password</label>
                <input type="password" id="password" formControlName="password" class="form-control">
              </div>
            </div>
            <div class="d-flex gap-2 mt-3">
              <button type="submit" [disabled]="employeeForm.invalid" class="btn btn-primary">
                {{ editingEmployee ? 'Update Employee' : 'Create Employee' }}
              </button>
              <button type="button" (click)="cancelForm()" class="btn btn-outline-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <!-- Employee List -->
      <div class="card">
        <div class="table-responsive">
          <table class="table table-striped align-middle">
            <thead class="table-light">
              <tr>
                <th>Employee</th>
                <th>Contact</th>
                <th>Branch</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let employee of employees">
                <td>
                  <div class="fw-semibold text-dark">{{ employee.firstName }} {{ employee.lastName }}</div>
                  <div class="text-muted small">ID: {{ employee.employeeId || employee.id }}</div>
                </td>
                <td>
                  <div class="text-dark">{{ employee.email }}</div>
                  <div class="text-muted small">{{ employee.phoneNumber }}</div>
                </td>
                <td>
                  <div class="text-dark">{{ employee.branchCode || 'Not Assigned' }}</div>
                  <div class="text-muted small">{{ getBranchName(employee.branchCode) }}</div>
                </td>
                <td>
                  <button (click)="editEmployee(employee)" class="btn btn-link text-primary p-0 me-2">Edit</button>
                  <button (click)="deleteEmployee(employee)" class="btn btn-link text-danger p-0">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class EmployeeManagementComponent implements OnInit {
  employees: Employee[] = [];
  employeeForm: FormGroup;
  showCreateForm = false;
  editingEmployee: Employee | null = null;
  loading = true;
  errorMessage = '';
  successMessage = '';

  constructor(
    private employeeService: EmployeeService,
    private formBuilder: FormBuilder
  ) {
    this.employeeForm = this.formBuilder.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required]],
      position: ['Employee', [Validators.required]],
      branchCode: ['', [Validators.required]],
      userName: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    console.log('EmployeeManagementComponent initialized');
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getAllEmployees().subscribe({
      next: (response) => {
        this.loading = false;
        console.log('Full employee API response:', response);
        let arr: Employee[] = [];
        if (Array.isArray(response)) {
          arr = response;
        } else if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          arr = response.data;
        } else if (response.employees && Array.isArray(response.employees) && response.employees.length > 0) {
          arr = response.employees;
        } else if (response.emp && Array.isArray(response.emp) && response.emp.length > 0) {
          arr = response.emp;
        } else if (response.ord && Array.isArray(response.ord) && response.ord.length > 0) {
          arr = response.ord;
        }
        this.employees = arr.map(e => ({
          ...e,
          firstName: e.firstName || e.fname || '',
          lastName: e.lastName || e.lname || '',
          phoneNumber: e.phoneNumber || e.phoneNo || '',
          email: e.email || '',
          position: e.position || 'Employee',
          branchCode: e.branchCode || e.branch_code || '',
          userName: e.userName || '',
          password: e.passWord || ''
        }));
        console.log('Mapped employees:', this.employees);
        console.log('Loaded employees:', this.employees);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading employees:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.employeeForm.valid) {
      const employeeData = this.employeeForm.value;
      console.log('Form data:', employeeData);
      console.log('Form validation status:', this.employeeForm.status);
      
      if (this.editingEmployee) {
        const id = this.editingEmployee.employeeId || this.editingEmployee.id;
        // Map to backend field names and preserve existing data
        const updateData: any = {
          employeeId: this.editingEmployee.employeeId,
          fname: employeeData.firstName || this.editingEmployee.firstName || this.editingEmployee.fname,
          lname: employeeData.lastName || this.editingEmployee.lastName || this.editingEmployee.lname,
          userName: employeeData.userName || this.editingEmployee.userName,
          passWord: employeeData.password || this.editingEmployee.passWord,
          email: employeeData.email || this.editingEmployee.email,
          phoneNo: employeeData.phoneNumber || this.editingEmployee.phoneNumber || this.editingEmployee.phoneNo,
          position: employeeData.position || this.editingEmployee.position,
          branchCode: employeeData.branchCode || this.editingEmployee.branchCode,
          address: employeeData.branchCode || this.editingEmployee.branchCode // Set address same as branchCode
        };
        
        console.log('Updating employee with data:', updateData);
        console.log('Employee ID being updated:', id);
        console.log('Full employee object being sent:', JSON.stringify(updateData, null, 2));
        
        this.employeeService.updateEmployee(id!, updateData).subscribe({
          next: (response) => {
            console.log('Update response:', response);
            this.successMessage = 'Employee updated successfully!';
            this.errorMessage = '';
            // Add a small delay to ensure backend processes the update
            setTimeout(() => {
              this.loadEmployees();
              this.cancelForm();
            }, 500);
          },
          error: (error) => {
            console.error('Error updating employee:', error);
            console.error('Error details:', error.error);
            console.error('Full error response:', JSON.stringify(error, null, 2));
            this.errorMessage = error.error?.message || error.message || 'Failed to update employee. Please try again.';
            this.successMessage = '';
          }
        });
      } else {
        // Map to backend field names for new employee
        const newEmployee: any = {
          fname: employeeData.firstName,
          lname: employeeData.lastName,
          userName: employeeData.userName,
          passWord: employeeData.password,
          email: employeeData.email,
          phoneNo: employeeData.phoneNumber,
          position: employeeData.position,
          branchCode: employeeData.branchCode,
          address: employeeData.branchCode // Set address same as branchCode
        };
        
        console.log('Creating employee with data:', newEmployee);
        
        this.employeeService.createEmployee(newEmployee).subscribe({
          next: (response) => {
            console.log('Create response:', response);
            this.successMessage = 'Employee created successfully!';
            this.errorMessage = '';
            this.loadEmployees();
            this.cancelForm();
          },
          error: (error) => {
            console.error('Error creating employee:', error);
            console.error('Error details:', error.error);
            this.errorMessage = error.error?.message || error.message || 'Failed to create employee. Please try again.';
            this.successMessage = '';
          }
        });
      }
    }
  }

  editEmployee(employee: Employee): void {
    this.editingEmployee = employee;
    this.showCreateForm = false;
    this.employeeForm.patchValue({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      position: employee.position || 'Employee',
      branchCode: employee.branchCode || '',
      userName: employee.userName || '',
      password: employee.passWord || '' // Assuming passWord maps to password for editing
    });
  }

  getBranchName(branchCode: string | undefined): string {
    if (!branchCode) return 'Not Assigned';
    const branchNames: { [key: string]: string } = {
      'BR001': 'Downtown Branch',
      'BR002': 'Mall Road Branch',
      'BR003': 'Airport Branch',
      'BR004': 'University Branch',
      'BR005': 'Tech Park Branch'
    };
    return branchNames[branchCode] || `${branchCode} Branch`;
  }

  deleteEmployee(employee: Employee): void {
    const id = employee.employeeId || employee.id;
    if (confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      if (id) {
        this.employeeService.deleteEmployee(id).subscribe({
          next: (response) => {
            if (response.success) {
              this.loadEmployees();
            }
          },
          error: (error) => {
            console.error('Error deleting employee:', error);
          }
        });
      }
    }
  }

  cancelForm(): void {
    this.showCreateForm = false;
    this.editingEmployee = null;
    this.employeeForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }
}