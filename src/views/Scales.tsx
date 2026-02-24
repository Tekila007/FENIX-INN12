import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Plus, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, Schedule } from '../types';
import { dbService } from '../services/db';
import { cn } from '../lib/utils';

interface ScalesProps {
  members: Member[];
  schedules: Schedule[];
  onUpdate: () => void;
  initialDate?: string;
}

export default function Scales({ members, schedules, onUpdate, initialDate }: ScalesProps) {
  const [selectedDate, setSelectedDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
    }
  }, [initialDate]);

  useEffect(() => {
    const existing = schedules.find(s => s.date === selectedDate);
    if (existing) {
      setSelectedMemberIds(existing.memberIds);
    } else {
      setSelectedMemberIds([]);
    }
  }, [selectedDate, schedules]);

  const handleToggleMember = (id: string) => {
    const isSunday = new Date(selectedDate).getDay() === 0;
    const limit = isSunday ? 5 : 3;

    if (selectedMemberIds.includes(id)) {
      setSelectedMemberIds(prev => prev.filter(mId => mId !== id));
    } else {
      if (selectedMemberIds.length >= limit) {
        // Limit reached
        return;
      }
      setSelectedMemberIds(prev => [...prev, id]);
    }
  };

  const handleRandomSuggest = () => {
    const isSunday = new Date(selectedDate).getDay() === 0;
    const limit = isSunday ? 5 : 3;
    
    const shuffled = [...members].sort(() => 0.5 - Math.random());
    const suggestion = shuffled.slice(0, limit).map(m => m.id);
    setSelectedMemberIds(suggestion);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      await dbService.saveSchedule({
        date: selectedDate,
        memberIds: selectedMemberIds
      });
      setSaveStatus('success');
      onUpdate();
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const isSunday = new Date(selectedDate).getDay() === 0;
  const limit = isSunday ? 5 : 3;
  const isLimitReached = selectedMemberIds.length >= limit;

  const selectedMembers = members.filter(m => selectedMemberIds.includes(m.id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Selection */}
      <div className="lg:col-span-2 space-y-8">
        <div className="glass-card p-8 rounded-4xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">Configurar Escala</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <input
                type="date"
                className="input-field py-2 w-auto font-bold text-royal-700"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
              <button 
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-4 bg-royal-50 rounded-2xl border border-royal-100 flex items-start gap-3">
            <Info className="w-5 h-5 text-royal-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-royal-800">Regras de Escala</p>
              <p className="text-royal-600">
                {isSunday 
                  ? "Domingo: Máximo de 5 membros permitidos." 
                  : "Segunda a Sábado: Máximo de 3 membros permitidos."}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Membros Disponíveis</p>
              <button 
                onClick={handleRandomSuggest}
                className="text-xs font-bold text-royal-600 hover:bg-royal-50 px-3 py-1.5 rounded-full transition-all flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Sugestão Aleatória
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {members.map((m) => {
                const isSelected = selectedMemberIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => handleToggleMember(m.id)}
                    disabled={!isSelected && isLimitReached}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-300",
                      isSelected 
                        ? "border-royal-600 bg-royal-50 shadow-sm" 
                        : isLimitReached 
                          ? "border-slate-50 bg-slate-50 opacity-50 cursor-not-allowed"
                          : "border-slate-100 hover:border-royal-200 hover:bg-slate-50"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold",
                      isSelected ? "bg-royal-600 text-white" : "bg-slate-200 text-slate-500"
                    )}>
                      {m.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("font-bold truncate", isSelected ? "text-royal-800" : "text-slate-900")}>
                        {m.name}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium uppercase">{m.role}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-royal-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Preview & Save */}
      <div className="space-y-8">
        <div className="glass-card p-8 rounded-4xl space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Resumo da Equipe</h3>
          
          <div className="space-y-4">
            {selectedMembers.length > 0 ? (
              selectedMembers.map((m) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={m.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-royal-100 flex items-center justify-center text-royal-700 text-xs font-bold">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{m.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium uppercase">{m.clothingType}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleToggleMember(m.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="py-12 text-center space-y-2">
                <Users className="w-12 h-12 text-slate-200 mx-auto" />
                <p className="text-slate-400 text-sm font-medium">Nenhum membro selecionado</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex justify-between items-center text-sm font-bold">
              <span className="text-slate-500">Total Selecionado:</span>
              <span className={cn(
                selectedMemberIds.length > limit ? "text-red-600" : "text-royal-700"
              )}>
                {selectedMemberIds.length} / {limit}
              </span>
            </div>

            <button
              disabled={isSaving || selectedMemberIds.length === 0}
              onClick={handleSave}
              className={cn(
                "w-full btn-royal h-14",
                (isSaving || selectedMemberIds.length === 0) && "opacity-50 cursor-not-allowed"
              )}
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Salvar Escala
                </>
              )}
            </button>

            <AnimatePresence>
              {saveStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl text-center text-sm font-bold flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Escala salva com sucesso!
                </motion.div>
              )}
              {saveStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 bg-red-50 text-red-700 rounded-2xl text-center text-sm font-bold flex items-center justify-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" /> Erro ao salvar escala.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
