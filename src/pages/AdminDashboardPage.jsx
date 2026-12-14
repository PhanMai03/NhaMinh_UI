import { useState } from 'react';
import { Coffee, Layers, Receipt, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import OrdersTab from '../components/admin/OrdersTab';
import DrinksTab from '../components/admin/DrinksTab';
import CategoriesTab from '../components/admin/CategoriesTab';
import ToppingsTab from '../components/admin/ToppingsTab';
import TablesTab from '../components/admin/TablesTab';

export default function AdminDashboardPage() {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');

  const tabs = [
    { id: 'orders', label: 'Đơn hàng', icon: Receipt, visible: true },
    { id: 'tables', label: 'Bàn tại quán', icon: UtensilsCrossed, visible: true },
    { id: 'drinks', label: 'Món nước', icon: Coffee, visible: isAdmin },
    { id: 'categories', label: 'Danh mục', icon: Layers, visible: isAdmin },
    { id: 'toppings', label: 'Topping', icon: Sparkles, visible: isAdmin },
  ].filter((t) => t.visible);

  return (
    <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#C87D4B]">Tổng quan vận hành</p><h1 className="mt-1 text-3xl font-black text-[#2C1E16]">Bảng điều khiển vận hành</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Quản lý đơn hàng, trạng thái bàn và danh mục thực đơn Nhà Mình.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4" role="tablist">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-[#6F4E37] text-white shadow-md'
                  : 'border border-[#E8DED3] bg-white text-[#57534E] hover:border-[#C87D4B] hover:text-[#6F4E37]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {activeTab === 'orders' && <OrdersTab />}
        {activeTab === 'tables' && <TablesTab isAdmin={isAdmin} />}
        {activeTab === 'drinks' && isAdmin && <DrinksTab />}
        {activeTab === 'categories' && isAdmin && <CategoriesTab />}
        {activeTab === 'toppings' && isAdmin && <ToppingsTab />}
      </div>
    </div>
  );
}
