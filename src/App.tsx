/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  ShieldCheck, 
  Heart, 
  Package, 
  Plus, 
  Trash2, 
  Wallet,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  PieChart as PieChartIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from './lib/utils';

type CategoryType = 'future' | 'logistics' | 'psych' | 'reserve';

interface BudgetItem {
  id: string;
  name: string;
  amount: number;
}

interface Category {
  id: CategoryType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  hex: string;
  items: BudgetItem[];
}

const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'future',
    title: '未來部隊',
    subtitle: '儲蓄 / 投資',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'bg-emerald-500',
    hex: '#10b981',
    items: []
  },
  {
    id: 'logistics',
    title: '後勤部隊',
    subtitle: '必要支出',
    icon: <ShieldCheck className="w-5 h-5" />,
    color: 'bg-blue-500',
    hex: '#3b82f6',
    items: []
  },
  {
    id: 'psych',
    title: '心戰部隊',
    subtitle: '享樂支出',
    icon: <Heart className="w-5 h-5" />,
    color: 'bg-rose-500',
    hex: '#f43f5e',
    items: []
  },
  {
    id: 'reserve',
    title: '預備部隊',
    subtitle: '其他 / 年度',
    icon: <Package className="w-5 h-5" />,
    color: 'bg-amber-500',
    hex: '#f59e0b',
    items: []
  }
];

