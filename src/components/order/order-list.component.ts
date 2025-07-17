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
      <!-- Dashboard Summary -->
      <div *ngIf="authService.isCustomer()" class="mb-4">
        <div class="alert alert-info">
          <strong>Total Orders:</strong> {{ totalOrders }}<br>
          <strong>Total Spend (Success/Delivered):</strong> ₹{{ totalSpend }}
        </div>
      </div>
      <div *ngIf="authService.isAdmin()" class="mb-4">
        <div class="alert alert-success">
          <strong>Total Orders:</strong> {{ totalOrders }}<br>
          <strong>Total Revenue (Success/Delivered):</strong> ₹{{ totalRevenue }}
        </div>
      </div>
      <!-- Bill Modal -->
      <div class="modal-backdrop" *ngIf="showBillModal" (click)="closeBillModal()"></div>
      <div class="modal" *ngIf="showBillModal">
        <div class="modal-content p-4">
          <h2 class="mb-3 text-center" style="font-weight:bold;">Pizza Ordering System</h2>
          <hr>
          <div *ngIf="billOrder">
          <h4 class="mb-3">Order Bill</h4>
            <p><strong>Order #:</strong> {{ billOrder.orderId }}</p>
            <p><strong>Customer ID:</strong> {{ billOrder.customerId }}</p>
            <p><strong>Pizza ID:</strong> {{ billOrder.pizzaId }}</p>
            <p><strong>Status:</strong> {{ billOrder.orderStatus }}</p>
            <p><strong>Total:</strong> ₹{{ billOrder.totalPrice }}</p>
            <p><strong>Order Date:</strong> {{ billOrder.deliveryDateTime || 'N/A' }}</p>
            <p><strong>Delivery Address:</strong> {{ deliveryAddress || 'N/A' }}</p>
          <button class="btn btn-success mt-2" (click)="downloadBillPDF()">Download PDF</button>
          </div>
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
  // Dashboard summary fields
  totalOrders: number = 0;
  totalSpend: number = 0;
  totalRevenue: number = 0;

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
    console.log('[OrderList] ngOnInit called');
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    console.log('[OrderList] loadOrders called, user:', user);
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        let orders: any[] = [];
        if (response.success && response.data) {
          orders = response.data;
        } else if (response.success && response.ord) {
          orders = response.ord;
        } else if (response.success && response.order && typeof response.order === 'object' && !Array.isArray(response.order)) {
          orders = [response.order];
        } else if (Array.isArray(response)) {
          orders = response;
        }
        console.log('[OrderList] All orders fetched:', orders);
        console.log('[OrderList] Current user:', user);
        // Filter orders for the current user or employee's branch
        if (this.authService.isCustomer()) {
          const filteredOrders = orders.filter(order => order.customerId == user.customerId || order.customerId == user.id);
          this.orders = filteredOrders;
          // Customer summary
          this.totalOrders = filteredOrders.length;
          this.totalSpend = filteredOrders.filter(o => o.orderStatus === 'Success' || o.orderStatus === 'Delivered').reduce((sum, o) => sum + (o.totalPrice || 0), 0);
        } else if (this.authService.isEmployee()) {
          const branchCode = (user.branchCode || user.branch_code || '').trim().toUpperCase();
          const filteredOrders = orders.filter(order => {
            const orderBranch = (order.branchCode || order.branch_code || '').trim().toUpperCase();
            // If orderBranch is missing, include the order; otherwise, match branchCode
            return !orderBranch || orderBranch === branchCode;
          });
          this.orders = filteredOrders;
        } else {
          this.orders = orders;
          // Admin summary
          this.totalOrders = orders.length;
          this.totalRevenue = orders.filter(o => o.orderStatus === 'Success' || o.orderStatus === 'Delivered').reduce((sum, o) => sum + (o.totalPrice || 0), 0);
        }
        this.loading = false;
        console.log('[OrderList] Orders after filtering:', this.orders);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading orders:', error);
        this.orders = [];
      }
    });
  }

  updateOrderStatus(order: Order, event: any): void {
    const newStatus = event.target.value;
    const oldStatus = order.orderStatus;
    console.log('[OrderList] updateOrderStatus called', { order, oldStatus, newStatus });
    // Only allow valid transitions
    if (
      (oldStatus === 'Pending' && newStatus === 'Success') ||
      (oldStatus === 'Success' && newStatus === 'Delivered')
    ) {
      if (order.orderId) {
        // Send the entire order object with updated status to prevent nulls in DB
        const updateData = { ...order, orderStatus: newStatus, previousStatus: oldStatus };
        this.orderService.updateOrderStatus(order.orderId, newStatus, updateData).subscribe({
          next: (response) => {
            console.log('[OrderList] updateOrderStatus response:', response);
            if (response && typeof response === 'object' && response.success) {
              // Only update the status, not the whole order object
              order.orderStatus = newStatus;
              // Defensive: never overwrite the order object with nulls or partial data
              this.loadOrders(); // Always refresh after update
              if (oldStatus === 'Pending' && newStatus === 'Success') {
                this.revenueService.updateRevenue(order.orderId, oldStatus, newStatus, order.totalPrice);
                this.billOrder = { ...order };
                this.showBillModal = true;
                console.log('[OrderList] Bill modal should show now:', this.showBillModal, this.billOrder);
                this.downloadBillPDF(); // Automatically download the bill PDF
              } else if (oldStatus === 'Success' && newStatus === 'Delivered') {
                alert('Order marked as Delivered! Status is now locked.');
              }
            } else {
              alert('Order update failed: Invalid response from server.');
            }
          },
          error: (error) => {
            console.error('[OrderList] updateOrderStatus error:', error);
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
    console.log('[OrderList] openBillModal called with order:', order);
    // Always set billOrder to a copy of the order to avoid mutation issues
    this.billOrder = { ...order };
    this.showBillModal = true;
      console.log('[OrderList] showBillModal:', this.showBillModal, 'billOrder:', this.billOrder);
    // Automatically download the bill PDF when customer views the bill
    if (this.authService.isCustomer()) {
      this.downloadBillPDF();
    }
  }

  closeBillModal(): void {
    this.showBillModal = false;
    this.billOrder = null;
  }

  downloadBillPDF(): void {
    if (!this.billOrder) {
      console.warn('[OrderList] downloadBillPDF called but billOrder is null');
      return;
    }
    console.log('[OrderList] downloadBillPDF called for billOrder:', this.billOrder);
    const userStr = localStorage.getItem('user');
    let user: any = {};
    if (userStr) {
      user = JSON.parse(userStr);
    }
    // --- Find customer address ---
    const billOrderWithAddress = this.billOrder as Order & { address?: string };
    let address = '';
    if (billOrderWithAddress && billOrderWithAddress.address) {
      address = billOrderWithAddress.address;
    } else if (this.billOrder && user && (user.customerId == this.billOrder.customerId || user.id == this.billOrder.customerId)) {
      address = user.address || this.deliveryAddress || 'N/A';
    } else if (this.deliveryAddress) {
      address = this.deliveryAddress;
    } else {
      address = 'N/A';
    }
    // --- Find branch name ---
    let branchName = 'N/A';
    let branchCode = this.billOrder ? this.billOrder.branchCode : undefined;
    if (!branchCode && this.billOrder && this.billOrder.employeeId) {
      const employeesStr = localStorage.getItem('employees');
      let employees: any[] = [];
      if (employeesStr) {
        try { employees = JSON.parse(employeesStr); } catch {}
      }
      let emp = (this.billOrder && Array.isArray(employees)) ? employees.find(e => (e.employeeId || e.id) == this.billOrder!.employeeId) : undefined;
      if (!emp && user && this.billOrder && user.employeeId == this.billOrder.employeeId) emp = user;
      branchCode = emp ? emp.branchCode : undefined;
    }
    if (branchCode) {
      branchName = this.getBranchName(branchCode);
    }
    // --- Delivery Charge ---
    const deliveryCharge = this.billOrder.deliveryCharge != null ? this.billOrder.deliveryCharge : 0;
    // --- Pizza Name and Toppings (placeholders) ---
    // TODO: Replace with actual field names from your order object
    const billOrderWithPizza = this.billOrder as Order & { pizzaName?: string; toppings?: string[] };
    const pizzaName = billOrderWithPizza.pizzaName || 'Pizza';
    const toppings = (billOrderWithPizza.toppings && Array.isArray(billOrderWithPizza.toppings)) ? billOrderWithPizza.toppings.join(', ') : 'N/A';
    // --- PDF Styling ---
    const doc = new jsPDF('p', 'mm', 'a4');
    // Header with logo and site name
    doc.setFillColor(40, 116, 166); // blue
    doc.rect(0, 0, 210, 40, 'F');
    // Logo placeholder (draw a circle as a fake logo)
    doc.setFillColor(255, 255, 255);
    doc.circle(25, 20, 10, 'F');
    doc.setTextColor(40, 116, 166);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('🍕', 22, 24); // Emoji as logo
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('Pizza Ordering System', 105, 25, { align: 'center' });
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Bill', 105, 48, { align: 'center' });
    // Main box
    doc.setDrawColor(40, 116, 166);
    doc.roundedRect(15, 45, 180, 210, 6, 6);
    let y = 60;
    // Customer Details
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Customer Details', 25, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(`Name: ${user.name ?? user.fname ?? 'N/A'}`, 30, y);
    y += 7;
    doc.text(`Customer ID: ${this.billOrder.customerId ?? 'N/A'}`, 30, y);
    y += 7;
    doc.text(`Address: ${address}`, 30, y);
    y += 10;
    // Order Details
    doc.setFont('helvetica', 'bold');
    doc.text('Order Details', 25, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.text(`Order #: ${this.billOrder.orderId ?? 'N/A'}`, 30, y);
    y += 7;
    doc.text(`Pizza: ${pizzaName} (Large, Thin Crust)`, 30, y); // Static sample size/crust
    y += 7;
    doc.text(`Toppings: ${toppings !== 'N/A' ? toppings : 'Olives, Jalapenos, Extra Cheese'}`, 30, y); // Static sample toppings
    y += 7;
    doc.text(`Pizza ID: ${this.billOrder.pizzaId ?? 'N/A'}`, 30, y);
    y += 7;
    doc.text(`Status: ${this.billOrder.orderStatus ?? 'N/A'}`, 30, y);
    y += 7;
    let orderDate = 'N/A';
    if (this.billOrder.deliveryDateTime) {
      const d = new Date(this.billOrder.deliveryDateTime);
      orderDate = d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    doc.text(`Order Date: ${orderDate}`, 30, y);
    y += 7;
    doc.text(`Branch: ${branchName}`, 30, y);
    y += 10;
    // Itemized Bill Table (static sample data)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Bill Summary', 25, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    // Table header
    doc.setFillColor(230, 240, 255);
    doc.rect(30, y, 150, 8, 'F');
    doc.setTextColor(40, 116, 166);
    doc.text('Item', 35, y + 6);
    doc.text('Price', 160, y + 6);
    doc.setTextColor(40, 40, 40);
    y += 10;
    // Pizza row (static sample)
    doc.text('Margherita Pizza', 35, y);
    doc.text('₹200', 160, y);
    y += 7;
    // Toppings row (static sample)
    doc.text('Toppings (Olives, Jalapenos, Cheese)', 35, y);
    doc.text('₹50', 160, y);
    y += 7;
    // Delivery row (dynamic)
    doc.text('Delivery Charge', 35, y);
    doc.text(`₹${deliveryCharge}`, 160, y);
    y += 7;
    // Subtotal row (static sample)
    doc.setFont('helvetica', 'bold');
    doc.text('Subtotal', 35, y);
    doc.text('₹250', 160, y);
    y += 10;
    // Total row (dynamic)
    doc.setFontSize(14);
    doc.setTextColor(40, 116, 166);
    doc.text('Total', 35, y);
    // --- Total formatting ---
    const total = this.billOrder.totalPrice != null ? this.billOrder.totalPrice : 0;
    doc.text(`₹${total}`, 160, y);
    doc.setTextColor(40, 40, 40);
    y += 15;
    // Footer with static message and fake signature
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(40, 116, 166);
    doc.text('Thank you for ordering with Pizza Ordering System!', 105, y, { align: 'center' });
    y += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text('For support: support@pizzaordering.com | +91-12345-67890', 105, y, { align: 'center' });
    y += 8;
    doc.setTextColor(180, 180, 180);
    doc.text('--- This is a computer generated bill ---', 105, y, { align: 'center' });
    doc.setTextColor(40, 40, 40);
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