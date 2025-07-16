import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PizzaService } from '../../services/pizza.service';
import { ToppingService } from '../../services/topping.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Pizza, Topping } from '../../models/models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-order-pizza',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <h2 class="mb-4">Order Pizza</h2>
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-secondary">Loading pizzas and toppings...</p>
      </div>
      <div *ngIf="!loading">
        <div *ngIf="orderSuccess" class="alert alert-success" role="alert">
          Order placed successfully!
        </div>
        <form (ngSubmit)="orderNow()" #orderForm="ngForm">
          <div class="mb-4">
            <h4>Select Pizza</h4>
            <div *ngFor="let pizza of pizzas" class="form-check">
              <input class="form-check-input" type="radio" name="pizza" [value]="pizza" [(ngModel)]="selectedPizza" ngModel required>
              <label class="form-check-label">
                {{ pizza.name }} (₹{{ pizza.smallPrice }} / ₹{{ pizza.mediumPrice }} / ₹{{ pizza.largePrice }})
              </label>
            </div>
          </div>
          <div class="mb-4">
            <h4>Select Toppings</h4>
            <div *ngFor="let topping of toppings" class="form-check">
              <input class="form-check-input" type="checkbox" [value]="topping" (change)="toggleTopping(topping, $event)">
              <label class="form-check-label">
                {{ topping.toppingName }} (₹{{ topping.smallPrice }})
              </label>
            </div>
          </div>
          <div class="mb-4">
            <h4>Select Branch</h4>
            <select class="form-select" [(ngModel)]="selectedBranchCode" name="branchCode" required>
              <option value="" disabled selected>Select a branch</option>
              <option *ngFor="let branch of availableBranches" [value]="branch.branchCode">
                {{ branch.branchName }} ({{ branch.branchCode }})
              </option>
            </select>
          </div>
          <button type="button" class="btn btn-success" (click)="orderNow()" [disabled]="!selectedPizza || !selectedBranchCode">Order Now</button>
        </form>
      </div>
    </div>
  `
})
export class OrderPizzaComponent implements OnInit {
  pizzas: Pizza[] = [];
  toppings: Topping[] = [];
  selectedPizza: Pizza | null = null;
  selectedToppings: Topping[] = [];
  loading = true;
  allBranches: { branchCode: string; branchName: string }[] = [
    { branchCode: 'BR001', branchName: 'Downtown Branch' },
    { branchCode: 'BR002', branchName: 'Mall Road Branch' },
    { branchCode: 'BR003', branchName: 'Airport Branch' },
    { branchCode: 'BR004', branchName: 'University Branch' },
    { branchCode: 'BR005', branchName: 'Tech Park Branch' }
  ];
  availableBranches: { branchCode: string; branchName: string }[] = [];
  selectedBranchCode: string = '';
  orderSuccess = false;

  constructor(
    private pizzaService: PizzaService,
    private toppingService: ToppingService,
    private orderService: OrderService,
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loading = true;
    Promise.all([
      this.pizzaService.getAllPizzas().toPromise(),
      this.toppingService.getAllToppings().toPromise(),
      this.employeeService.getAllEmployees().toPromise()
    ]).then(([pizzaRes, toppingRes, employeeRes]) => {
      this.pizzas = (pizzaRes?.data || pizzaRes?.pizza || []);
      this.toppings = (toppingRes?.data || toppingRes?.toppings || toppingRes?.top || []);
      const employees = (employeeRes?.data || employeeRes?.employees || employeeRes?.emp || []);
      const branchCodesWithEmployees = new Set(
        employees
          .map((e: any) => (e.branchCode || e.branch_code || '').trim().toUpperCase())
          .filter((code: string) => code)
      );
      this.availableBranches = this.allBranches.filter(branch =>
        branchCodesWithEmployees.has(branch.branchCode)
      );
      console.log('OrderPizzaComponent: Employees:', employees);
      console.log('OrderPizzaComponent: Branch codes with employees:', branchCodesWithEmployees);
      console.log('OrderPizzaComponent: Available branches:', this.availableBranches);
      this.loading = false;
    });
  }

  toggleTopping(topping: Topping, event: any): void {
    if (event.target.checked) {
      this.selectedToppings.push(topping);
    } else {
      this.selectedToppings = this.selectedToppings.filter(t => t.toppingId !== topping.toppingId);
    }
  }

  orderNow(): void {
    console.log('OrderNow called');
    if (!this.selectedPizza || !this.selectedBranchCode) return;
    this.orderSuccess = true; // Show green message immediately
    const user = this.authService.getCurrentUser();
    const order = {
      customerId: user.customerId || user.id,
      pizzaId: this.selectedPizza.pizzaId,
      toppings: this.selectedToppings.map(t => t.toppingId),
      totalPrice: this.selectedPizza.smallPrice + this.selectedToppings.reduce((sum, t) => sum + t.smallPrice, 0),
      orderStatus: 'Pending',
      deliveryDateTime: new Date(),
      branchCode: this.selectedBranchCode
    };
    console.log('Placing order:', order);
    this.orderService.createOrder(order as any).subscribe({
      next: (response) => {
        console.log('Order response:', response);
        if (response.success) {
          setTimeout(() => {
            this.router.navigate(['/orders']);
          }, 1200); // Wait 1.2s so user sees the green message
        } else {
          this.orderSuccess = false;
          alert('Order failed: ' + (response.message || 'Unknown error'));
        }
      },
      error: (error) => {
        this.orderSuccess = false;
        console.error('Order error:', error);
        alert('Failed to place order.');
      }
    });
  }
} 