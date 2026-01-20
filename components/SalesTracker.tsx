
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storageService';
import { Product, Sale, PaymentMethod } from '../types';

const SalesTracker: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSales(storage.getSales());
    setProducts(storage.getProducts().filter(p => p.stockQuantity > 0));
  };

  const handleRecordSale = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      storage.recordSale(selectedProduct, quantity, paymentMethod);
      loadData();
      setIsModalOpen(false);
      resetForm();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setSelectedProduct('');
    setQuantity(1);
    setPaymentMethod(PaymentMethod.CASH);
    setError(null);
  };

  return (
    <div className="p-8 space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Sales Records</h2>
          <p className="text-slate-500 mt-1">Record transactions and track history.</p>
        </div>
        <button 
          onClick={() => { setIsModalOpen(true); }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Record New Sale
        </button>
      </header>

      {/* Sales History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date & Time</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Product</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Quantity</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Total Price</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.length > 0 ? sales.map(sale => (
              <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="text-sm text-slate-900 font-medium">
                    {new Date(sale.date).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-slate-400">
                    {new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-900 font-semibold">{sale.productName}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{sale.quantity}</td>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold text-slate-900">${sale.totalPrice.toFixed(2)}</div>
                  <div className="text-[10px] text-emerald-600 font-bold">Profit: +${sale.profit.toFixed(2)}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    sale.paymentMethod === PaymentMethod.CASH ? 'bg-amber-100 text-amber-700' :
                    sale.paymentMethod === PaymentMethod.CARD ? 'bg-blue-100 text-blue-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {sale.paymentMethod}
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">No sales recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Sale Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slideUp">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-900">Record New Transaction</h3>
              <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleRecordSale} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">Select Product</label>
                  <select 
                    value={selectedProduct} 
                    onChange={(e) => setSelectedProduct(e.target.value)} 
                    required 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="">Choose a product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (${p.price.toFixed(2)}) - Stock: {p.stockQuantity}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700">Quantity</label>
                    <input 
                      type="number" 
                      min="1" 
                      value={quantity} 
                      onChange={(e) => setQuantity(parseInt(e.target.value))} 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700">Payment Method</label>
                    <select 
                      value={paymentMethod} 
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value={PaymentMethod.CASH}>Cash</option>
                      <option value={PaymentMethod.CARD}>Card</option>
                      <option value={PaymentMethod.UPI}>UPI</option>
                      <option value={PaymentMethod.TRANSFER}>Bank Transfer</option>
                    </select>
                  </div>
                </div>

                {selectedProduct && (
                  <div className="p-4 bg-indigo-50 rounded-xl">
                    <div className="flex justify-between text-sm font-medium text-slate-600">
                      <span>Unit Price:</span>
                      <span>${products.find(p => p.id === selectedProduct)?.price.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-indigo-700 mt-2">
                      <span>Total Amount:</span>
                      <span>${((products.find(p => p.id === selectedProduct)?.price || 0) * quantity).toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-rose-50 text-rose-600 text-sm rounded-lg border border-rose-100">
                    {error}
                  </div>
                )}
              </div>

              <div className="pt-2 flex gap-4">
                <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="flex-1 py-4 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition-all text-slate-600">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-xl font-semibold hover:bg-black transition-all shadow-xl shadow-slate-900/20">Record Sale</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesTracker;
