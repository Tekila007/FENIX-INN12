import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Printer, 
  Share2, 
  Plus, 
  QrCode,
  MessageCircle,
  Mail,
  Bluetooth,
  X,
  Download,
  Calendar,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, Schedule, ViewType } from '../types';
import { cn } from '../lib/utils';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface CalendarViewProps {
  members: Member[];
  schedules: Schedule[];
  onUpdate: () => void;
  onNavigate: (view: ViewType, date?: string) => void;
}

export default function CalendarView({ members, schedules, onUpdate, onNavigate }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isPastDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    date.setHours(0, 0, 0, 0);
    return date < today;
  };

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const getScheduleForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return schedules.find(s => s.date === dateStr);
  };

  const generatePDF = (schedule: Schedule) => {
    const doc = new jsPDF();
    const scheduledMembers = members.filter(m => schedule.memberIds.includes(m.id));
    const dateFormatted = new Date(schedule.date).toLocaleDateString('pt-BR');

    const renderVia = (yOffset: number, viaTitle: string) => {
      doc.setFontSize(16);
      doc.setTextColor(30, 58, 138); // Royal Blue
      doc.text("PRO JÉV - Protocolo Jesus É Vida", 105, yOffset + 10, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(viaTitle, 105, yOffset + 16, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Escala de Protocolo: ${dateFormatted}`, 20, yOffset + 25);

      autoTable(doc, {
        startY: yOffset + 30,
        head: [['Nome', 'Cargo', 'Vestuário', 'Fardamento']],
        body: scheduledMembers.map(m => [
          m.name,
          m.role,
          m.clothingType,
          m.needsUniform ? 'Sim' : 'Não'
        ]),
        theme: 'striped',
        headStyles: { fillColor: [30, 58, 138] },
      });
    };

    // 1st Via
    renderVia(0, "1ª VIA: ARQUIVO / COORDENAÇÃO");
    
    // 2nd Via (Middle of page)
    doc.setLineDashPattern([2, 2], 0);
    doc.line(10, 145, 200, 145);
    renderVia(150, "2ª VIA: EQUIPE / MEMBROS");

    doc.save(`Escala_ProJev_${schedule.date}.pdf`);
  };

  const shareScale = async (schedule: Schedule) => {
    const scheduledMembers = members.filter(m => schedule.memberIds.includes(m.id));
    const text = `*Escala PRO JÉV - ${new Date(schedule.date).toLocaleDateString('pt-BR')}*\n\n` +
      scheduledMembers.map(m => `• ${m.name} (${m.clothingType})`).join('\n') +
      `\n\n_Gerado por PRO JÉV System_`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Escala de Protocolo',
          text: text,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      // Fallback: Copy to clipboard or open WhatsApp
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  const selectedSchedule = selectedDay ? getScheduleForDay(selectedDay) : null;
  const selectedDateStr = selectedDay ? `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}` : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Calendar Grid */}
      <div className="lg:col-span-2 space-y-6">
        <div className="glass-card p-8 rounded-4xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-slate-900">
              {monthNames[currentDate.getMonth()]} <span className="text-royal-600">{currentDate.getFullYear()}</span>
            </h3>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const schedule = getScheduleForDay(day);
              const isSelected = selectedDay === day;
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
              const isToday = new Date().toDateString() === date.toDateString();

              // Check if date is in current week
              const now = new Date();
              const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
              startOfWeek.setHours(0,0,0,0);
              const endOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 6));
              endOfWeek.setHours(23,59,59,999);
              const isCurrentWeek = date >= startOfWeek && date <= endOfWeek;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all duration-300 border-2",
                    isSelected 
                      ? "border-royal-600 bg-royal-50 text-royal-700 shadow-sm" 
                      : "border-transparent hover:bg-slate-50 text-slate-700",
                    isToday && !isSelected && "bg-royal-100/50 text-royal-800"
                  )}
                >
                  <span className="text-lg font-bold">{day}</span>
                  {schedule && (
                    <div className={cn(
                      "absolute bottom-2 w-1.5 h-1.5 rounded-full shadow-sm",
                      isCurrentWeek 
                        ? "bg-emerald-500 shadow-emerald-500/50" 
                        : "bg-amber-500 shadow-amber-500/50"
                    )} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Day Details */}
      <div className="space-y-6">
        <AnimatePresence mode="wait">
          {selectedDay ? (
            <motion.div
              key={selectedDay}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card p-8 rounded-4xl space-y-6"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Detalhes do Dia</p>
                <h4 className="text-xl font-bold text-slate-900">
                  {selectedDay} de {monthNames[currentDate.getMonth()]}
                </h4>
              </div>

              {selectedSchedule ? (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-royal-600 uppercase tracking-widest">Equipe Escalada</p>
                    <div className="space-y-3">
                      {members.filter(m => selectedSchedule.memberIds.includes(m.id)).map(m => (
                        <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-royal-100 flex items-center justify-center text-royal-700 text-xs font-bold">
                              {m.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{m.name}</p>
                              <p className="text-[10px] text-slate-500 font-medium uppercase">{m.clothingType}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4">
                    <button 
                      onClick={() => generatePDF(selectedSchedule)}
                      className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-slate-50 hover:bg-royal-50 hover:text-royal-700 transition-all group border border-slate-100"
                    >
                      <Printer className="w-6 h-6 text-slate-400 group-hover:text-royal-600" />
                      <span className="text-xs font-bold">Imprimir</span>
                    </button>
                    <button 
                      onClick={() => setIsShareModalOpen(true)}
                      className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-slate-50 hover:bg-royal-50 hover:text-royal-700 transition-all group border border-slate-100"
                    >
                      <Share2 className="w-6 h-6 text-slate-400 group-hover:text-royal-600" />
                      <span className="text-xs font-bold">Compartilhar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <p className="text-slate-500 font-medium">Nenhuma escala para este dia.</p>
                  <div className="space-y-3 w-full">
                    <button 
                      disabled={isPastDate(selectedDay)}
                      onClick={() => {
                        onNavigate('scales', selectedDateStr);
                      }}
                      className={cn(
                        "btn-royal w-full",
                        isPastDate(selectedDay) && "opacity-50 cursor-not-allowed bg-slate-400 hover:bg-slate-400"
                      )}
                    >
                      <Plus className="w-5 h-5" />
                      Criar Grupo
                    </button>
                    {isPastDate(selectedDay) && (
                      <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider">
                        Não é possível criar grupo em datas passadas.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="glass-card p-12 rounded-4xl text-center space-y-4">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                <Info className="w-8 h-8" />
              </div>
              <p className="text-slate-500 font-medium">Selecione um dia no calendário para ver detalhes.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && selectedSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShareModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-md bg-white rounded-4xl shadow-2xl overflow-hidden"
            >
              <div className="royal-gradient p-8 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">Compartilhar</h3>
                  <p className="text-white/70 text-sm">Escala de {new Date(selectedSchedule.date).toLocaleDateString('pt-BR')}</p>
                </div>
                <button onClick={() => setIsShareModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* QR Code Section */}
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-white rounded-3xl shadow-xl border border-slate-100">
                    <QRCodeSVG 
                      value={`PROJEV-SCALE-${selectedSchedule.date}`} 
                      size={180}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">QR Code da Escala</p>
                </div>

                {/* Share Options */}
                <div className="grid grid-cols-3 gap-4">
                  <button 
                    onClick={() => shareScale(selectedSchedule)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-all group"
                  >
                    <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">WhatsApp</span>
                  </button>
                  <button 
                    onClick={() => shareScale(selectedSchedule)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-blue-50 text-slate-600 hover:text-blue-700 transition-all group"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <Mail className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">Email</span>
                  </button>
                  <button 
                    onClick={() => shareScale(selectedSchedule)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 transition-all group"
                  >
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <Bluetooth className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">Bluetooth</span>
                  </button>
                </div>

                <button 
                  onClick={() => generatePDF(selectedSchedule)}
                  className="w-full btn-royal"
                >
                  <Download className="w-5 h-5" />
                  Baixar Relatório PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
