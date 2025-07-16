import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { PizzaService } from '../../services/pizza.service';
import { AuthService } from '../../services/auth.service';
import { Pizza } from '../../models/models';
import { FormsModule } from '@angular/forms';
import { ToppingService } from '../../services/topping.service';
import { OrderService } from '../../services/order.service';
import { EmployeeService } from '../../services/employee.service';
@Component({
  selector: 'app-pizza-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="pizza-list-container">
      <div class="container-material">
        <div class="page-header">
          <div *ngIf="errorMessage" class="alert alert-danger mb-3">
            {{ errorMessage }}
          </div>
          <div *ngIf="successMessage" class="alert alert-success mb-3">
            {{ successMessage }}
          </div>
          <div class="header-content">
            <div class="header-text">
              <h1 class="page-title">Our Delicious Pizzas</h1>
              <p class="page-subtitle">Choose from our handcrafted selection of premium pizzas</p>
            </div>
            <div class="header-actions">
              <button *ngIf="authService.isAdmin()" 
                      routerLink="/admin/pizzas/create"
                      class="btn-material btn-material-primary">
                <i class="btn-icon">➕</i>
                Add New Pizza
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="loading" class="loading-container">
          <div class="spinner-material"></div>
          <p class="loading-text">Loading delicious pizzas...</p>
        </div>

        <div *ngIf="!loading && pizzas.length > 0" class="pizzas-grid">
          <div *ngFor="let pizza of pizzas" class="pizza-card material-card">
            <div class="pizza-image-container">
              <img [src]="pizza.imageUrl || 'https://images.pexels.com/photos/845798/pexels-photo-845798.jpeg?auto=compress&cs=tinysrgb&w=800'" 
                   [alt]="pizza.name"
                   class="pizza-image" />
            </div>
            <div class="pizza-content">
              <div class="pizza-header mb-2">
                <h3 class="pizza-title mb-2">{{ pizza.name }}</h3>
                <div class="pizza-row align-items-center mb-2">
                  <div class="pizza-size-select custom-dropdown me-3">
                    <label for="size-{{pizza.pizzaId}}" class="me-2 fw-semibold">Size:</label>
                    <div class="dropdown-wrapper">
                      <select id="size-{{pizza.pizzaId}}" [(ngModel)]="pizza.selectedSize" name="size-{{pizza.pizzaId}}" (change)="onSizeChange(pizza)">
                        <option value="Small">Small</option>
                        <option value="Medium">Medium</option>
                        <option value="Large">Large</option>
                      </select>
                      <span class="dropdown-arrow">▼</span>
                    </div>
                  </div>
                  <div class="pizza-price ms-auto">
                    <span class="price-amount display-5 fw-bold text-primary">{{ getSelectedPrice(pizza) }}₹</span>
                    <span class="price-label ms-1 text-secondary">{{ pizza.selectedSize }}</span>
                  </div>
                </div>
              </div>
              <div class="pizza-actions d-flex gap-2 mt-3">
                <button *ngIf="authService.isCustomer()" 
                        (click)="openOrderPopup(pizza)"
                        class="btn-material btn-material-primary order-btn">
                  <i class="btn-icon">🛒</i>
                  Order Now
                </button>
                <button *ngIf="authService.isAdmin()" 
                        [routerLink]="['/admin/pizzas/edit', pizza.pizzaId]"
                        class="btn-material btn-material-outline edit-btn">
                  <i class="btn-icon">✏️</i>
                  Edit
                </button>
                <button *ngIf="authService.isAdmin()" 
                        (click)="deletePizza(pizza)"
                        class="btn-material btn-material-danger delete-btn">
                  <i class="btn-icon">🗑️</i>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
        <!-- Order Modal Popup -->
        <div class="modal-backdrop" *ngIf="showOrderModal" (click)="closeOrderPopup()"></div>
        <div class="order-modal" *ngIf="showOrderModal">
          <div class="order-modal-content">
            <h3>Order {{ selectedPizza?.name }}</h3>
            <form (ngSubmit)="confirmOrder()" #orderForm="ngForm">
              <div class="mb-3">
                <label>Size:</label>
                <select [(ngModel)]="orderSize" name="orderSize" class="form-control custom-dropdown" (change)="onOrderSizeChange()">
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                </select>
              </div>
              <div class="mb-3">
                <label>Quantity:</label>
                <input type="number" min="1" [(ngModel)]="orderQuantity" name="orderQuantity" class="form-control" required (change)="onQuantityChange()" />
              </div>
              <div class="mb-3">
                <label>Select Branch/Location:</label>
                <select [(ngModel)]="selectedBranchCode" name="selectedBranchCode" class="form-control custom-dropdown" (change)="onBranchChange(selectedBranchCode)" required>
                  <option value="">-- Select a branch --</option>
                  <option *ngFor="let branch of availableBranches" [value]="branch.branchCode">
                    {{ branch.branchName }} ({{ branch.branchCode }})
                  </option>
                </select>
              </div>
              <div class="mb-3" *ngIf="selectedBranchCode">
                <label>Delivery Charge:</label>
                <div class="delivery-info">
                  <span class="delivery-charge">₹{{ getDeliveryCharge() }}</span>
                  <span class="delivery-note">({{ getSelectedBranchName() }})</span>
                </div>
              </div>
              <div class="mb-3">
                <label>Toppings:</label>
                <div class="topping-list">
                  <div *ngFor="let topping of availableToppings">
                    <input type="checkbox" [value]="topping.toppingId" [(ngModel)]="topping.selected" name="topping-{{topping.toppingId}}" (change)="onToppingChange()" />
                    {{ topping.toppingName }} (₹{{ getToppingPrice(topping) }})
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <div class="price-breakdown">
                  <div class="price-row">
                    <span>Base Price:</span>
                    <span>₹{{ getBasePrice() }}</span>
                  </div>
                  <div class="price-row" *ngIf="getToppingsPrice() > 0">
                    <span>Toppings:</span>
                    <span>₹{{ getToppingsPrice() }}</span>
                  </div>
                  <div class="price-row" *ngIf="selectedBranchCode">
                    <span>Delivery Charge:</span>
                    <span>₹{{ getDeliveryCharge() }}</span>
                  </div>
                  <div class="price-row total-row">
                    <strong>Total:</strong>
                    <strong>₹{{ getOrderTotal() }}</strong>
                  </div>
                </div>
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-success" [disabled]="!isOrderReady">Confirm Order</button>
                <button type="button" class="btn btn-outline-secondary" (click)="closeOrderPopup()">Cancel</button>
              </div>
            </form>
          </div>
        </div>

        <div *ngIf="!loading && pizzas.length === 0" class="empty-state">
          <div class="empty-icon">🍕</div>
          <h3 class="empty-title">No Pizzas Available</h3>
          <p class="empty-description">Check back later for delicious pizza options!</p>
          <button *ngIf="authService.isAdmin()" 
                  routerLink="/admin/pizzas/create"
                  class="btn-material btn-material-primary">
            <i class="btn-icon">➕</i>
            Add First Pizza
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pizza-list-container {
      padding: 2rem 0;
      min-height: 100vh;
    }
    
    .page-header {
      margin-bottom: 3rem;
    }
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 2rem;
    }
    
    .header-text {
      flex: 1;
    }
    
    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    
    .page-subtitle {
      font-size: 1.125rem;
      color: var(--text-secondary);
      margin-bottom: 0;
    }
    
    .header-actions {
      flex-shrink: 0;
    }
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 0;
    }
    
    .loading-text {
      margin-top: 1rem;
      color: var(--text-secondary);
      font-weight: 500;
    }
    
    .pizzas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
    }
    
    .pizza-card {
      overflow: hidden;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .pizza-image-container {
      position: relative;
      height: 250px;
      overflow: hidden;
    }
    
    .pizza-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }
    
    .pizza-card:hover .pizza-image {
      transform: scale(1.05);
    }
    
    .pizza-overlay {
      position: absolute;
      top: 1rem;
      right: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .pizza-badges {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .badge-material {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.5rem 0.75rem;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 12px;
      color: white;
      backdrop-filter: blur(10px);
      background: rgba(0, 0, 0, 0.7);
    }
    
    .badge-icon {
      font-size: 0.875rem;
    }
    
    .pizza-content {
      padding: 1.5rem;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    .pizza-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    
    .pizza-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
      flex: 1;
    }
    
    .pizza-price {
      text-align: right;
      flex-shrink: 0;
    }
    
    .price-amount {
      display: block;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
    }
    
    .price-label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-weight: 500;
    }
    
    .pizza-description {
      color: var(--text-secondary);
      margin-bottom: 1.5rem;
      line-height: 1.5;
      flex: 1;
    }
    
    .pizza-details {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
    
    .detail-icon {
      font-size: 1rem;
    }
    
    .detail-text {
      font-weight: 500;
    }
    
    .pizza-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: auto;
    }
    
    .pizza-actions .btn-material {
      flex: 1;
      justify-content: center;
    }
    
    .btn-material-danger {
      background: var(--danger-color);
      color: white;
    }
    
    .btn-material-danger:hover {
      background: #d32f2f;
      color: white;
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(244, 67, 54, 0.3);
    }
    
    .empty-state {
      text-align: center;
      padding: 4rem 0;
    }
    
    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }
    
    .empty-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    
    .empty-description {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1rem;
      }
      
      .page-title {
        font-size: 2rem;
      }
      
      .pizzas-grid {
        grid-template-columns: 1fr;
      }
      
      .pizza-actions {
        flex-direction: column;
      }
      
      .pizza-details {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
    .custom-dropdown select, select.custom-dropdown {
      padding: 0.5rem 2.2rem 0.5rem 0.75rem;
      border-radius: 8px;
      border: 1.5px solid #bfc9d1;
      background: #fff;
      font-size: 1rem;
      font-weight: 500;
      color: #333;
      transition: border 0.2s;
      outline: none;
      min-width: 120px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
      appearance: none;
    }
    .custom-dropdown select:focus, select.custom-dropdown:focus {
      border-color: var(--primary-color, #007bff);
      background: #f5faff;
    }
    .dropdown-arrow {
      position: absolute;
      right: 0.9rem;
      pointer-events: none;
      font-size: 1rem;
      color: #888;
      top: 50%;
      transform: translateY(-50%);
    }
    .pizza-price {
      display: flex;
      align-items: baseline;
      gap: 0.25rem;
    }
    .price-amount {
      font-size: 2rem;
      font-weight: 700;
      color: var(--primary-color, #007bff);
      letter-spacing: 1px;
    }
    .price-label {
      font-size: 1rem;
      color: #888;
      font-weight: 500;
    }
    .pizza-actions .btn-material {
      flex: 1 1 0;
      min-width: 100px;
      font-size: 1rem;
      padding: 0.6rem 0.5rem;
      border-radius: 8px;
      transition: box-shadow 0.2s, background 0.2s, color 0.2s;
      font-weight: 600;
    }
    .order-btn {
      background: linear-gradient(90deg, #ffb347 0%, #ffcc33 100%);
      color: #222;
      border: none;
      box-shadow: 0 2px 8px rgba(255, 204, 51, 0.15);
    }
    .order-btn:hover {
      background: linear-gradient(90deg, #ffcc33 0%, #ffb347 100%);
      color: #111;
      box-shadow: 0 4px 16px rgba(255, 204, 51, 0.18);
    }
    .edit-btn {
      border: 1.5px solid #007bff;
      color: #007bff;
      background: #fff;
    }
    .edit-btn:hover {
      background: #eaf4ff;
      color: #0056b3;
      border-color: #0056b3;
    }
    .delete-btn {
      border: 1.5px solid #e53935;
      color: #fff;
      background: #e53935;
    }
    .delete-btn:hover {
      background: #b71c1c;
      color: #fff;
      border-color: #b71c1c;
    }
    @media (max-width: 600px) {
      .pizza-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
      .pizza-actions .btn-material {
        min-width: 80px;
        font-size: 0.95rem;
        padding: 0.5rem 0.3rem;
      }
      .pizza-title {
        font-size: 1.15rem;
      }
      .price-amount {
        font-size: 1.2rem;
      }
    }
    .order-modal {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25);
      z-index: 1051;
      min-width: 350px;
      max-width: 95vw;
      padding: 2rem 1.5rem;
      animation: fadeIn 0.2s;
    }
    .order-modal-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.3);
      z-index: 1050;
      animation: fadeIn 0.2s;
    }
    .topping-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.5rem;
      margin-top: 0.5rem;
    }
    .delivery-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }
    .delivery-charge {
      font-weight: bold;
      color: #dc3545;
      font-size: 1.1rem;
    }
    .delivery-note {
      color: #6c757d;
      font-size: 0.9rem;
    }
    .price-breakdown {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid #e9ecef;
    }
    .price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.25rem 0;
    }
    .total-row {
      border-top: 2px solid #dee2e6;
      margin-top: 0.5rem;
      padding-top: 0.5rem;
      font-size: 1.1rem;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class PizzaListComponent implements OnInit {
  pizzas: any[] = [];
  loading = true;
  errorMessage = '';
  successMessage = '';
  showOrderModal = false;
  selectedPizza: any = null;
  orderSize: string = 'Small';
  orderQuantity: number = 1;
  availableToppings: any[] = [];
  availableBranches: any[] = [];
  selectedBranchCode: string = '';
  selectedEmployeeId: number | null = null;
  deliveryCharges: { [key: string]: number } = {
    'BR001': 50,
    'BR002': 70,
    'BR003': 60,
    'BR004': 80,
    'BR005': 55
  };
  branchStats: any[] = [];
  allBranches = [
    { branchCode: 'BR001', branchName: 'Downtown Branch' },
    { branchCode: 'BR002', branchName: 'Mall Road Branch' },
    { branchCode: 'BR003', branchName: 'Airport Branch' },
    { branchCode: 'BR004', branchName: 'University Branch' },
    { branchCode: 'BR005', branchName: 'Tech Park Branch' }
  ];

  constructor(
    private pizzaService: PizzaService,
    private toppingService: ToppingService,
    private orderService: OrderService,
    private employeeService: EmployeeService,
    public authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadPizzas();
  }

  loadPizzas(): void {
    this.loading = true;
    this.pizzaService.getAllPizzas().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.pizzas = response.data.map(pizza => ({
            ...pizza,
            selectedSize: 'Small',
          }));
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || error.message || 'Failed to load pizzas.';
      }
    });
  }

  getSelectedPrice(pizza: any): number {
    switch (pizza.selectedSize) {
      case 'Small': return pizza.smallPrice;
      case 'Medium': return pizza.mediumPrice;
      case 'Large': return pizza.largePrice;
      default: return pizza.smallPrice;
    }
  }

  onSizeChange(pizza: any): void {
    // This can be used for further logic if needed
  }

  loadAvailableBranches(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (response) => {
        let employees: any[] = [];
        if (Array.isArray(response)) {
          employees = response;
        } else if (response.success && response.data) {
          employees = response.data;
        } else if (response.success && response.employees) {
          employees = response.employees;
        } else if (response.success && response.emp) {
          employees = response.emp;
        }
        console.log('[OrderPizza] Employees fetched:', employees);
        // Only show branches that have at least one employee
        const branchCodesWithEmployees = new Set(
          employees
            .map((e: any) => (e.branchCode || e.branch_code || '').trim().toUpperCase())
            .filter((code: string) => code)
        );
        console.log('[OrderPizza] Branch codes with employees:', branchCodesWithEmployees);
        this.availableBranches = this.allBranches.filter(branch =>
          branchCodesWithEmployees.has(branch.branchCode)
        );
        console.log('[OrderPizza] Available branches:', this.availableBranches);
      },
      error: (error) => {
        this.availableBranches = [];
      }
    });
  }

  openOrderPopup(pizza: any): void {
    this.selectedPizza = pizza;
    this.orderSize = pizza.selectedSize || 'Small';
    this.orderQuantity = 1;
    this.selectedBranchCode = '';
    this.selectedEmployeeId = null;
    // Only show available branches for customers
    if (this.authService.isCustomer()) {
      this.loadAvailableBranches();
    } else {
      this.availableBranches = [...this.allBranches];
      if (this.authService.isAdmin() || this.authService.isEmployee()) {
        this.employeeService.getAllEmployees().subscribe({
          next: (response) => {
            const employees = response.data || response.employees || response.emp || [];
            this.processEmployeesAndBranches(employees);
          },
          error: (error) => {
            console.error('Error fetching employees:', error);
          }
        });
      }
    }
    // Fetch real toppings from backend
    this.toppingService.getAllToppings().subscribe({
      next: (response) => {
        let toppings = (response.data || response.toppings || response.top || []);
        this.availableToppings = toppings.map((t: any) => ({ ...t, selected: false }));
        this.showOrderModal = true;
      },
      error: (error) => {
        this.availableToppings = [];
        this.showOrderModal = true;
      }
    });
  }

  closeOrderPopup(): void {
    this.showOrderModal = false;
    this.selectedPizza = null;
    this.orderSize = 'Small';
    this.orderQuantity = 1;
    this.availableToppings = [];
    this.selectedBranchCode = '';
    this.selectedEmployeeId = null;
    this.availableBranches = [];
  }

  processEmployeesAndBranches(employees: any[]): void {
    // Group employees by branch code
    const branchMap = new Map<string, any[]>();
    
    employees.forEach(employee => {
      const branchCode = employee.branchCode || 'BR001'; // Default branch if not specified
      if (!branchMap.has(branchCode)) {
        branchMap.set(branchCode, []);
      }
      branchMap.get(branchCode)!.push(employee);
    });

    // Create branch list with branch names
    this.availableBranches = Array.from(branchMap.keys()).map(branchCode => ({
      branchCode,
      branchName: this.getBranchName(branchCode),
      employees: branchMap.get(branchCode) || []
    }));
  }

  getBranchName(branchCode: string): string {
    const branchNames: { [key: string]: string } = {
      'BR001': 'Downtown Branch',
      'BR002': 'Mall Road Branch',
      'BR003': 'Airport Branch',
      'BR004': 'University Branch',
      'BR005': 'Tech Park Branch'
    };
    return branchNames[branchCode] || `${branchCode} Branch`;
  }

  getToppingPrice(topping: any): number {
    switch (this.orderSize) {
      case 'Small': return topping.smallPrice;
      case 'Medium': return topping.mediumPrice;
      case 'Large': return topping.largePrice;
      default: return topping.smallPrice;
    }
  }

  getBasePrice(): number {
    if (!this.selectedPizza) return 0;
    return this.getSelectedPrice(this.selectedPizza) * this.orderQuantity;
  }

  getToppingsPrice(): number {
    return this.availableToppings.filter(t => t.selected).reduce((sum, t) => sum + (this.getToppingPrice(t) * this.orderQuantity), 0);
  }

  getDeliveryCharge(): number {
    if (!this.selectedBranchCode) return 0;
    return this.deliveryCharges[this.selectedBranchCode] || 50; // Default charge
  }

  getSelectedBranchName(): string {
    if (!this.selectedBranchCode) return '';
    return this.getBranchName(this.selectedBranchCode);
  }

  getOrderTotal(): number {
    return this.getBasePrice() + this.getToppingsPrice() + this.getDeliveryCharge();
  }

  get isOrderReady(): boolean {
    return !!(this.selectedPizza && this.selectedBranchCode && this.selectedEmployeeId);
  }

  onBranchChange(branchCode: string): void {
    this.selectedBranchCode = branchCode;
    // For customers, fetch employees for the selected branch
    if (this.authService.isCustomer() && branchCode) {
      this.employeeService.getAllEmployees().subscribe({
        next: (response) => {
          let employees: any[] = [];
          if (Array.isArray(response)) {
            employees = response;
          } else if (response.success && response.data) {
            employees = response.data;
          } else if (response.success && response.employees) {
            employees = response.employees;
          } else if (response.success && response.emp) {
            employees = response.emp;
          }
          console.log('[PizzaList] All employees fetched:', employees);
          const branchEmployees = employees.filter(emp =>
            (emp.branchCode || '').trim().toUpperCase() === branchCode.trim().toUpperCase()
          );
          console.log('[PizzaList] Employees for branch', branchCode, ':', branchEmployees);
          if (branchEmployees.length > 0) {
            this.selectedEmployeeId = branchEmployees[0].employeeId;
            console.log('[PizzaList] Assigned employeeId', this.selectedEmployeeId, 'for branch', branchCode);
          } else {
            this.selectedEmployeeId = null;
            console.log('[PizzaList] No employees found for branch', branchCode);
          }
        },
        error: (err) => {
          this.selectedEmployeeId = null;
          console.error('[PizzaList] Failed to fetch employees for branch', branchCode, err);
        }
      });
    }
    // Only check employees if the branch has an employees property (admin/employee view)
    if (this.authService.isAdmin() || this.authService.isEmployee()) {
      const selectedBranch = this.availableBranches.find(b => b.branchCode === branchCode);
      if (selectedBranch && Array.isArray(selectedBranch.employees) && selectedBranch.employees.length > 0) {
        this.selectedEmployeeId = selectedBranch.employees[0].employeeId;
      } else {
        this.selectedEmployeeId = null;
      }
    }
  }

  onOrderSizeChange(): void {
    // Trigger recalculation when size changes
  }

  onQuantityChange(): void {
    // Trigger recalculation when quantity changes
  }

  onToppingChange(): void {
    // Trigger recalculation when toppings change
  }

  confirmOrder(): void {
    console.log('selectedPizza:', this.selectedPizza);
    console.log('selectedBranchCode:', this.selectedBranchCode);
    console.log('selectedEmployeeId:', this.selectedEmployeeId);
    if (!this.selectedPizza || !this.selectedBranchCode || !this.selectedEmployeeId) {
      alert('Please select a pizza, branch, and ensure an employee is assigned before placing the order.');
      return;
    }
    const user = this.authService.getCurrentUser();
    const selectedToppingIds = this.availableToppings.filter(t => t.selected).map(t => t.toppingId);
    let employeeIdToAssign = this.selectedEmployeeId;
    // Log the full order payload
    const order = {
      customerId: user.customerId || user.id,
      employeeId: employeeIdToAssign,
      pizzaId: this.selectedPizza.pizzaId,
      quantity: this.orderQuantity,
      size: this.orderSize,
      toppings: selectedToppingIds,
      totalPrice: this.getOrderTotal(),
      deliveryCharge: this.getDeliveryCharge(),
      branchCode: this.selectedBranchCode,
      orderStatus: 'Pending',
      deliveryDateTime: new Date()
    };
    console.log('[PizzaList] Order payload being sent:', JSON.stringify(order, null, 2));
    this.orderService.createOrder(order as any).subscribe({
      next: (response) => {
        console.log('[PizzaList] Order creation response:', JSON.stringify(response, null, 2));
        let orderId = null;
        // Check for orderId in possible response shapes
        if ('order' in response && response.order && typeof response.order === 'object' && 'orderId' in response.order) {
          orderId = (response.order as any)?.orderId;
        } else if ('data' in response && response.data && typeof response.data === 'object' && 'orderId' in response.data) {
          orderId = (response.data as any)?.orderId;
        } else if ('orderId' in response) {
          orderId = (response as any)?.orderId;
        }
        if (orderId) {
          this.successMessage = `Your order is confirmed!\nOrder ID: ${orderId}\nBranch: ${this.getSelectedBranchName()}\nDelivery Charge: ₹${this.getDeliveryCharge()}\nTotal Amount: ₹${this.getOrderTotal()}`;
        } else {
          this.successMessage = 'Order placed, but could not retrieve order ID.';
        }
        this.closeOrderPopup();
        // Refresh orders if on customer dashboard/order list
        if (window.location.pathname.includes('/customer/orders') || window.location.pathname.includes('/dashboard')) {
          setTimeout(() => {
            window.location.reload();
          }, 1200);
        }
      },
      error: (error) => {
        console.error('[PizzaList] Order creation error:', error);
        alert('Failed to place order.');
        this.closeOrderPopup();
      }
    });
  }

  deletePizza(pizza: any): void {
    console.log('[PizzaList] deletePizza called for:', pizza);
    if (confirm(`Are you sure you want to delete ${pizza.name}?`)) {
      if (pizza.pizzaId) {
        this.errorMessage = '';
        this.successMessage = '';
        this.pizzaService.deletePizza(pizza.pizzaId).subscribe({
          next: (response) => {
            console.log('[PizzaList] Delete response:', response);
            // Treat null response as success
            if (response === null || (response && response.success)) {
              this.successMessage = 'Pizza deleted successfully!';
              console.log('[PizzaList] Success message set. Refreshing pizza list...');
              this.loadPizzas(); // Immediately refresh the list
              setTimeout(() => {
                this.successMessage = '';
                console.log('[PizzaList] Success message cleared after 1.5s');
              }, 1500);
            } else {
              console.error('[PizzaList] Delete failed - response:', response);
            }
          },
          error: (error) => {
            console.error('[PizzaList] Error deleting pizza:', error);
            this.errorMessage = error.error?.message || error.message || 'Failed to delete pizza. Please try again.';
            this.successMessage = '';
          }
        });
      }
    }
  }
}