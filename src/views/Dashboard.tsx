import React from 'react';
import { 
  Users, 
  Calendar, 
  Clock, 
  PlusCircle, 
  FileText, 
  Settings,
  ShieldCheck,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { Member, Schedule, ViewType } from '../types';
import { cn } from '../lib/utils';

interface DashboardProps {
  members: Member[];
  schedules: Schedule[];
  onNavigate: (view: ViewType) => void;
}

export default function Dashboard({ members, schedules, onNavigate }: DashboardProps) {
  // Stats
  const totalMembers = members.length;
  const totalDaysWithScales = schedules.length;
  
  // Scales this week
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  const endOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 6));
  
  const weeklyScales = schedules.filter(s => {
    const d = new Date(s.date);
    return d >= startOfWeek && d <= endOfWeek;
  }).length;

  // Next Event
  const nextEvent = [...schedules]
    .filter(s => new Date(s.date) >= new Date(new Date().setHours(0,0,0,0)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const nextEventMembers = nextEvent 
    ? members.filter(m => nextEvent.memberIds.includes(m.id))
    : [];

  const stats = [
    { id: 'members', label: 'Membros Cadastrados', value: totalMembers, icon: Users, color: 'bg-blue-500' },
    { id: 'calendar', label: 'Dias com Escalas', value: totalDaysWithScales, icon: Calendar, color: 'bg-amber-500' },
    { id: 'calendar', label: 'Escalas da Semana', value: weeklyScales, icon: Clock, color: 'bg-emerald-500' },
  ];

  const shortcuts = [
    { id: 'scales', label: 'Nova Escala', icon: PlusCircle, desc: 'Criar escala semanal' },
    { id: 'calendar', label: 'Calendário', icon: Calendar, desc: 'Ver escalas mensais' },
    { id: 'members', label: 'Membros', icon: Users, desc: 'Gerenciar equipe' },
    { id: 'control', label: 'Relatórios', icon: FileText, desc: 'Gerar documentos' },
    { id: 'control', label: 'Control', icon: ShieldCheck, desc: 'Área Administrativa' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.button
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate(stat.id as ViewType)}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-6 rounded-4xl flex items-center gap-5 text-left w-full transition-all duration-300 hover:border-royal-200 hover:bg-royal-50/50"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg", stat.color)}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shortcuts */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Atalhos Rápidos
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {shortcuts.map((item, idx) => (
              <motion.button
                key={idx}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate(item.id as ViewType)}
                className="glass-card p-6 rounded-4xl text-left group transition-all duration-300 hover:border-royal-200 hover:bg-royal-50/50"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 mb-4 group-hover:bg-royal-600 group-hover:text-white transition-colors">
                  <item.icon className="w-6 h-6" />
                </div>
                <p className="font-bold text-slate-900 group-hover:text-royal-700">{item.label}</p>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Next Event Alert */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Próximo Evento
          </h3>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "glass-card p-8 rounded-4xl relative overflow-hidden",
              nextEvent ? "border-royal-200 bg-royal-50/30" : "border-slate-200"
            )}
          >
            {nextEvent ? (
              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="px-4 py-1.5 bg-royal-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                    Confirmado
                  </div>
                  <p className="text-sm font-bold text-royal-700">
                    {new Date(nextEvent.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Equipe Escalada</p>
                  <div className="space-y-3">
                    {nextEventMembers.map(m => (
                      <div key={m.id} className="flex items-center justify-between bg-white/60 p-3 rounded-2xl border border-white">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                            <img src={`https://picsum.photos/seed/${m.id}/100/100`} alt="" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{m.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium uppercase">{m.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-royal-600 uppercase">{m.clothingType}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-royal-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-royal-700">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-bold">19:00h</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('calendar')}
                    className="text-xs font-bold text-royal-600 hover:underline flex items-center gap-1"
                  >
                    Ver detalhes <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <p className="text-slate-500 font-medium">Nenhum evento agendado</p>
                <button 
                  onClick={() => onNavigate('scales')}
                  className="text-sm font-bold text-royal-600 hover:underline"
                >
                  Criar primeira escala
                </button>
              </div>
            )}
            
            {/* Background Decoration */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-royal-600/5 rounded-full blur-3xl"></div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
