import React, { useState } from 'react';
import { 
  Search, 
  UserPlus, 
  Edit2, 
  Trash2, 
  X, 
  Check,
  Filter,
  Phone,
  Mail,
  MapPin,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member } from '../types';
import { dbService } from '../services/db';
import { cn } from '../lib/utils';

interface MembersProps {
  members: Member[];
  onUpdate: () => void;
}

export default function Members({ members, onUpdate }: MembersProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState<string>('Todos');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<Member, 'id'>>({
    name: '',
    phone: '',
    email: '',
    address: '',
    role: '',
    gender: 'Masculino',
    clothingType: 'Camisa',
    needsUniform: false
  });

  const handleOpenForm = (member?: Member) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        name: member.name,
        phone: member.phone,
        email: member.email,
        address: member.address,
        role: member.role,
        gender: member.gender,
        clothingType: member.clothingType,
        needsUniform: member.needsUniform
      });
    } else {
      setEditingMember(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        role: '',
        gender: 'Masculino',
        clothingType: 'Camisa',
        needsUniform: false
      });
    }
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMember) {
        await dbService.updateMember(editingMember.id, formData);
      } else {
        await dbService.addMember(formData);
      }
      onUpdate();
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error saving member:", error);
    }
  };

  const handleDelete = async (id: string) => {
    await dbService.deleteMember(id);
    onUpdate();
    setIsDeleting(null);
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         m.phone.includes(searchTerm);
    const matchesGender = genderFilter === 'Todos' || m.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  const clothingOptions = {
    Masculino: ['Camisa', 'Calça', 'Fato Completo'],
    Feminino: ['Saia', 'Camisa', 'Vestido Completo']
  };

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nome ou telefone..."
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            className="input-field py-2 w-auto"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
          >
            <option value="Todos">Todos Gêneros</option>
            <option value="Masculino">Masculino</option>
            <option value="Feminino">Feminino</option>
          </select>
          
          <button onClick={() => handleOpenForm()} className="btn-royal whitespace-nowrap">
            <UserPlus className="w-5 h-5" />
            Novo Membro
          </button>
        </div>
      </div>

      {/* Members Table */}
      <div className="glass-card rounded-4xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Membro</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Contato</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Cargo</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Gênero</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Vestuário</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredMembers.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-royal-100 flex items-center justify-center text-royal-700 font-bold">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Phone className="w-3 h-3" /> {m.phone}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Mail className="w-3 h-3" /> {m.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full uppercase">
                      {m.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 text-[10px] font-bold rounded-full uppercase",
                      m.gender === 'Masculino' ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700"
                    )}>
                      {m.gender}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-700">{m.clothingType}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenForm(m)}
                        className="p-2 text-slate-400 hover:text-royal-600 hover:bg-royal-50 rounded-xl transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setIsDeleting(m.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                    Nenhum membro encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-4xl shadow-2xl overflow-hidden"
            >
              <div className="royal-gradient p-8 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{editingMember ? 'Editar Membro' : 'Novo Membro'}</h3>
                  <p className="text-white/70 text-sm">Preencha as informações do protocolo</p>
                </div>
                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome Completo</label>
                    <input
                      required
                      type="text"
                      className="input-field"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Telefone</label>
                    <input
                      required
                      type="tel"
                      className="input-field"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email</label>
                    <input
                      required
                      type="email"
                      className="input-field"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Cargo</label>
                    <input
                      required
                      type="text"
                      className="input-field"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Morada (Endereço)</label>
                    <input
                      required
                      type="text"
                      className="input-field"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Gênero</label>
                    <div className="flex gap-4">
                      {['Masculino', 'Feminino'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setFormData({ 
                            ...formData, 
                            gender: g as 'Masculino' | 'Feminino',
                            clothingType: clothingOptions[g as 'Masculino' | 'Feminino'][0]
                          })}
                          className={cn(
                            "flex-1 py-3 rounded-2xl border-2 font-bold text-sm transition-all",
                            formData.gender === g 
                              ? "border-royal-600 bg-royal-50 text-royal-700" 
                              : "border-slate-100 text-slate-400 hover:border-slate-200"
                          )}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tipo de Roupa</label>
                    <select
                      className="input-field"
                      value={formData.clothingType}
                      onChange={(e) => setFormData({ ...formData, clothingType: e.target.value })}
                    >
                      {clothingOptions[formData.gender].map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <input
                    type="checkbox"
                    id="needsUniform"
                    className="w-5 h-5 rounded-lg border-slate-300 text-royal-600 focus:ring-royal-500"
                    checked={formData.needsUniform}
                    onChange={(e) => setFormData({ ...formData, needsUniform: e.target.checked })}
                  />
                  <label htmlFor="needsUniform" className="text-sm font-medium text-slate-600">
                    Necessita de fardamento da igreja
                  </label>
                </div>

                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 px-6 py-3 rounded-4xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-royal"
                  >
                    {editingMember ? 'Salvar Alterações' : 'Cadastrar Membro'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-md bg-white rounded-4xl p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <Trash2 className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Confirmar Exclusão</h3>
                <p className="text-slate-500 mt-2">Tem certeza que deseja remover este membro? Esta ação não pode ser desfeita.</p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setIsDeleting(null)}
                  className="flex-1 px-6 py-3 rounded-4xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDelete(isDeleting)}
                  className="flex-1 px-6 py-3 rounded-4xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