export default function App() {
  const [salary, setSalary] = useState<number>(() => {
    const saved = localStorage.getItem('budget_salary');
    return saved ? Number(saved) : 0;
  });
  
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('budget_categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Re-attach static metadata (icons, titles, etc.) to the persisted items
        return INITIAL_CATEGORIES.map(baseCat => {
          const savedCat = parsed.find((c: any) => c.id === baseCat.id);
          return {
            ...baseCat,
            items: savedCat ? savedCat.items : []
          };
        });
      } catch (e) {
        return INITIAL_CATEGORIES;
      }
    }
    return INITIAL_CATEGORIES;
  });

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    future: true,
    logistics: true,
    psych: true,
    reserve: true
  });

  useEffect(() => {
    // Only store the items to avoid serializing JSX icons
    const dataToSave = categories.map(cat => ({
      id: cat.id,
      items: cat.items
    }));
    localStorage.setItem('budget_categories', JSON.stringify(dataToSave));
    localStorage.setItem('budget_salary', salary.toString());
  }, [categories, salary]);

  const totalAllocated = useMemo(() => {
    return categories.reduce((acc, cat) => {
      return acc + cat.items.reduce((sum, item) => sum + item.amount, 0);
    }, 0);
  }, [categories]);

  const remaining = salary - totalAllocated;

  const chartData = useMemo(() => {
    const data = categories.map(cat => ({
      name: cat.title,
      value: cat.items.reduce((sum, item) => sum + item.amount, 0),
      color: cat.hex
    })).filter(d => d.value > 0);

    if (remaining > 0) {
      data.push({
        name: '待分配',
        value: remaining,
        color: '#e4e4e7' // zinc-200
      });
    }

    return data;
  }, [categories, remaining]);

  const addItem = (categoryId: CategoryType) => {
    const newItem: BudgetItem = {
      id: crypto.randomUUID(),
      name: '',
      amount: 0
    };
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId ? { ...cat, items: [...cat.items, newItem] } : cat
    ));
  };

  const updateItem = (categoryId: CategoryType, itemId: string, updates: Partial<BudgetItem>) => {
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId 
        ? { ...cat, items: cat.items.map(item => item.id === itemId ? { ...item, ...updates } : item) }
        : cat
    ));
  };

  const removeItem = (categoryId: CategoryType, itemId: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId 
        ? { ...cat, items: cat.items.filter(item => item.id !== itemId) }
        : cat
    ));
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-32">
      {/* Header / Summary Section - Removed sticky to prevent blocking mobile view */}
      <header className="bg-white border-b border-zinc-200 px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
              <Wallet className="w-7 h-7 text-zinc-900" />
              零基預算
            </h1>
            <div className="text-xs font-medium uppercase tracking-widest text-zinc-400">
              Zero-Based Budgeting
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm space-y-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">總薪水 (Total Salary)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-medium">$</span>
                <input 
                  type="number" 
                  value={salary || ''} 
                  onChange={(e) => setSalary(Number(e.target.value))}
                  placeholder="輸入你的月薪..."
                  className="w-full pl-8 pr-4 py-2 bg-zinc-50 border-none rounded-xl focus:ring-2 focus:ring-zinc-900 transition-all text-lg font-semibold"
                />
              </div>
            </div>

            <div className={cn(
              "p-4 rounded-2xl border transition-all duration-500 flex flex-col justify-center",
              remaining === 0 && salary > 0 
                ? "bg-emerald-50 border-emerald-200 text-emerald-900" 
                : remaining < 0 
                  ? "bg-rose-50 border-rose-200 text-rose-900"
                  : "bg-zinc-900 border-zinc-800 text-white"
            )}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-70">待分配金額</span>
                {remaining === 0 && salary > 0 ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : remaining < 0 ? (
                  <AlertCircle className="w-4 h-4" />
                ) : null}
              </div>
              <div className="text-2xl font-bold tabular-nums">
                ${remaining.toLocaleString()}
              </div>
              {remaining === 0 && salary > 0 && (
                <p className="text-[10px] mt-1 font-medium">完美！每一分錢都到位了。</p>
              )}
            </div>
          </div>

          {/* Visualization Section */}
          {salary > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-zinc-50 rounded-2xl p-4 border border-zinc-200 flex flex-col md:flex-row items-center gap-6"
            >
              <div className="w-full h-40 md:w-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={60}
                      paddingAngle={4}
                      dataKey="value"
                      animationDuration={800}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2">
                {categories.map(cat => {
                  const amount = cat.items.reduce((sum, item) => sum + item.amount, 0);
                  const percentage = salary > 0 ? ((amount / salary) * 100).toFixed(1) : 0;
                  return (
                    <div key={cat.id} className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", cat.color)} />
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase leading-none">{cat.title}</span>
                        <span className="text-xs font-bold text-zinc-700">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
                {remaining > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-zinc-200" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase leading-none">待分配</span>
                      <span className="text-xs font-bold text-zinc-700">{((remaining / salary) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Categories Section */}
      <main className="max-w-2xl mx-auto px-4 mt-8 space-y-6">
        {categories.map((category) => (
          <motion.section 
            key={category.id}
            layout
            className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden"
          >
            <div 
              className="p-5 flex items-center justify-between cursor-pointer hover:bg-zinc-50 transition-colors"
              onClick={() => toggleExpand(category.id)}
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg", category.color)}>
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900">{category.title}</h3>
                  <p className="text-xs text-zinc-500 font-medium">{category.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-bold text-zinc-900">
                    ${category.items.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase">已分配</div>
                </div>
                {expanded[category.id] ? <ChevronUp className="w-4 h-4 text-zinc-300" /> : <ChevronDown className="w-4 h-4 text-zinc-300" />}
              </div>
            </div>

            <AnimatePresence>
              {expanded[category.id] && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-zinc-100"
                >
                  <div className="p-5 space-y-3">
                    {category.items.map((item) => (
                      <motion.div 
                        key={item.id}
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex items-center gap-2 sm:gap-3 group"
                      >
                        <input 
                          type="text" 
                          value={item.name}
                          onChange={(e) => updateItem(category.id, item.id, { name: e.target.value })}
                          placeholder="項目名稱"
                          className="flex-1 min-w-0 bg-zinc-50 border-none rounded-xl px-3 sm:px-4 py-2 text-sm focus:ring-2 focus:ring-zinc-900 transition-all"
                        />
                        <div className="relative w-24 sm:w-32 flex-shrink-0">
                          <span className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-[10px] sm:text-xs">$</span>
                          <input 
                            type="number" 
                            value={item.amount || ''}
                            onChange={(e) => updateItem(category.id, item.id, { amount: Number(e.target.value) })}
                            placeholder="金額"
                            className="w-full pl-5 sm:pl-7 pr-2 sm:pr-3 py-2 bg-zinc-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-zinc-900 transition-all text-right tabular-nums"
                          />
                        </div>
                        <button 
                          onClick={() => removeItem(category.id, item.id)}
                          className="p-2 text-zinc-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all md:opacity-0 md:group-hover:opacity-100 flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                    
                    <button 
                      onClick={() => addItem(category.id)}
                      className="w-full py-3 border-2 border-dashed border-zinc-100 rounded-2xl text-zinc-400 hover:text-zinc-600 hover:border-zinc-200 hover:bg-zinc-50 transition-all flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      新增項目
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ))}
      </main>

      {/* Sticky Bottom Status Bar for Mobile */}
      <div className="fixed bottom-6 left-4 right-4 z-50 md:hidden">
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className={cn(
            "glass-card rounded-2xl p-4 flex items-center justify-between shadow-2xl border-zinc-200",
            remaining === 0 && salary > 0 ? "bg-emerald-500 text-white border-none" : "bg-white/90"
          )}
        >
          <div className="flex flex-col">
            <span className={cn("text-[10px] font-bold uppercase tracking-wider", remaining === 0 && salary > 0 ? "text-emerald-100" : "text-zinc-400")}>
              待分配金額
            </span>
            <span className="text-xl font-bold tabular-nums">
              ${remaining.toLocaleString()}
            </span>
          </div>
          {remaining === 0 && salary > 0 ? (
            <div className="bg-white/20 p-2 rounded-full">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
          ) : (
            <div className={cn("p-2 rounded-full", remaining < 0 ? "bg-rose-100" : "bg-zinc-100")}>
              {remaining < 0 ? <AlertCircle className="w-6 h-6 text-rose-500" /> : <Wallet className="w-6 h-6 text-zinc-400" />}
            </div>
          )}
        </motion.div>
      </div>

      {/* Footer Info */}
      <footer className="max-w-2xl mx-auto px-4 mt-12 text-center space-y-4 opacity-50">
        <p className="text-xs font-medium text-zinc-500">
          零基預算的核心是將每一分收入都賦予意義。<br/>
          當「待分配金額」為 0 時，代表你完全掌控了你的財務。
        </p>
        <div className="flex justify-center gap-4">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter">
            <div className="w-2 h-2 rounded-full bg-emerald-500" /> 未來
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter">
            <div className="w-2 h-2 rounded-full bg-blue-500" /> 後勤
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter">
            <div className="w-2 h-2 rounded-full bg-rose-500" /> 心戰
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter">
            <div className="w-2 h-2 rounded-full bg-amber-500" /> 預備
          </div>
        </div>
      </footer>
    </div>
  );
}
