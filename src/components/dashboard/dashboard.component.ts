import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { PizzaService } from '../../services/pizza.service';
import { UserRole, Order, Pizza, OrderStatus } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="container-material">
        <!-- Welcome Section -->
        <div class="welcome-section">
          <div class="welcome-content">
            <h1 class="welcome-title">
              Welcome back, {{ currentUser.fname }}!
            </h1>
            <p class="welcome-subtitle">
              <span *ngIf="authService.isCustomer()">Ready to order some delicious pizza?</span>
              <span *ngIf="authService.isEmployee()">Here's what needs your attention today.</span>
              <span *ngIf="authService.isAdmin()">Here's your business overview.</span>
            </p>
          </div>
          <div class="welcome-actions">
            <button (click)="refreshDashboard()" class="btn-material btn-material-outline refresh-btn">
              <i class="btn-icon">🔄</i>
              Refresh
            </button>
            <div class="welcome-avatar">
              <span class="avatar-text">{{ currentUser.fname?.charAt(0) }}{{ currentUser.lname?.charAt(0) }}</span>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="loading-overlay">
          <div class="loading-spinner"></div>
          <p>Loading dashboard data...</p>
        </div>

        <!-- Stats Cards -->
        <div class="stats-grid">
          <div class="stat-card material-card">
            <div class="stat-icon orders-icon">
              <i class="icon">📦</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">
                <span *ngIf="authService.isCustomer()">Your Orders</span>
                <span *ngIf="authService.isEmployee()">Pending Orders</span>
                <span *ngIf="authService.isAdmin()">Total Orders</span>
              </div>
              <div class="stat-value">{{ orderCount }}</div>
            </div>
          </div>

          <div class="stat-card material-card">
            <div class="stat-icon pizzas-icon">
              <i class="icon">🍕</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Available Pizzas</div>
              <div class="stat-value">{{ pizzaCount }}</div>
            </div>
          </div>

          <div class="stat-card material-card" *ngIf="authService.isCustomer()">
            <div class="stat-icon money-icon">
              <i class="icon">💰</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Total Spent</div>
              <div class="stat-value">\₹{{ totalSpent }}</div>
            </div>
          </div>

          <div class="stat-card material-card" *ngIf="authService.isAdmin()">
            <div class="stat-icon revenue-icon">
              <i class="icon">💰</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Total Revenue</div>
              <div class="stat-value">\₹{{ totalRevenue }}</div>
              <div class="stat-note">From Delivered Orders</div>
            </div>
          </div>

          <div class="stat-card material-card" *ngIf="authService.isAdmin()">
            <div class="stat-icon branch-icon">
              <i class="icon">🏢</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Active Branches</div>
              <div class="stat-value">{{ activeBranches }}</div>
            </div>
          </div>

          <div class="stat-card material-card">
            <div class="stat-icon popular-icon">
              <i class="icon">⭐</i>
            </div>
            <div class="stat-content">
              <div class="stat-label">
                <span *ngIf="authService.isCustomer()">Favorite</span>
                <span *ngIf="!authService.isCustomer()">Popular</span>
                Pizza
              </div>
              <div class="stat-value">{{ popularPizza || 'Margherita' }}</div>
            </div>
          </div>
        </div>

        <!-- Quick Actions and Recent Orders -->
        <div class="dashboard-content">
          <!-- Quick Actions -->
          <div class="actions-section">
            <!-- Customer Quick Actions -->
            <div *ngIf="authService.isCustomer()" class="actions-card material-card">
              <div class="card-header">
                <h3 class="card-title">
                  <i class="title-icon">⚡</i>
                  Quick Actions
                </h3>
              </div>
              <div class="card-content">
                <div class="actions-grid">
                  <button routerLink="/pizzas" class="btn-material btn-material-primary">
                    <i class="btn-icon">🍕</i>
                    Browse Pizzas
                  </button>
                  <button routerLink="/orders" class="btn-material btn-material-outline">
                    <i class="btn-icon">📋</i>
                    View My Orders
                  </button>
                </div>
              </div>
            </div>

            <!-- Employee Quick Actions -->
            <div *ngIf="authService.isEmployee()" class="actions-card material-card">
              <div class="card-header">
                <h3 class="card-title">
                  <i class="title-icon">⚡</i>
                  Quick Actions
                </h3>
              </div>
              <div class="card-content">
                <div class="actions-grid">
                  <button routerLink="/orders" class="btn-material btn-material-primary">
                    <i class="btn-icon">📋</i>
                    Manage Orders
                  </button>
                  <button routerLink="/pizzas" class="btn-material btn-material-outline">
                    <i class="btn-icon">🍕</i>
                    View Pizzas
                  </button>
                </div>
              </div>
            </div>

            <!-- Admin Quick Actions -->
            <div *ngIf="authService.isAdmin()" class="actions-card material-card">
              <div class="card-header">
                <h3 class="card-title">
                  <i class="title-icon">⚙️</i>
                  Management
                </h3>
              </div>
              <div class="card-content">
                <div class="admin-actions-grid">
                  <button routerLink="/admin/pizzas" class="btn-material btn-material-primary">
                    <i class="btn-icon">🍕</i>
                    Manage Pizzas
                  </button>
                  <button routerLink="/admin/toppings" class="btn-material btn-material-primary">
                    <i class="btn-icon">🥬</i>
                    Manage Toppings
                  </button>
                  <button routerLink="/admin/employees" class="btn-material btn-material-outline">
                    <i class="btn-icon">👨‍💼</i>
                    Manage Staff
                  </button>
                  <button routerLink="/admin/customers" class="btn-material btn-material-outline">
                    <i class="btn-icon">👥</i>
                    View Customers
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Orders -->
          <div class="orders-section">
            <div class="orders-card material-card">
              <div class="card-header">
                <h3 class="card-title">
                  <i class="title-icon">📋</i>
                  <span *ngIf="authService.isCustomer()">Recent Orders</span>
                  <span *ngIf="!authService.isCustomer()">Latest Orders</span>
                </h3>
              </div>
              <div class="card-content">
                <div class="orders-list">
                  <div *ngFor="let order of recentOrders.slice(0, 3)" 
                       class="order-item">
                    <div class="order-info">
                      <div class="order-header">
                        <h4 class="order-number">Order #{{ order.orderId }}</h4>
                        <span *ngIf="authService.isCustomer()" [class]="getUserOrderStatusClass(order.orderStatus)" class="status-badge">
                          {{ getUserOrderStatusLabel(order.orderStatus) }}
                        </span>
                        <span *ngIf="!authService.isCustomer()" [class]="getStatusClass(order.orderStatus)" class="status-badge">
                          {{ order.orderStatus }}
                        </span>
                      </div>
                      <p class="order-date">{{ order.deliveryDateTime | date:'short' }}</p>
                    </div>
                    <div class="order-amount">
                      <span class="amount">\₹{{ order.totalPrice }}</span>
                    </div>
                  </div>
                  
                  <div *ngIf="recentOrders.length === 0" class="empty-orders">
                    <i class="empty-icon">📋</i>
                    <p class="empty-text">No orders yet</p>
                  </div>
                </div>
                
                <div class="card-footer">
                  <button routerLink="/orders" 
                          class="btn-material btn-material-outline btn-sm">
                    <i class="btn-icon">👁️</i>
                    View All Orders
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Branch Statistics (Admin Only) -->
          <div *ngIf="authService.isAdmin()" class="branch-stats-section">
            <div class="branch-stats-card material-card">
              <div class="card-header">
                <h3 class="card-title">
                  <i class="title-icon">🏢</i>
                  Branch Statistics
                </h3>
              </div>
              <div class="card-content">
                <div class="branch-stats-grid">
                  <div *ngFor="let branch of branchStats" class="branch-stat-item">
                    <div class="branch-header">
                      <h4 class="branch-name">{{ branch.branchName }}</h4>
                      <span class="branch-code">{{ branch.branchCode }}</span>
                    </div>
                    <div class="branch-metrics">
                      <div class="metric">
                        <span class="metric-label">Orders:</span>
                        <span class="metric-value">{{ branch.orderCount }}</span>
                      </div>
                      <div class="metric">
                        <span class="metric-label">Revenue:</span>
                        <span class="metric-value">₹{{ branch.revenue }}</span>
                      </div>
                      <div class="metric">
                        <span class="metric-label">Employees:</span>
                        <span class="metric-value">{{ branch.employeeCount }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem 0;
      min-height: 100vh;
    }
    
    .welcome-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 3rem;
      padding: 2rem;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
      border-radius: var(--border-radius);
      color: white;
    }
    
    .welcome-content {
      flex: 1;
    }

    .welcome-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .refresh-btn {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .refresh-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.5);
    }

    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid var(--primary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .welcome-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    
    .welcome-subtitle {
      font-size: 1.125rem;
      opacity: 0.9;
      margin-bottom: 0;
    }
    
    .welcome-avatar {
      width: 80px;
      height: 80px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: 700;
      backdrop-filter: blur(10px);
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    
    .stat-card {
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .orders-icon {
      background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
    }
    
    .pizzas-icon {
      background: linear-gradient(135deg, #17a2b8, #20c997);
    }
    
    .money-icon {
      background: linear-gradient(135deg, #28a745, #20c997);
    }
    
    .revenue-icon {
      background: linear-gradient(135deg, #28a745, #20c997);
    }
    
    .popular-icon {
      background: linear-gradient(135deg, #ffc107, #fd7e14);
    }
    
    .stat-icon .icon {
      font-size: 1.5rem;
      color: white;
    }
    
    .stat-content {
      flex: 1;
    }
    
    .stat-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
      font-weight: 500;
      margin-bottom: 0.25rem;
    }
    
    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    
    .dashboard-content {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 2rem;
    }
    
    .actions-card,
    .orders-card {
      height: fit-content;
    }
    
    .card-header {
      padding: 1.5rem 1.5rem 0;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 1.5rem;
    }
    
    .card-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }
    
    .title-icon {
      font-size: 1.125rem;
    }
    
    .card-content {
      padding: 0 1.5rem 1.5rem;
    }
    
    .actions-grid {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .admin-actions-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .order-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border: 1px solid #e0e0e0;
      border-radius: var(--border-radius);
      background: #fafafa;
    }
    
    .order-info {
      flex: 1;
    }
    
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    
    .order-number {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }
    
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .order-date {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin: 0;
    }
    
    .order-amount {
      text-align: right;
    }
    
    .amount {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--primary-color);
    }
    
    .empty-orders {
      text-align: center;
      padding: 2rem;
      color: var(--text-secondary);
    }
    
    .empty-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
      display: block;
    }
    
    .empty-text {
      font-size: 1.125rem;
      margin: 0;
    }
    
    .card-footer {
      padding-top: 1.5rem;
      border-top: 1px solid #e0e0e0;
      text-align: center;
    }
    
    @media (max-width: 992px) {
      .dashboard-content {
        grid-template-columns: 1fr;
      }
      
      .welcome-section {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }
      
      .welcome-title {
        font-size: 2rem;
      }
      
      .stats-grid {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
      
      .admin-actions-grid {
        grid-template-columns: 1fr;
      }
    }
    
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .stat-card {
        flex-direction: column;
        text-align: center;
      }
    }

    /* Branch Statistics Styles */
    .branch-stats-section {
      margin-top: 2rem;
    }

    .branch-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .branch-stat-item {
      padding: 1.5rem;
      border: 1px solid #e0e0e0;
      border-radius: var(--border-radius);
      background: #fafafa;
    }

    .branch-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .branch-name {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }

    .branch-code {
      font-size: 0.875rem;
      color: var(--text-secondary);
      background: #e0e0e0;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .branch-metrics {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .metric {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .metric-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .metric-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    @media (max-width: 768px) {
      .branch-stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;
  orderCount = 0;
  pizzaCount = 0;
  totalSpent = 0;
  totalRevenue = 0;
  popularPizza = '';
  recentOrders: Order[] = [];
  activeBranches = 0;
  branchStats: any[] = [];
  isLoading = false;

  constructor(
    public authService: AuthService,
    private orderService: OrderService,
    private pizzaService: PizzaService
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    console.log(localStorage);
    console.log('Dashboard component initialized');
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    // Load pizza count
    this.pizzaService.getAllPizzas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pizzaCount = response.data.length;
        }
      }
    });

    // Load orders based on user role
    if (this.authService.isCustomer()) {
      this.loadCustomerData();
    } else {
      this.loadStaffData();
    }

    // Load branch statistics for admin
    if (this.authService.isAdmin()) {
      this.loadBranchStatistics();
    }
  }

  loadCustomerData(): void {
    const currentUser = this.authService.getCurrentUser();
    console.log('Loading customer data for user:', currentUser);
    
    // Try different possible customer ID fields
    const customerId = currentUser?.customerId || currentUser?.id;
    
    if (customerId) {
      console.log('Fetching orders for customer ID:', customerId);
      this.orderService.getCustomerOrders(customerId).subscribe({
        next: (response) => {
          console.log('Customer orders response:', response);
          let orders: Order[] = [];
          
          if (response.success && response.data) {
            orders = response.data;
          } else if (response.success && response.ord) {
            orders = response.ord;
          } else if (response.success && response.order && typeof response.order === 'object' && !Array.isArray(response.order)) {
            orders = [response.order];
          } else if (Array.isArray(response)) {
            orders = response;
          }
          
          // Map orders to ensure proper structure
          this.recentOrders = orders.map((order: any) => ({
            orderId: order.orderId || order.id || order.order_id,
            customerId: order.customerId || order.custId || order.customer_id,
            employeeId: order.employeeId || order.empId || order.employee_id,
            pizzaId: order.pizzaId || order.pizza_id,
            orderStatus: order.orderStatus || order.status,
            totalPrice: order.totalPrice || order.price || 0,
            deliveryDateTime: order.deliveryDateTime || order.date || order.delivery_date,
            deliveryCharge: order.deliveryCharge || order.delivery_charge,
            branchCode: order.branchCode || order.branch_code
          }));
          
          this.orderCount = this.recentOrders.length;
          this.totalSpent = this.recentOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
          
          console.log('Processed customer orders:', this.recentOrders);
          console.log('Order count:', this.orderCount);
          console.log('Total spent:', this.totalSpent);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading customer orders:', error);
          this.recentOrders = [];
          this.orderCount = 0;
          this.totalSpent = 0;
          this.isLoading = false;
        }
      });
    } else {
      console.error('No customer ID found for user:', currentUser);
      this.recentOrders = [];
      this.orderCount = 0;
      this.totalSpent = 0;
    }
  }

  loadStaffData(): void {
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        console.log('Staff orders response:', response);
        let orders: Order[] = [];
        
        if (response.success && response.data) {
          orders = response.data;
        } else if (response.success && response.ord) {
          orders = response.ord;
        } else if (response.success && response.order && typeof response.order === 'object' && !Array.isArray(response.order)) {
          orders = [response.order];
        } else if (Array.isArray(response)) {
          orders = response;
        }
        
        // Map orders to ensure proper structure
        this.recentOrders = orders.map((order: any) => ({
          orderId: order.orderId || order.id || order.order_id,
          customerId: order.customerId || order.custId || order.customer_id,
          employeeId: order.employeeId || order.empId || order.employee_id,
          pizzaId: order.pizzaId || order.pizza_id,
          orderStatus: order.orderStatus || order.status,
          totalPrice: order.totalPrice || order.price || 0,
          deliveryDateTime: order.deliveryDateTime || order.date || order.delivery_date,
          deliveryCharge: order.deliveryCharge || order.delivery_charge,
          branchCode: order.branchCode || order.branch_code
        }));
        
        this.orderCount = this.recentOrders.length;
        this.totalRevenue = this.recentOrders
          .filter(order => {
            const status = (order.orderStatus || '').toLowerCase();
            return status === 'delivered' || status === 'success';
          })
          .reduce((sum, order) => sum + (order.totalPrice || 0), 0);
        
                  console.log('Processed staff orders:', this.recentOrders);
          console.log('Order count:', this.orderCount);
          console.log('Total revenue:', this.totalRevenue);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading staff orders:', error);
          this.recentOrders = [];
          this.orderCount = 0;
          this.totalRevenue = 0;
          this.isLoading = false;
        }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'badge-material bg-warning';
      case 'Confirmed':
        return 'badge-material bg-primary';
      case 'Preparing':
      case 'Baking':
        return 'badge-material bg-info';
      case 'Ready':
      case 'Out_for_Delivery':
        return 'badge-material bg-secondary';
      case 'Delivered':
        return 'badge-material bg-success';
      case 'Cancelled':
        return 'badge-material bg-danger';
      default:
        return 'badge-material bg-light';
    }
  }

  getUserOrderStatusLabel(status: string): string {
    const statusEnum = this.toOrderStatusEnum(status);
    if (statusEnum === OrderStatus.Delivered) return 'SUCCESS';
    if (statusEnum === OrderStatus.Pending) return 'PENDING';
    return statusEnum ? statusEnum.toUpperCase() : '';
  }

  getUserOrderStatusClass(status: string): string {
    const statusEnum = this.toOrderStatusEnum(status);
    if (statusEnum === OrderStatus.Delivered) return 'badge-material bg-success';
    if (statusEnum === OrderStatus.Pending) return 'badge-material bg-warning text-dark';
    return 'badge-material bg-light text-dark';
  }

  // Helper to cast backend string to OrderStatus enum
  private toOrderStatusEnum(status: string): OrderStatus {
    return (Object.values(OrderStatus) as string[]).includes(status)
      ? (status as OrderStatus)
      : OrderStatus.Pending;
  }

  refreshDashboard(): void {
    console.log('Refreshing dashboard...');
    this.loadDashboardData();
  }

  loadBranchStatistics(): void {
    // Initialize branch statistics with default values
    const branchData = [
      { branchCode: 'BR001', branchName: 'Downtown Branch' },
      { branchCode: 'BR002', branchName: 'Mall Road Branch' },
      { branchCode: 'BR003', branchName: 'Airport Branch' },
      { branchCode: 'BR004', branchName: 'University Branch' },
      { branchCode: 'BR005', branchName: 'Tech Park Branch' }
    ];

    this.branchStats = branchData.map(branch => ({
      ...branch,
      orderCount: 0,
      revenue: 0,
      employeeCount: 0
    }));

    // Calculate statistics from orders
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        let orders: any[] = [];
        if (response.success && response.data) {
          orders = response.data;
        } else if (response.success && response.ord) {
          orders = response.ord;
        }

        // Group orders by branch
        const branchOrders = new Map<string, any[]>();
        orders.forEach(order => {
          const branchCode = order.branchCode || 'BR001';
          if (!branchOrders.has(branchCode)) {
            branchOrders.set(branchCode, []);
          }
          branchOrders.get(branchCode)!.push(order);
        });

        // Update branch statistics
        this.branchStats = this.branchStats.map(branch => {
          const branchOrderList = branchOrders.get(branch.branchCode) || [];
          return {
            ...branch,
            orderCount: branchOrderList.length,
            revenue: branchOrderList.reduce((sum, order) => sum + (order.totalPrice || 0), 0)
          };
        });

        this.activeBranches = this.branchStats.filter(b => b.orderCount > 0).length;
      }
    });
  }
}