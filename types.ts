
export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  UPI = 'UPI',
  TRANSFER = 'TRANSFER'
}

export interface Distributor {
  id: string;
  name: string;
  companyName: string;
  phoneNumber: string;
  email: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  stockQuantity: number;
  description: string;
  imageUrl: string;
  distributorId: string;
  stockThreshold: number;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  profit: number;
  date: string;
  paymentMethod: PaymentMethod;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Merchant';
}

export interface DashboardStats {
  totalRevenue: number;
  totalProfit: number;
  totalSalesCount: number;
  lowStockCount: number;
  bestSellingProducts: { name: string; sales: number }[];
  salesByDate: { date: string; revenue: number; profit: number }[];
}
