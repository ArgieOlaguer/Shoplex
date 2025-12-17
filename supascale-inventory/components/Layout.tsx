import React from 'react';
import { LayoutDashboard, Package, Settings, Database, BrainCircuit } from 'lucide-react';
import { ViewMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Database className="text-blue-400" />
            <span>SupaScale</span>
          </div>
          <p className="text-slate-400 text-xs mt-1">Inventory Management</p>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2">
          <button
            onClick={() => onNavigate(ViewMode.DASHBOARD)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === ViewMode.DASHBOARD
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </button>

          <button
            onClick={() => onNavigate(ViewMode.PRODUCTS)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === ViewMode.PRODUCTS
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Package size={20} />
            <span className="font-medium">Products</span>
          </button>
          
          <button
            onClick={() => onNavigate(ViewMode.DATA_MINING)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === ViewMode.DATA_MINING
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BrainCircuit size={20} />
            <span className="font-medium">Data Mining</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 text-slate-400 px-4 py-2">
            <Settings size={18} />
            <span className="text-sm">v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
          <h1 className="text-lg font-semibold text-slate-700">
            {currentView === ViewMode.DASHBOARD && 'Analytics Overview'}
            {currentView === ViewMode.PRODUCTS && 'Product Inventory'}
            {currentView === ViewMode.DATA_MINING && 'Data Mining & AI'}
          </h1>
          <div className="flex items-center gap-4">
             <div className="text-sm text-slate-500">Connected to Supabase</div>
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-slate-50 p-6">
          <div className="max-w-7xl mx-auto h-full flex flex-col">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
