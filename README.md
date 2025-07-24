# 🍕 Pizza Ordering System - Angular Frontend

#### LIVE ON
**http://pizzaexpress.westus3.cloudapp.azure.com/**

A modern, feature-rich pizza ordering system built with Angular, featuring branch-based ordering, employee management, and comprehensive admin controls.

## ✨ Features

### 🛒 Customer Features
- **Browse Pizzas**: View all available pizzas with sizes and prices
- **Customize Orders**: Select size, quantity, and toppings
- **Branch Selection**: Choose delivery location from available branches
- **Real-time Pricing**: Live calculation including delivery charges
- **Order History**: View past orders with detailed information

### 👨‍💼 Employee Features
- **Order Management**: View and update order statuses with revenue tracking
- **Status Updates**: Only employees can change order status (Pending → Delivered)
- **Revenue Tracking**: Automatic revenue addition when orders are marked as "Delivered"
- **Branch Assignment**: Automatically assigned to specific branches
- **Order Processing**: Handle customer orders efficiently

### 👑 Admin Features
- **Complete Management**: Manage pizzas, toppings, employees, and customers
- **Branch Statistics**: View performance metrics by branch
- **Order Analytics**: Track revenue and order patterns
- **Revenue Dashboard**: Monitor revenue from delivered orders only
- **Employee Management**: Assign employees to branches with delivery charges
- **Revenue Tracking**: Real-time revenue updates based on order status changes

## 🏢 Branch System

The system supports multiple branches with different delivery charges:

| Branch Code | Branch Name | Delivery Charge |
|-------------|-------------|-----------------|
| BR001 | Downtown Branch | ₹50 |
| BR002 | Mall Road Branch | ₹70 |
| BR003 | Airport Branch | ₹60 |
| BR004 | University Branch | ₹80 |
| BR005 | Tech Park Branch | ₹55 |

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Angular CLI (`npm install -g @angular/cli`)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PizzaOrderingSystem-Client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure backend API**
   - Update `src/services/api.service.ts` with your backend URL
   - Ensure backend supports the required endpoints

4. **Start development server**
   ```bash
   npm start
   ```

5. **Open in browser**
   ```
   http://localhost:4200
   ```

## 📁 Project Structure

```
src/
├── components/
│   ├── admin/           # Admin management components
│   ├── auth/            # Authentication components
│   ├── dashboard/       # Dashboard with statistics
│   ├── home/            # Home page
│   ├── order/           # Order management
│   ├── pizza/           # Pizza browsing and ordering
│   └── shared/          # Shared components
├── services/            # API services
├── models/              # TypeScript interfaces
├── guards/              # Route guards
└── global_styles.css    # Global styles
```

## 🔧 Configuration

### Backend API Endpoints

The system expects the following API endpoints:

- `POST /api/auth/login` - User authentication
- `GET /api/pizzas` - Get all pizzas
- `GET /api/toppings` - Get all toppings
- `GET /api/employees` - Get all employees
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/{id}` - Update order status

### Environment Variables

Create `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api' // Your backend URL
};
```

## 🎯 Key Features Implementation

### Branch-Based Ordering
- Customers select branch during order placement
- Automatic employee assignment from selected branch
- Delivery charges applied based on branch
- Order payload includes `employeeId`, `branchCode`, and `deliveryCharge`

### Employee Management
- Add/edit employees with branch assignment
- Position and salary tracking
- Branch code validation
- Employee list with branch information

### Order Processing
- Real-time price calculation
- Topping selection with size-based pricing
- Delivery charge inclusion
- Order status tracking
- Branch and employee information display

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run e2e tests
npm run e2e

# Run linting
npm run lint
```

## 📦 Build

```bash
# Build for production
npm run build

# Build with optimization
npm run build --prod
```

## 🔒 Security Features

- Route guards for role-based access
- JWT token authentication
- Input validation and sanitization
- Secure API communication

## 🎨 UI/UX Features

- Modern Material Design-inspired interface
- Responsive design for all devices
- Real-time updates and feedback
- Intuitive navigation and user flow
- Loading states and error handling

## 📊 Admin Dashboard

The admin dashboard provides:
- Total orders and revenue statistics
- Branch-wise performance metrics
- Employee management tools
- Order analytics and trends
- Quick access to all management functions

## 🔄 Order Flow

1. **Customer browses pizzas** → Selects size and toppings
2. **Chooses branch** → System assigns employee and delivery charge
3. **Reviews order** → Sees breakdown of base price, toppings, and delivery
4. **Confirms order** → Order created with all details
5. **Employee processes** → Updates status (only employees can change status)
6. **Revenue tracking** → Revenue added when status changes to "Delivered"
7. **Admin monitors** → Views revenue dashboard and branch statistics

## 🛠️ Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure backend allows requests from `http://localhost:4200`
2. **API Connection**: Verify backend URL in environment configuration
3. **Authentication**: Check JWT token storage and expiration
4. **Branch Assignment**: Ensure employees have valid `branchCode` values

### Debug Mode

Enable debug logging by setting `localStorage.setItem('debug', 'true')` in browser console.

## 📝 API Response Format

The system expects API responses in this format:
```json
{
  "success": true,
  "data": [...],
  "message": "Success message"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review API documentation

---

**Happy Pizza Ordering! 🍕** 
