import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  LayoutDashboard, 
  PlusCircle, 
  FileText, 
  Settings, 
  ChevronRight,
  Clock,
  AlertCircle,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, Schedule, ViewType } from './types';
import { dbService } from './services/db';
import { cn } from './lib/utils';

// Views
import Dashboard from './views/Dashboard';
import Members from './views/Members';
import Scales from './views/Scales';
import CalendarView from './views/CalendarView';
import Control from './views/Control';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [preSelectedDate, setPreSelectedDate] = useState<string | undefined>();
  const [members, setMembers] = useState<Member[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const handleNavigate = (view: ViewType, date?: string) => {
    setPreSelectedDate(date);
    setCurrentView(view);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [m, s] = await Promise.all([
        dbService.getMembers(),
        dbService.getSchedules()
      ]);
      setMembers(m);
      setSchedules(s);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Membros', icon: Users },
    { id: 'scales', label: 'Nova Escala', icon: PlusCircle },
    { id: 'calendar', label: 'Calendário', icon: Calendar },
    { id: 'control', label: 'Relatórios', icon: FileText },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-white border-r border-slate-200 flex flex-col z-20">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 royal-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-royal-700/20 overflow-hidden">
              {/* Note: The Facebook link provided (https://www.facebook.com/photo/?fbid=158847423868036) is not a direct image URL. 
                  Using a high-quality placeholder for now. Please replace with a direct link or local file. */}
              <img 
                src="https://picsum.photos/seed/projev/200/200" 
                alt="PRO JÉV Logo" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer" 
              />
            </div>
            <div>
              <h1 className="font-bold text-xl text-slate-900 leading-tight">PRO JÉV</h1>
              <p className="text-xs text-slate-500 font-medium tracking-wider">PROTOCOLOS</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id as ViewType)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group",
                  currentView === item.id 
                    ? "bg-royal-50 text-royal-700 shadow-sm" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-colors",
                  currentView === item.id ? "text-royal-600" : "text-slate-400 group-hover:text-slate-600"
                )} />
                <span className="font-medium">{item.label}</span>
                {currentView === item.id && (
                  <motion.div layoutId="activeNav" className="ml-auto">
                    <ChevronRight className="w-4 h-4" />
                  </motion.div>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-slate-100">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-bottom border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-900 capitalize">
              {navItems.find(i => i.id === currentView)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-bold text-slate-900">Admin</span>
              <span className="text-xs text-slate-500">Gestor de Protocolo</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://picsum.photos/seed/admin/100/100" alt="Avatar" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        {/* View Container */}
        <div className="flex-1 overflow-y-auto p-8 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="w-8 h-8 border-4 border-royal-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {currentView === 'dashboard' && <Dashboard members={members} schedules={schedules} onNavigate={handleNavigate} />}
                  {currentView === 'members' && <Members members={members} onUpdate={loadData} />}
                  {currentView === 'scales' && <Scales members={members} schedules={schedules} onUpdate={loadData} initialDate={preSelectedDate} />}
                  {currentView === 'calendar' && <CalendarView members={members} schedules={schedules} onUpdate={loadData} onNavigate={handleNavigate} />}
                  {currentView === 'control' && <Control members={members} schedules={schedules} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="py-6 px-8 bg-white border-t border-slate-200 text-center text-slate-400 text-sm font-medium">
          Criada pela <span className="text-royal-600 font-bold">FENIX INNOVATION 2026</span>
        </footer>
      </main>
    </div>
  );
}
