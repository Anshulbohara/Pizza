import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PizzaService } from '../../services/pizza.service';
import { Pizza } from '../../models/models';

@Component({
  selector: 'app-pizza-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="card shadow-sm p-4 mx-auto" style="max-width: 500px;">
        <h2 class="mb-4">{{ isEditMode ? 'Edit Pizza' : 'Add New Pizza' }}</h2>
        
        <div *ngIf="errorMessage" class="alert alert-danger mb-3">
          {{ errorMessage }}
        </div>
        <div *ngIf="successMessage" class="alert alert-success mb-3">
          {{ successMessage }}
        </div>
        
        <form (ngSubmit)="onSubmit()" #pizzaForm="ngForm">
          <div class="mb-3">
            <label class="form-label">Name</label>
            <input class="form-control" name="name" [(ngModel)]="pizza.name" required />
          </div>
          <div class="mb-3">
            <label class="form-label">Category</label>
            <input class="form-control" name="category" [(ngModel)]="pizza.category" required />
          </div>
          <div class="mb-3">
            <label class="form-label">Small Price</label>
            <input type="number" class="form-control" name="smallPrice" [(ngModel)]="pizza.smallPrice" required />
          </div>
          <div class="mb-3">
            <label class="form-label">Medium Price</label>
            <input type="number" class="form-control" name="mediumPrice" [(ngModel)]="pizza.mediumPrice" required />
          </div>
          <div class="mb-3">
            <label class="form-label">Large Price</label>
            <input type="number" class="form-control" name="largePrice" [(ngModel)]="pizza.largePrice" required />
          </div>
          <div class="mb-3">
            <label class="form-label">Image URL</label>
            <input class="form-control" name="imageUrl" [(ngModel)]="pizza.imageUrl" />
          </div>
          <button class="btn btn-primary w-100" [disabled]="loading">
            {{ loading ? 'Saving...' : 'Save' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class PizzaFormComponent implements OnInit {
  pizza: Pizza = {
    name: '',
    category: '',
    smallPrice: 0,
    mediumPrice: 0,
    largePrice: 0,
    imageUrl: ''
  };
  isEditMode = false;
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private pizzaService: PizzaService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const pizzaId = this.route.snapshot.paramMap.get('pizzaId');
    if (pizzaId) {
      this.isEditMode = true;
      this.loading = true;
      this.pizzaService.getPizzaById(+pizzaId).subscribe({
        next: (response) => {
          console.log('Edit pizza response:', response); // Debug log
          console.log('Full response data:', JSON.stringify(response, null, 2));
          if (response.success && response.pizza) {
            this.pizza = response.pizza;
          } else if (response.success && response.data) {
            this.pizza = response.data;
          } else if (response.success && (response as any).pizzas) {
            this.pizza = (response as any).pizzas;
          }
          console.log('Loaded pizza data:', this.pizza);
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading pizza:', error);
          this.loading = false;
        }
      });
    }
  }

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    console.log('[PizzaForm] onSubmit called. isEditMode:', this.isEditMode, 'pizza:', this.pizza);
    
    if (this.isEditMode && this.pizza.pizzaId) {
      // Map to backend field names and preserve existing data (like employee update)
      const updateData: any = {
        pizzaId: this.pizza.pizzaId,
        name: this.pizza.name,
        category: this.pizza.category,
        smallPrice: Number(this.pizza.smallPrice),
        mediumPrice: Number(this.pizza.mediumPrice),
        largePrice: Number(this.pizza.largePrice),
        imageUrl: this.pizza.imageUrl || ''
      };
      
      console.log('[PizzaForm] Updating pizza with data:', updateData);
      this.pizzaService.updatePizza(this.pizza.pizzaId, updateData).subscribe({
        next: (response) => {
          console.log('[PizzaForm] Update response:', response);
          this.loading = false;
          if (response && response.success) {
            this.successMessage = 'Pizza updated successfully!';
            this.errorMessage = '';
            console.log('[PizzaForm] Success message set. Navigating in 1.2s...');
            // Show message, then navigate after a short delay
            setTimeout(() => {
              console.log('[PizzaForm] Navigating to /admin/pizzas after update.');
              this.router.navigate(['/admin/pizzas']);
            }, 1200);
          } else {
            console.error('[PizzaForm] Update failed - response is null or not successful');
            this.errorMessage = 'Failed to update pizza. Please try again.';
            this.successMessage = '';
          }
        },
        error: (error) => {
          console.error('[PizzaForm] Error updating pizza:', error);
          this.errorMessage = error.error?.message || error.message || 'Failed to update pizza. Please try again.';
          this.successMessage = '';
          this.loading = false;
        }
      });
    } else {
      // Map to backend field names if needed
      const createData: any = {
        name: this.pizza.name,
        category: this.pizza.category,
        smallPrice: this.pizza.smallPrice,
        mediumPrice: this.pizza.mediumPrice,
        largePrice: this.pizza.largePrice,
        imageUrl: this.pizza.imageUrl || ''
      };
      
      console.log('[PizzaForm] Creating pizza with data:', createData);
      this.pizzaService.createPizza(createData).subscribe({
        next: (response) => {
          console.log('[PizzaForm] Create response:', response);
          this.loading = false;
          // Accept any non-error response as success, since backend does not return 'success'
          const pizzaObj = response?.pizza || response?.data || response;
          const hasPizzaId = pizzaObj && typeof pizzaObj === 'object' && 'pizzaId' in pizzaObj;
          const hasName = pizzaObj && typeof pizzaObj === 'object' && 'name' in pizzaObj;
          if (hasPizzaId || hasName) {
            this.successMessage = 'Pizza created successfully!';
            this.errorMessage = '';
            console.log('[PizzaForm] Success message set. Navigating in 1.2s...');
            setTimeout(() => {
              console.log('[PizzaForm] Navigating to /admin/pizzas after create.');
              this.router.navigate(['/admin/pizzas']);
            }, 1200);
          } else {
            console.error('[PizzaForm] Create failed - unexpected response:', response);
            this.errorMessage = 'Failed to create pizza. Please try again.';
            this.successMessage = '';
          }
        },
        error: (error) => {
          console.error('[PizzaForm] Error creating pizza:', error);
          this.loading = false;
          this.errorMessage = error.error?.message || error.message || 'Failed to create pizza. Please try again.';
          this.successMessage = '';
        }
      });
    }
  }

} 