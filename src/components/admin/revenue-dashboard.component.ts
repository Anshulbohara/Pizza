import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RevenueService } from '../../services/revenue.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Order } from '../../models/models';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-revenue-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-4">
      <div class="row">
        <div class="col-12">
          <h2 class="mb-4">Revenue Dashboard</h2>
        </div>
      </div>

      <!-- Revenue Statistics -->
      <div class="row mb-4">
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <h5 class="card-title">Active Branches</h5>
              <h3 class="text-info">{{ activeBranches.length }}</h3>
              <p class="text-muted">Branches with at least one employee</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <h5 class="card-title">Total Revenue</h5>
              <h3 class="text-success">₹{{ totalRevenue }}</h3>
              <p class="text-muted">From Delivered Orders</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <h5 class="card-title">Total Orders</h5>
              <h3 class="text-primary">{{ totalOrders }}</h3>
              <p class="text-muted">All Orders</p>
            </div>
          </div>
    
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <h5 class="card-title">Delivered Orders</h5>
              <h3 class="text-success">{{ deliveredOrders }}</h3>
              <p class="text-muted">Completed Orders</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Branch Revenue -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5>Revenue by Branch</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>Branch</th>
                      <th>Branch Code</th>
                      <th>Orders</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let branch of branchRevenue | keyvalue">
                      <td>{{ getBranchName(branch.key) }}</td>
                      <td>{{ branch.key }}</td>
                      <td>{{ getBranchOrderCount(branch.key) }}</td>
                      <td class="text-success">₹{{ branch.value }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Status Changes -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5>Recent Order Status Changes</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Status</th>
                      <th>Amount</th>
                      <th>Branch</th>
                      <th>Employee</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let order of recentOrders.slice(0, 10)">
                      <td>#{{ order.orderId }}</td>
                      <td>
                        <span class="badge" [class]="getStatusClass(order.orderStatus)">
                          {{ order.orderStatus }}
                        </span>
                      </td>
                      <td>₹{{ order.totalPrice }}</td>
                      <td>{{ order.branchCode || 'N/A' }}</td>
                      <td>{{ order.employeeId || 'N/A' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Debug: Show all loaded employees and their branch codes -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-warning">
              <h5>Debug: All Employees and Branch Codes</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-bordered table-sm">
                  <thead>
                    <tr>
                      <th>Employee ID</th>
                      <th>Name</th>
                      <th>Branch Code</th>
                      <th>Branch Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let emp of allEmployees">
                      <td>{{ emp.employeeId || emp.id }}</td>
                      <td>{{ emp.firstName || emp.fname }} {{ emp.lastName || emp.lname }}</td>
                      <td>{{ emp.branchCode || emp.branch_code || 'N/A' }}</td>
                      <td>{{ getBranchName(emp.branchCode || emp.branch_code) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      border: none;
      border-radius: 8px;
    }
    .card-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    .badge {
      padding: 0.5em 0.75em;
    }
    .text-success {
      color: #28a745 !important;
    }
    .text-primary {
      color: #007bff !important;
    }
  `]
})
export class RevenueDashboardComponent implements OnInit {
  totalRevenue = 0;
  totalOrders = 0;
  deliveredOrders = 0;
  branchRevenue: { [key: string]: number } = {};
  recentOrders: Order[] = [];
  activeBranches: { branchCode: string, branchName: string }[] = [];
  allBranches: { branchCode: string, branchName: string }[] = [
    { branchCode: 'BR001', branchName: 'Downtown Branch' },
    { branchCode: 'BR002', branchName: 'Mall Road Branch' },
    { branchCode: 'BR003', branchName: 'Airport Branch' },
    { branchCode: 'BR004', branchName: 'University Branch' },
    { branchCode: 'BR005', branchName: 'Tech Park Branch' }
  ];
  allEmployees: any[] = [];

  constructor(
    private revenueService: RevenueService,
    private orderService: OrderService,
    public authService: AuthService,
    private employeeService: EmployeeService
  ) { }

  ngOnInit(): void {
    this.loadRevenueData();
    this.loadActiveBranches();
  }

  loadRevenueData(): void {
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        let orders: Order[] = [];
        if (response.success && response.data) {
          orders = response.data;
        } else if (response.success && response.ord) {
          orders = response.ord;
        }

        this.recentOrders = orders;
        this.totalOrders = orders.length;
        this.deliveredOrders = orders.filter(o => o.orderStatus === 'Delivered').length;
        this.branchRevenue = this.revenueService.getRevenueByBranch(orders);
        this.totalRevenue = this.revenueService.getCurrentRevenue();

        // Subscribe to revenue updates
        this.revenueService.totalRevenue$.subscribe(revenue => {
          this.totalRevenue = revenue;
        });
      }
    });
  }

  loadActiveBranches(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (response) => {
        const employees = (response.data || response.employees || response.emp || []);
        console.log('[RevenueDashboard] Employees fetched:', employees);
        // Only show/count branches that have at least one employee
        const branchCodesWithEmployees = new Set(
          employees
            .map((e: any) => (e.branchCode || e.branch_code || '').trim().toUpperCase())
            .filter((code: string) => code)
        );
        console.log('[RevenueDashboard] Branch codes with employees:', Array.from(branchCodesWithEmployees));
        this.activeBranches = this.allBranches.filter(branch =>
          branchCodesWithEmployees.has(branch.branchCode)
        );
        console.log('[RevenueDashboard] Active branches:', this.activeBranches);
      },
      error: (error) => {
        this.activeBranches = [];
        console.error('[RevenueDashboard] Error fetching employees:', error);
      }
    });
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

  getBranchOrderCount(branchCode: string): number {
    return this.recentOrders.filter(o => o.branchCode === branchCode && o.orderStatus === 'Delivered').length;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'bg-warning text-dark';
      case 'Confirmed':
        return 'bg-primary';
      case 'Preparing':
      case 'Baking':
        return 'bg-info text-dark';
      case 'Ready':
      case 'Out_for_Delivery':
        return 'bg-secondary';
      case 'Delivered':
        return 'bg-success';
      case 'Cancelled':
        return 'bg-danger';
      default:
        return 'bg-light text-dark';
    }
  }
} 