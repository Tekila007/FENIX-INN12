import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  BarChart3, 
  ShieldCheck, 
  Settings,
  Users,
  Calendar,
  ChevronRight,
  Printer,
  Share2,
  X,
  CheckCircle2,
  AlertCircle,
  Mail,
  MessageCircle,
  Bluetooth
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, Schedule } from '../types';
import { cn } from '../lib/utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ControlProps {
  members: Member[];
  schedules: Schedule[];
}

export default function Control({ members, schedules }: ControlProps) {
  const [activeReport, setActiveReport] = useState<string | null>(null);

  const exportToExcel = (data: any[], fileName: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  };

  const [permissions, setPermissions] = useState({
    addMembers: true,
    removeMembers: true,
    editScales: true,
    generateReports: true
  });

  const generateMemberReport = (format: 'pdf' | 'excel' | 'share' | 'email') => {
    const data = members.map(m => ({
      Nome: m.name,
      Telefone: m.phone,
      Email: m.email,
      Cargo: m.role,
      Gênero: m.gender,
      Vestuário: m.clothingType,
      Fardamento: m.needsUniform ? 'Sim' : 'Não'
    }));

    if (format === 'excel') {
      exportToExcel(data, 'Relatorio_Membros_ProJev');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text("PRO JÉV - Relatório de Membros", 105, 15, { align: 'center' });
    
    autoTable(doc, {
      startY: 25,
      head: [['Nome', 'Telefone', 'Cargo', 'Gênero', 'Vestuário']],
      body: members.map(m => [m.name, m.phone, m.role, m.gender, m.clothingType]),
      theme: 'striped',
      headStyles: { fillColor: [30, 58, 138] },
    });

    if (format === 'pdf') {
      doc.save('Relatorio_Membros_ProJev.pdf');
    } else if (format === 'share') {
      const text = `*Relatório de Membros PRO JÉV*\nTotal: ${members.length} membros cadastrados.`;
      if (navigator.share) {
        navigator.share({ title: 'Relatório de Membros', text });
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      }
    } else if (format === 'email') {
      const subject = encodeURIComponent("Relatório de Membros PRO JÉV");
      const body = encodeURIComponent(`Olá,\n\nSegue o resumo do relatório de membros:\nTotal: ${members.length} membros cadastrados.\n\nAtenciosamente,\nEquipe PRO JÉV`);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }
  };

  const generateMonthlyScalesReport = (format: 'pdf' | 'share') => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlySchedules = schedules.filter(s => {
      const d = new Date(s.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text(`PRO JÉV - Escalas do Mês (${currentMonth + 1}/${currentYear})`, 105, 15, { align: 'center' });

    let y = 25;
    monthlySchedules.forEach(s => {
      const scheduledMembers = members.filter(m => s.memberIds.includes(m.id));
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Data: ${new Date(s.date).toLocaleDateString('pt-BR')}`, 14, y);
      
      autoTable(doc, {
        startY: y + 5,
        head: [['Nome', 'Cargo', 'Vestuário']],
        body: scheduledMembers.map(m => [m.name, m.role, m.clothingType]),
        theme: 'plain',
        headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0] },
      });
      
      y = (doc as any).lastAutoTable.finalY + 15;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    if (format === 'pdf') {
      doc.save(`Escalas_Mensais_${currentMonth + 1}_${currentYear}.pdf`);
    } else {
      const text = `*Escalas do Mês PRO JÉV*\nTotal de escalas: ${monthlySchedules.length}`;
      if (navigator.share) {
        navigator.share({ title: 'Escalas do Mês', text });
      }
    }
  };

  const generateStatsReport = (format: 'pdf' | 'excel') => {
    const stats = members.map(m => {
      const count = schedules.filter(s => s.memberIds.includes(m.id)).length;
      const percentage = schedules.length > 0 ? ((count / schedules.length) * 100).toFixed(1) : '0';
      return {
        Nome: m.name,
        Participações: count,
        Frequência: `${percentage}%`
      };
    });

    if (format === 'excel') {
      exportToExcel(stats, 'Estatisticas_Frequencia_ProJev');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text("PRO JÉV - Estatísticas de Frequência", 105, 15, { align: 'center' });

    autoTable(doc, {
      startY: 25,
      head: [['Nome', 'Total Participações', 'Frequência (%)']],
      body: stats.map(s => [s.Nome, s.Participações, s.Frequência]),
      theme: 'striped',
      headStyles: { fillColor: [30, 58, 138] },
    });

    doc.save('Estatisticas_Frequencia_ProJev.pdf');
  };

  const reports = [
    { id: 'members', title: 'Relatório de Membros', desc: 'Lista completa de todos os membros cadastrados.', icon: Users, color: 'bg-blue-500' },
    { id: 'scales', title: 'Escalas do Mês', desc: 'Resumo de todas as escalas realizadas no mês atual.', icon: Calendar, color: 'bg-amber-500' },
    { id: 'stats', title: 'Estatísticas de Presença', desc: 'Frequência dos membros nas escalas.', icon: BarChart3, color: 'bg-emerald-500' },
    { id: 'settings', title: 'Configurações do Sistema', desc: 'Ajustes de regras e permissões.', icon: Settings, color: 'bg-slate-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-royal-100 rounded-2xl flex items-center justify-center text-royal-700">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Área de Controle</h3>
          <p className="text-slate-500">Gestão administrativa e relatórios profissionais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-8 rounded-4xl group hover:border-royal-200 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-5">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg", report.color)}>
                  <report.icon className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 group-hover:text-royal-700 transition-colors">{report.title}</h4>
                  <p className="text-sm text-slate-500 mt-1">{report.desc}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ações Disponíveis</span>
              <div className="flex gap-2">
                {report.id === 'members' && (
                  <>
                    <button onClick={() => generateMemberReport('pdf')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-royal-600 hover:text-white transition-all" title="PDF">
                      <Download className="w-4 h-4" />
                    </button>
                    <button onClick={() => generateMemberReport('excel')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-emerald-600 hover:text-white transition-all" title="Excel">
                      <FileText className="w-4 h-4" />
                    </button>
                    <button onClick={() => generateMemberReport('share')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-amber-600 hover:text-white transition-all" title="Compartilhar">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </>
                )}
                {report.id === 'scales' && (
                  <>
                    <button onClick={() => generateMonthlyScalesReport('pdf')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-royal-600 hover:text-white transition-all" title="PDF">
                      <Download className="w-4 h-4" />
                    </button>
                    <button onClick={() => generateMonthlyScalesReport('share')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-amber-600 hover:text-white transition-all" title="Compartilhar">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </>
                )}
                {report.id === 'stats' && (
                  <>
                    <button onClick={() => generateStatsReport('pdf')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-royal-600 hover:text-white transition-all" title="PDF">
                      <Download className="w-4 h-4" />
                    </button>
                    <button onClick={() => generateStatsReport('excel')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:bg-emerald-600 hover:text-white transition-all" title="Excel">
                      <FileText className="w-4 h-4" />
                    </button>
                  </>
                )}
                {report.id === 'settings' && (
                  <button onClick={() => setActiveReport('settings')} className="text-xs font-bold text-royal-600 flex items-center gap-1 hover:underline">
                    Configurar <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* System Status Card */}
      <div className="glass-card p-8 rounded-4xl bg-slate-900 text-white overflow-hidden relative">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <h4 className="text-xl font-bold">Status do Sistema</h4>
            <p className="text-slate-400 text-sm">Sincronização em tempo real ativa com Supabase</p>
            <div className="flex items-center gap-3 mt-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold border border-emerald-500/30">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Online
              </div>
              <div className="text-xs text-slate-500 font-medium">Versão 2.4.0 Premium</div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className="text-center px-6 py-4 bg-white/5 rounded-3xl border border-white/10">
              <p className="text-2xl font-bold">{members.length}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Membros</p>
            </div>
            <div className="text-center px-6 py-4 bg-white/5 rounded-3xl border border-white/10">
              <p className="text-2xl font-bold">{schedules.length}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Escalas</p>
            </div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-royal-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {activeReport === 'settings' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveReport(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-2xl bg-white rounded-4xl shadow-2xl overflow-hidden"
            >
              <div className="royal-gradient p-8 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">Configurações do Sistema</h3>
                  <p className="text-white/70 text-sm">Ajustes de regras e limites</p>
                </div>
                <button onClick={() => setActiveReport(null)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Limite Domingo</label>
                    <input type="number" defaultValue={5} className="input-field" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Limite Semana</label>
                    <input type="number" defaultValue={3} className="input-field" />
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Permissões Admin</h4>
                  <div className="space-y-3">
                    {[
                      { id: 'addMembers', label: 'Permitir adicionar membros' },
                      { id: 'removeMembers', label: 'Permitir remover membros' },
                      { id: 'editScales', label: 'Permitir editar escalas' },
                      { id: 'generateReports', label: 'Habilitar relatórios automáticos' }
                    ].map((perm) => (
                      <div key={perm.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-sm font-medium text-slate-700">{perm.label}</span>
                        <button 
                          onClick={() => setPermissions(prev => ({ ...prev, [perm.id]: !prev[perm.id as keyof typeof permissions] }))}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-colors duration-300",
                            permissions[perm.id as keyof typeof permissions] ? "bg-royal-600" : "bg-slate-300"
                          )}
                        >
                          <motion.div 
                            animate={{ x: permissions[perm.id as keyof typeof permissions] ? 24 : 4 }}
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button onClick={() => setActiveReport(null)} className="flex-1 px-6 py-3 rounded-4xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all">
                    Cancelar
                  </button>
                  <button onClick={() => setActiveReport(null)} className="flex-1 btn-royal">
                    Salvar Configurações
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
