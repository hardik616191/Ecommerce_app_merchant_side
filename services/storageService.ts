
import { Product, Sale, Distributor, DashboardStats, PaymentMethod } from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'merchant_products',
  SALES: 'merchant_sales',
  DISTRIBUTORS: 'merchant_distributors',
  USER: 'merchant_user'
};

// Initial Mock Data
const INITIAL_DISTRIBUTORS: Distributor[] = [
  { id: 'd1', name: 'John Supplier', companyName: 'Global Tech Distro', email: 'john@global.com', phoneNumber: '555-0101', address: '123 Supply Lane' }
];

const INITIAL_PRODUCTS: Product[] = [
  { 
    id: 'p1', 
    name: 'Wireless Mouse', 
    category: 'Electronics', 
    price: 25.00, 
    costPrice: 12.00, 
    stockQuantity: 50, 
    description: 'Ergonomic wireless mouse.', 
    imageUrl: 'https://picsum.photos/400/300?random=1',
    distributorId: 'd1',
    stockThreshold: 10
  },
  { 
    id: 'p2', 
    name: 'Office Chair', 
    category: 'Furniture', 
    price: 150.00, 
    costPrice: 80.00, 
    stockQuantity: 5, 
    description: 'Comfortable office chair.', 
    imageUrl: 'https://picsum.photos/400/300?random=2',
    distributorId: 'd1',
    stockThreshold: 8
  }
];

class StorageService {
  private get<T>(key: string, initial: T): T {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initial;
  }

  private set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Distributors
  getDistributors(): Distributor[] {
    return this.get(STORAGE_KEYS.DISTRIBUTORS, INITIAL_DISTRIBUTORS);
  }

  addDistributor(distributor: Omit<Distributor, 'id'>): Distributor {
    const distributors = this.getDistributors();
    const newDistributor = { ...distributor, id: Math.random().toString(36).substr(2, 9) };
    this.set(STORAGE_KEYS.DISTRIBUTORS, [...distributors, newDistributor]);
    return newDistributor;
  }

  // Products
  getProducts(): Product[] {
    return this.get(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }

  saveProduct(product: Product): void {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index > -1) {
      products[index] = product;
    } else {
      products.push(product);
    }
    this.set(STORAGE_KEYS.PRODUCTS, products);
  }

  deleteProduct(id: string): void {
    const products = this.getProducts().filter(p => p.id !== id);
    this.set(STORAGE_KEYS.PRODUCTS, products);
  }

  // Sales
  getSales(): Sale[] {
    return this.get(STORAGE_KEYS.SALES, []);
  }

  recordSale(productId: string, quantity: number, paymentMethod: PaymentMethod): Sale {
    const products = this.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product || product.stockQuantity < quantity) {
      throw new Error('Insufficient stock or product not found');
    }

    // Update Stock
    product.stockQuantity -= quantity;
    this.saveProduct(product);

    const sale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      productName: product.name,
      quantity,
      totalPrice: product.price * quantity,
      profit: (product.price - product.costPrice) * quantity,
      date: new Date().toISOString(),
      paymentMethod
    };

    const sales = this.getSales();
    this.set(STORAGE_KEYS.SALES, [sale, ...sales]);
    return sale;
  }

  // Analytics
  getDashboardStats(): DashboardStats {
    const sales = this.getSales();
    const products = this.getProducts();
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
    const lowStockCount = products.filter(p => p.stockQuantity <= p.stockThreshold).length;

    // Group sales by date for chart
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const salesByDate = last7Days.map(date => {
      const daySales = sales.filter(s => s.date.startsWith(date));
      return {
        date,
        revenue: daySales.reduce((sum, s) => sum + s.totalPrice, 0),
        profit: daySales.reduce((sum, s) => sum + s.profit, 0)
      };
    });

    // Best sellers
    const productSalesMap: Record<string, number> = {};
    sales.forEach(s => {
      productSalesMap[s.productName] = (productSalesMap[s.productName] || 0) + s.quantity;
    });
    const bestSellingProducts = Object.entries(productSalesMap)
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    return {
      totalRevenue,
      totalProfit,
      totalSalesCount: sales.length,
      lowStockCount,
      bestSellingProducts,
      salesByDate
    };
  }
}

export const storage = new StorageService();
