import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToppingService } from '../../services/topping.service';
import { Topping } from '../../models/models';

@Component({
  selector: 'app-topping-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 fw-bold text-dark">Topping Management</h1>
          <p class="text-secondary">Manage pizza toppings and their pricing</p>
        </div>
        <button (click)="showCreateForm = !showCreateForm" class="btn btn-primary">
          {{ showCreateForm ? 'Cancel' : 'Add Topping' }}
        </button>
      </div>
      <!-- Error/Success Messages -->
      <div *ngIf="errorMessage" class="alert alert-danger mb-3">{{ errorMessage }}</div>
      <div *ngIf="successMessage" class="alert alert-success mb-3">{{ successMessage }}</div>
      <!-- Loading Indicator -->
      <div *ngIf="loading" class="text-center py-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-2 text-muted">Loading toppings...</p>
      </div>
      <!-- Create/Edit Form -->
      <div *ngIf="showCreateForm || editingTopping" class="card mb-4">
        <div class="card-body">
          <h3 class="h5 fw-semibold text-dark mb-3">
            {{ editingTopping ? 'Edit Topping' : 'Add New Topping' }}
          </h3>
          <form [formGroup]="toppingForm" (ngSubmit)="onSubmit()">
            <div class="row g-3">
              <div class="col-md-6">
                <label for="toppingName" class="form-label">Topping Name</label>
                <input type="text" id="toppingName" formControlName="toppingName" class="form-control" placeholder="e.g., Pepperoni">
              </div>
              <div class="col-md-4">
                <label for="smallPrice" class="form-label">Small Price (₹)</label>
                <input type="number" id="smallPrice" formControlName="smallPrice" min="0" step="0.01" class="form-control" placeholder="0.00">
              </div>
              <div class="col-md-4">
                <label for="mediumPrice" class="form-label">Medium Price (₹)</label>
                <input type="number" id="mediumPrice" formControlName="mediumPrice" min="0" step="0.01" class="form-control" placeholder="0.00">
              </div>
              <div class="col-md-4">
                <label for="largePrice" class="form-label">Large Price (₹)</label>
                <input type="number" id="largePrice" formControlName="largePrice" min="0" step="0.01" class="form-control" placeholder="0.00">
              </div>
              <div class="col-12">
                <label for="description" class="form-label">Description</label>
                <textarea id="description" formControlName="description" rows="3" class="form-control" placeholder="Brief description of the topping"></textarea>
              </div>
              <div class="col-12">
                <label for="imageUrl" class="form-label">Image URL</label>
                <input type="url" id="imageUrl" formControlName="imageUrl" class="form-control" placeholder="https://example.com/image.jpg">
              </div>
            </div>
            <div class="d-flex gap-2 mt-3">
              <button type="submit" [disabled]="toppingForm.invalid || loading" class="btn btn-primary">
                <span *ngIf="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ editingTopping ? 'Update Topping' : 'Create Topping' }}
              </button>
              <button type="button" (click)="cancelForm()" class="btn btn-outline-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <!-- Topping Grid -->
      <div *ngIf="!loading" class="row g-4">
        <div *ngFor="let topping of toppings" class="col-12 col-md-6 col-lg-4">
          <div class="card h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h3 class="h5 fw-semibold text-dark mb-1">{{ topping.toppingName }}</h3>
                  <div class="mb-1">ID: {{ topping.toppingId }}</div>
                  <div class="mb-1">Small: ₹{{ topping.smallPrice }}</div>
                  <div class="mb-1">Medium: ₹{{ topping.mediumPrice }}</div>
                  <div class="mb-1">Large: ₹{{ topping.largePrice }}</div>
                  <div class="mb-1" *ngIf="topping.description">Description: {{ topping.description }}</div>
                  <div class="mb-1" *ngIf="topping.imageUrl">Image: <a [href]="topping.imageUrl" target="_blank">View</a></div>
                </div>
              </div>
              <div class="d-flex gap-2">
                <button (click)="editTopping(topping)" class="btn btn-outline-primary flex-fill">Edit</button>
                <button (click)="deleteTopping(topping)" class="btn btn-outline-danger flex-fill">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div *ngIf="!loading && toppings.length === 0" class="text-center py-5">
        <div class="text-muted display-1 mb-3">🧄</div>
        <h3 class="h5 fw-semibold text-dark mb-2">No toppings available</h3>
        <p class="text-secondary">Add some delicious toppings to get started!</p>
      </div>
    </div>
  `
})
export class ToppingManagementComponent implements OnInit {
  toppings: Topping[] = [];
  toppingForm: FormGroup;
  showCreateForm = false;
  editingTopping: Topping | null = null;
  loading = true;
  errorMessage = '';
  successMessage = '';

  constructor(
    private toppingService: ToppingService,
    private formBuilder: FormBuilder
  ) {
    this.toppingForm = this.formBuilder.group({
      toppingName: ['', [Validators.required]],
      smallPrice: [0, [Validators.required, Validators.min(0)]],
      mediumPrice: [0, [Validators.required, Validators.min(0)]],
      largePrice: [0, [Validators.required, Validators.min(0)]],
      description: [''],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    this.loadToppings();
  }

  // Helper method to detect successful responses
  private isSuccessResponse(response: any): boolean {
    if (!response) return false;
    
    // Check for explicit success indicators
    if (response.success === true) return true;
    if (response.success === false) return false;
    
    // Check for error indicators
    if (response.errors && response.errors.length > 0) return false;
    if (response.error) return false;
    
    // Check for success messages
    if (response.message && (
      response.message.toLowerCase().includes('success') ||
      response.message.toLowerCase().includes('created') ||
      response.message.toLowerCase().includes('updated') ||
      response.message.toLowerCase().includes('saved')
    )) return true;
    
    // Check for data presence (indicates success)
    if (response.data) return true;
    
    // Check for specific topping data
    if (response.toppingId || response.id) return true;
    
    // If we get here and no explicit error, assume success
    return true;
  }

  loadToppings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.toppingService.getAllToppings().subscribe({
      next: (response) => {
        this.loading = false;
        console.log('Full topping API response:', response);
        let arr: Topping[] = [];
        
        // Handle different response formats
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          arr = response.data;
        } else if (response.toppings && Array.isArray(response.toppings) && response.toppings.length > 0) {
          arr = response.toppings;
        } else if (response.top && Array.isArray(response.top) && response.top.length > 0) {
          arr = response.top;
        } else if (response.ord && Array.isArray(response.ord) && response.ord.length > 0) {
          arr = response.ord;
        } else if (Array.isArray(response)) {
          arr = response;
        }
        
        this.toppings = arr;
        console.log('Loaded toppings:', this.toppings);
        
        if (this.toppings.length === 0) {
          console.log('No toppings found in response');
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading toppings:', error);
        this.errorMessage = error.error?.message || error.message || 'Failed to load toppings.';
        this.toppings = [];
      }
    });
  }

  onSubmit(): void {
    if (this.toppingForm.valid) {
      const formData = this.toppingForm.value;
      this.errorMessage = '';
      this.successMessage = '';
      
      if (this.editingTopping) {
        // Update existing topping
        const id = this.editingTopping.toppingId || this.editingTopping.id;
        const toppingData = {
          toppingId: id, // Ensure ID is included in payload
          toppingName: formData.toppingName,
          smallPrice: formData.smallPrice,
          mediumPrice: formData.mediumPrice,
          largePrice: formData.largePrice,
          description: formData.description,
          imageUrl: formData.imageUrl,
          isAvailable: true,
          isVegetarian: false
        };
        console.log('Updating topping with ID:', id, 'Payload:', toppingData);
        this.toppingService.updateTopping(id!, toppingData).subscribe({
          next: (response) => {
            console.log('Update response:', response);
            // Use helper method for better success detection
            if (this.isSuccessResponse(response)) {
              this.successMessage = 'Topping updated successfully!';
              this.errorMessage = '';
              // Add a small delay to ensure backend processes the update
              setTimeout(() => {
                this.loadToppings();
                this.cancelForm();
              }, 500);
            } else {
              this.errorMessage = response.message || 'Failed to update topping.';
              this.successMessage = '';
            }
          },
          error: (error) => {
            console.error('Update error:', error);
            this.errorMessage = error.error?.message || error.message || 'Failed to update topping.';
            this.successMessage = '';
          }
        });
      } else {
        // Create new topping
        const toppingData = {
          toppingName: formData.toppingName,
          smallPrice: formData.smallPrice,
          mediumPrice: formData.mediumPrice,
          largePrice: formData.largePrice,
          description: formData.description,
          imageUrl: formData.imageUrl,
          isAvailable: true,
          isVegetarian: false
        };
        console.log('Creating topping with payload:', toppingData);
        this.toppingService.createTopping(toppingData).subscribe({
          next: (response) => {
            console.log('Create response:', response);
            // Use helper method for better success detection
            if (this.isSuccessResponse(response)) {
              this.successMessage = 'Topping created successfully!';
              this.errorMessage = '';
              this.loadToppings();
              this.cancelForm();
            } else {
              this.errorMessage = response.message || 'Failed to create topping.';
              this.successMessage = '';
            }
          },
          error: (error) => {
            console.error('Create error:', error);
            this.errorMessage = error.error?.message || error.message || 'Failed to create topping.';
            this.successMessage = '';
          }
        });
      }
    }
  }

  editTopping(topping: Topping): void {
    this.editingTopping = topping;
    this.showCreateForm = false;
    this.toppingForm.patchValue({
      toppingName: topping.toppingName || topping.name || '',
      smallPrice: topping.smallPrice || 0,
      mediumPrice: topping.mediumPrice || 0,
      largePrice: topping.largePrice || 0,
      description: topping.description || '',
      imageUrl: topping.imageUrl || ''
    });
    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteTopping(topping: Topping): void {
    if (confirm(`Are you sure you want to delete ${topping.toppingName || topping.name}?`)) {
      const id = topping.toppingId || topping.id;
      if (id) {
        console.log('Deleting topping with ID:', id);
        this.toppingService.deleteTopping(id).subscribe({
          next: (response) => {
            console.log('Delete response:', response);
            if (response.success || response.data) {
              this.successMessage = 'Topping deleted successfully!';
              this.errorMessage = '';
              // Refresh the list immediately
              this.loadToppings();
            } else {
              this.errorMessage = response.message || 'Failed to delete topping.';
              this.successMessage = '';
            }
          },
          error: (error) => {
            console.error('Delete error:', error);
            this.errorMessage = error.error?.message || error.message || 'Failed to delete topping.';
            this.successMessage = '';
          }
        });
      } else {
        this.errorMessage = 'Invalid topping ID for deletion.';
        this.successMessage = '';
      }
    }
  }

  cancelForm(): void {
    this.showCreateForm = false;
    this.editingTopping = null;
    this.toppingForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }
}