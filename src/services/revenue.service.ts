import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { OrderService } from './order.service';
import { Order } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class RevenueService {
  private totalRevenueSubject = new BehaviorSubject<number>(0);
  public totalRevenue$ = this.totalRevenueSubject.asObservable();

  constructor(private orderService: OrderService) { }

  calculateTotalRevenue(): Observable<number> {
    return new Observable(observer => {
      this.orderService.getAllOrders().subscribe({
        next: (response) => {
          let orders: Order[] = [];
          if (response.success && response.data) {
            orders = response.data;
          } else if (response.success && response.ord) {
            orders = response.ord;
          }

          const deliveredOrders = orders.filter(order => order.orderStatus === 'Delivered');
          const totalRevenue = deliveredOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
          
          this.totalRevenueSubject.next(totalRevenue);
          observer.next(totalRevenue);
          observer.complete();
        },
        error: (error) => {
          console.error('Error calculating revenue:', error);
          observer.error(error);
        }
      });
    });
  }

  updateRevenue(orderId: number, oldStatus: string, newStatus: string, orderAmount: number): void {
    const currentRevenue = this.totalRevenueSubject.value;
    
    if (oldStatus !== 'Delivered' && newStatus === 'Delivered') {
      // Add revenue when order is delivered
      this.totalRevenueSubject.next(currentRevenue + orderAmount);
    } else if (oldStatus === 'Delivered' && newStatus !== 'Delivered') {
      // Remove revenue when order is no longer delivered
      this.totalRevenueSubject.next(currentRevenue - orderAmount);
    }
  }

  getRevenueByBranch(orders: Order[]): { [branchCode: string]: number } {
    const branchRevenue: { [branchCode: string]: number } = {};
    
    orders
      .filter(order => order.orderStatus === 'Delivered')
      .forEach(order => {
        const branchCode = order.branchCode || 'Unknown';
        branchRevenue[branchCode] = (branchRevenue[branchCode] || 0) + (order.totalPrice || 0);
      });
    
    return branchRevenue;
  }

  getCurrentRevenue(): number {
    return this.totalRevenueSubject.value;
  }
} 