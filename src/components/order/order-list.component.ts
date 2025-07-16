import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { RevenueService } from '../../services/revenue.service';
import { Order, OrderStatus } from '../../models/models';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container py-5">
      <!-- Bill Modal -->
      <div class="modal-backdrop" *ngIf="showBillModal" (click)="closeBillModal()"></div>
      <div class="modal" *ngIf="showBillModal">
        <div class="modal-content p-4">
          <h4 class="mb-3">Order Bill</h4>
          <p><strong>Order #:</strong> {{ billOrder?.orderId }}</p>
          <p><strong>Customer ID:</strong> {{ billOrder?.customerId }}</p>
          <p><strong>Pizza ID:</strong> {{ billOrder?.pizzaId }}</p>
          <p><strong>Status:</strong> {{ billOrder?.orderStatus }}</p>
          <p><strong>Total:</strong> ₹{{ billOrder?.totalPrice }}</p>
          <button class="btn btn-success mt-2" (click)="downloadBillPDF()">Download PDF</button>
          <button class="btn btn-primary mt-3 ms-2" (click)="closeBillModal()">Close</button>
        </div>
      </div>
      <style>
        .status-update-section {
          min-width: 150px;
        }
        .status-update-section select {
          font-size: 0.875rem;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          border: 1px solid #dee2e6;
        }
        .status-update-section select:disabled {
          background-color: #f8f9fa;
          opacity: 0.6;
        }
        .modal-backdrop {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.3);
          z-index: 1050;
        }
        .modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.25);
          z-index: 1051;
          min-width: 320px;
          max-width: 95vw;
        }
        .modal-content { max-width: 400px; margin: auto; }
      </style>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h2 fw-bold text-dark">Orders</h1>
          <p class="text-secondary">
            <span *ngIf="authService.isCustomer()">Your order history</span>
            <span *ngIf="authService.isEmployee()">Orders to manage</span>
            <span *ngIf="authService.isAdmin()">All orders in the system</span>
          </p>
        </div>
        <button 
          class="btn btn-outline-primary" 
          (click)="loadOrders()" 
          [disabled]="loading">
          <i class="fas fa-sync-alt me-2"></i>
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>
      
      <!-- Loading State -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-secondary">Loading orders...</p>
      </div>

      <!-- Orders List -->
      <div *ngIf="!loading" class="card shadow-sm">
        <div *ngIf="orders.length === 0" class="text-center py-5">
          <div class="text-muted">
            <i class="fas fa-inbox fa-3x mb-3"></i>
            <h5>No orders found</h5>
            <p class="text-secondary">
              <span *ngIf="authService.isCustomer()">You haven't placed any orders yet.</span>
              <span *ngIf="authService.isEmployee() || authService.isAdmin()">No orders in the system.</span>
            </p>
          </div>
        </div>
        
        <ul *ngIf="orders.length > 0" class="list-group list-group-flush">
          <li *ngFor="let order of orders" class="list-group-item">
            <div class="d-flex justify-content-between align-items-center">
              <div class="flex-grow-1">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <p class="h5 fw-medium text-dark mb-1">
                      Order #{{ order.orderId || 'N/A' }}
                    </p>
                    <p class="small text-muted mb-0">
                      Customer ID: {{ order.customerId || 'N/A' }}<br>
                      Employee ID: {{ order.employeeId || 'N/A' }}<br>
                      Pizza ID: {{ order.pizzaId || 'N/A' }}<br>
                      <span *ngIf="order.branchCode">Branch: {{ order.branchCode }} ({{ getBranchName(order.branchCode) }})</span>
                      <span *ngIf="order.deliveryCharge">Delivery: ₹{{ order.deliveryCharge }}</span>
                    </p>
                  </div>
                  <div class="d-flex align-items-center gap-3">
                    <!-- Status Badge -->
                    <span class="badge rounded-pill px-3 py-2" [class]="getStatusClass(order.orderStatus)">
                      {{ order.orderStatus || 'N/A' }}
                    </span>
                    <!-- View Bill Button for Success Orders (Customer) -->
                    <button *ngIf="authService.isCustomer() && order.orderStatus === 'Success'" class="btn btn-outline-success btn-sm" (click)="openBillModal(order)">View Bill</button>
                    <!-- Status Update Dropdown (Employees Only) -->
                    <div *ngIf="authService.isEmployee()" class="status-update-section">
                      <select 
                        [value]="order.orderStatus" 
                        (change)="updateOrderStatus(order, $event)"
                        class="form-select form-select-sm"
                        [disabled]="isOrderStatusDisabled(order.orderStatus)">
                        <option value="Pending">Pending</option>
                        <option value="Success">Success</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                    <span class="h5 fw-bold text-dark mb-0">
                      ₹{{ order.totalPrice || 'N/A' }}
                    </span>
                  </div>
                </div>
                <div class="mt-2">
                  <p class="small text-secondary mb-1">
                    Order Date: {{ order.deliveryDateTime || 'N/A' }}
                  </p>
                  <p class="small text-secondary mb-1">
                    Delivery to: {{ deliveryAddress || 'N/A' }}
                  </p>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  `
})
export class OrderListComponent implements OnInit {
  public OrderStatus = OrderStatus;
  orders: Order[] = [];
  loading = true;
  deliveryAddress: string = '';
  showBillModal = false;
  billOrder: Order | null = null;

  constructor(
    private orderService: OrderService,
    private revenueService: RevenueService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    // Get address from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.deliveryAddress = user.address || '';
    }
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    
    if (this.authService.isCustomer()) {
      const currentUser = this.authService.getCurrentUser();
      console.log(localStorage.getItem('role'));

      if (localStorage.getItem('role') === 'Customer') {
        console.log("Fetching orders for customer ID:", currentUser.customerId);
        this.orderService.getCustomerOrders(currentUser.customerId).subscribe({
          next: (response) => {
            console.log("Customer orders response:", response);
            console.log("Response type:", typeof response);
            console.log("Response keys:", Object.keys(response));
            this.loading = false;
            if (response.success && response.data) {
              this.orders = response.data.map((o: any) => ({
                orderId: o.orderId || o.id || o.order_id,
                customerId: o.customerId || o.custId || o.customer_id,
                employeeId: o.employeeId || o.empId || o.employee_id,
                pizzaId: o.pizzaId || o.pizza_id,
                orderStatus: o.orderStatus || o.status,
                totalPrice: o.totalPrice || o.price,
                deliveryDateTime: o.deliveryDateTime || o.date || o.delivery_date,
                deliveryCharge: o.deliveryCharge || o.delivery_charge,
                branchCode: o.branchCode || o.branch_code
              }));
              console.log('Orders loaded:', this.orders);
            } else if (response.success && response.ord) {
              this.orders = response.ord.map((o: any) => ({
                orderId: o.orderId || o.id || o.order_id,
                customerId: o.customerId || o.custId || o.customer_id,
                employeeId: o.employeeId || o.empId || o.employee_id,
                pizzaId: o.pizzaId || o.pizza_id,
                orderStatus: o.orderStatus || o.status,
                totalPrice: o.totalPrice || o.price,
                deliveryDateTime: o.deliveryDateTime || o.date || o.delivery_date,
                deliveryCharge: o.deliveryCharge || o.delivery_charge,
                branchCode: o.branchCode || o.branch_code
              }));
              console.log('Orders loaded from ord field:', this.orders);
            } else if (response.success && response.order && typeof response.order === 'object' && !Array.isArray(response.order)) {
              // Handle single order object
              const o = response.order as any;
              this.orders = [{
                orderId: o.orderId || o.id || o.order_id,
                customerId: o.customerId || o.custId || o.customer_id,
                employeeId: o.employeeId || o.empId || o.employee_id,
                pizzaId: o.pizzaId || o.pizza_id,
                orderStatus: o.orderStatus || o.status,
                totalPrice: o.totalPrice || o.price,
                deliveryDateTime: o.deliveryDateTime || o.date || o.delivery_date,
                deliveryCharge: o.deliveryCharge || o.delivery_charge,
                branchCode: o.branchCode || o.branch_code
              }];
              console.log('Single order loaded:', this.orders);
            } else {
              console.log('No data found in response. Response structure:', response);
            }
          },
          error: (error) => {
            this.loading = false;
            console.error('Error loading customer orders:', error);
          }
        });
      }
    } else {
      this.orderService.getAllOrders().subscribe({
        next: (response) => {
          console.log("All orders response:", response);
          console.log("Response type:", typeof response);
          console.log("Response keys:", Object.keys(response));
          this.loading = false;
          if (response.success && response.data) {
            this.orders = response.data;
            console.log('All orders loaded:', this.orders);
          } else if (response.success && response.ord) {
            this.orders = response.ord;
            console.log('All orders loaded from ord field:', this.orders);
          } else {
            console.log('No data found in response. Response structure:', response);
          }
        },
        error: (error) => {
          this.loading = false;
          console.error('Error loading orders:', error);
        }
      });
    }
  }

  updateOrderStatus(order: Order, event: any): void {
    const newStatus = event.target.value;
    const oldStatus = order.orderStatus;
    // Only allow valid transitions
    if (
      (oldStatus === 'Pending' && newStatus === 'Success') ||
      (oldStatus === 'Success' && newStatus === 'Delivered')
    ) {
      if (order.orderId) {
        const updateData = {
          orderId: order.orderId,
          orderStatus: newStatus,
          previousStatus: oldStatus,
          totalPrice: order.totalPrice
        };
        this.orderService.updateOrderStatus(order.orderId, newStatus, updateData).subscribe({
          next: (response) => {
            if (response.success) {
              order.orderStatus = newStatus;
              if (oldStatus === 'Pending' && newStatus === 'Success') {
                this.revenueService.updateRevenue(order.orderId, oldStatus, newStatus, order.totalPrice);
                this.billOrder = { ...order };
                this.showBillModal = true;
              } else if (oldStatus === 'Success' && newStatus === 'Delivered') {
                alert('Order marked as Delivered! Status is now locked.');
              }
            }
          },
          error: (error) => {
            event.target.value = order.orderStatus;
            alert('Failed to update order status. Please try again.');
          }
        });
      }
    } else {
      // Invalid transition, reset select
      event.target.value = order.orderStatus;
      alert('Invalid status transition!');
    }
  }

  openBillModal(order: Order): void {
    this.billOrder = order;
    this.showBillModal = true;
  }

  closeBillModal(): void {
    this.showBillModal = false;
    this.billOrder = null;
  }

  downloadBillPDF(): void {
    if (!this.billOrder) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Order Bill', 10, 15);
    doc.setFontSize(12);
    doc.text(`Order #: ${this.billOrder.orderId}`, 10, 30);
    doc.text(`Customer ID: ${this.billOrder.customerId}`, 10, 40);
    doc.text(`Pizza ID: ${this.billOrder.pizzaId}`, 10, 50);
    doc.text(`Status: ${this.billOrder.orderStatus}`, 10, 60);
    doc.text(`Total: ₹${this.billOrder.totalPrice}`, 10, 70);
    doc.save(`order-bill-${this.billOrder.orderId}.pdf`);
  }

  isRevenueStatusChange(oldStatus: string, newStatus: string): boolean {
    const oldEnum = this.toOrderStatusEnum(oldStatus);
    const newEnum = this.toOrderStatusEnum(newStatus);
    return ((oldEnum as string) !== (OrderStatus.Delivered as string) && (newEnum as string) === (OrderStatus.Delivered as string)) ||
           ((oldEnum as string) === (OrderStatus.Delivered as string) && (newEnum as string) !== (OrderStatus.Delivered as string));
  }

  getStatusClass(status: string): string {
    const statusEnum = this.toOrderStatusEnum(status);
    switch (statusEnum) {
      case OrderStatus.Pending:
        return 'badge bg-warning text-dark';
      case OrderStatus.Confirmed:
        return 'badge bg-primary';
      case OrderStatus.Preparing:
      case OrderStatus.Baking:
        return 'badge bg-info text-dark';
      case OrderStatus.Ready:
      case OrderStatus.Out_for_Delivery:
        return 'badge bg-secondary';
      case OrderStatus.Delivered:
        return 'badge bg-success';
      case OrderStatus.Cancelled:
        return 'badge bg-danger';
      default:
        return 'badge bg-light text-dark';
    }
  }

  private toOrderStatusEnum(status: string): OrderStatus {
    return (Object.values(OrderStatus) as string[]).includes(status)
      ? (status as OrderStatus)
      : OrderStatus.Pending;
  }

  isOrderStatusDisabled(status: string): boolean {
    return status === 'Delivered';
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
}