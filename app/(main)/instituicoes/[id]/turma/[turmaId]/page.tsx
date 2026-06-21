"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { DatePicker } from "@/components/application/date-picker/date-picker";
import { ChevronRight, Calendar, UploadCloud, MoreVertical, Pencil, Archive, Trash2, Plus, Clock, Settings } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { parseDate } from "@internationalized/date";
import { DateRangePicker } from "@/components/application/date-picker/date-range-picker";
import { TimePicker } from "@/components/application/time-picker";
import { PlanejamentoTable } from "@/components/planejamento/planejamento-table";

// Modais de Ação
import { ArchiveClassModal } from "@/components/classes/archive-class-modal";
import { DeleteClassModal } from "@/components/classes/delete-class-modal";

type DayCode = "Seg" | "Ter" | "Qua" | "Qui" | "Sex" | "Sáb";

export default function TurmaDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const institutionId = params.id as string;
  const turmaId = params.turmaId as string;
  const supabase = createClient();

  // Estados Globais
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"Info" | "Plan">("Plan");
  const [isSaving, setIsSaving] = useState(false);

  // Controle de Dropdown
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Controle de Modais
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Institution Parent State
  const [institutionName, setInstitutionName] = useState("Instituições");

  // Dados originais vindo do BD para Rollback
  const [originalData, setOriginalData] = useState<any>(null);

  // States do Form
  const [formData, setFormData] = useState({
    name: "",
    number_of_students: "",
    format: "Presencial" as "Presencial" | "Online",
    materials: "",
    start_date: "",
    end_date: "",
    subjects: "",
    notes: ""
  });
  const [selectedDays, setSelectedDays] = useState<DayCode[]>([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [sem2StartDate, setSem2StartDate] = useState("");
  const [sem2EndDate, setSem2EndDate] = useState("");

  const daysOfWeek: DayCode[] = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  // Click Outside do Dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Turma Data
  useEffect(() => {
    const fetchClass = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('classes')
        .select('*, institutions(name)')
        .eq('id', turmaId)
        .maybeSingle();

      if (error) {
        console.error("Erro no fetch", error);
        alert(`Supabase Error [${error.code}]: ${error.message}`);
        setLoading(false);
        return;
      }

      if (!data) {
        alert("A turma solicitada não foi encontrada ou foi excluída.");
        router.push('/instituicoes');
        return;
      }

      if (data) {
        if (data.institutions && data.institutions.name) {
          setInstitutionName(data.institutions.name);
        } else if (data.type === 'private' || !data.institution_id) {
          setInstitutionName("Aulas Particulares");
        } else {
          setInstitutionName("Instituições");
        }
        
        const rules = data.schedule_rules || {};
        
        const mappedData = {
          name: data.name || "",
          number_of_students: data.number_of_students ? data.number_of_students.toString() : "",
          format: data.format === 'online' ? "Online" as const : "Presencial" as const,
          materials: data.materials || "",
          start_date: data.start_date || "",
          end_date: data.end_date || "",
          subjects: data.subjects?.[0] || "", // Assuming single initially based on our nova-turma form select
          notes: data.notes || ""
        };

        setFormData(mappedData);
        setSelectedDays(rules.days || []);
        setStartTime(rules.startTime || "");
        setEndTime(rules.endTime || "");
        setSem2StartDate(rules.sem2Start || "");
        setSem2EndDate(rules.sem2End || "");

        // Save clone for rollback functionality
        setOriginalData({ mappedData, selectedDays: rules.days || [], startTime: rules.startTime || "", endTime: rules.endTime || "", sem2Start: rules.sem2Start || "", sem2End: rules.sem2End || "" });
      }
      setLoading(false);
    };

    if (turmaId) fetchClass();
  }, [turmaId, supabase]);

  const toggleDay = (day: DayCode) => {
    if (!isEditing) return;
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const cancelEdit = () => {
    // Reverter para os dados pegos do banco de dados na montagem
    if (originalData) {
      setFormData(originalData.mappedData);
      setSelectedDays(originalData.selectedDays);
      setStartTime(originalData.startTime);
      setEndTime(originalData.endTime);
      setSem2StartDate(originalData.sem2Start);
      setSem2EndDate(originalData.sem2End);
    }
    setIsEditing(false);
  };

  const handleSaveChanges = async () => {
    if (!formData.name) {
      alert("O nome da turma é obrigatório");
      return;
    }

    setIsSaving(true);
    const schedule_rules = { 
       days: selectedDays, 
       startTime, 
       endTime,
       sem1Start: formData.start_date,
       sem1End: formData.end_date,
       sem2Start: sem2StartDate,
       sem2End: sem2EndDate
    };

    const { error } = await supabase.from('classes').update({
      name: formData.name,
      number_of_students: formData.number_of_students ? parseInt(formData.number_of_students) : null,
      format: formData.format === 'Online' ? 'online' : 'presential',
      materials: formData.materials,
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
      subjects: formData.subjects ? [formData.subjects] : [],
      schedule_rules: schedule_rules,
      notes: formData.notes
    }).eq('id', turmaId);

    if (error) {
      alert("Falha ao salvar edições: " + error.message);
    } else {
      // Sync original fallback cache with successfully saved state
      setOriginalData({ mappedData: formData, selectedDays, startTime, endTime, sem2Start: sem2StartDate, sem2End: sem2EndDate });
      setIsEditing(false);
    }
    setIsSaving(false);
  };

  const handleArchive = async () => {
    const { error } = await supabase.from('classes').update({ is_archived: true }).eq('id', turmaId);
    if (!error) {
      setIsArchiveModalOpen(false);
      router.push(`/instituicoes`);
    } else {
      alert("Erro ao arquivar: " + error.message);
    }
  };

  const handleDelete = async () => {
    const { error } = await supabase.from('classes').delete().eq('id', turmaId);
    if (!error) {
      setIsDeleteModalOpen(false);
      router.push(`/instituicoes`);
    } else {
      alert("Erro ao excluir: " + error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col w-full h-full p-6 lg:p-10 relative">
        <div className="flex-1 flex flex-col relative overflow-visible">
          <div className="w-40 h-4 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse mb-6"></div>
          
          <div className="flex justify-between items-start mb-8">
            <div className="flex flex-col gap-3">
              <div className="w-64 h-8 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
              <div className="w-80 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md animate-pulse"></div>
            </div>
          </div>
          
          <div className="flex gap-6 border-b border-[#E5E7EB] dark:border-[#374151] mb-8 pb-1">
            <div className="w-24 h-6 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse"></div>
            <div className="w-28 h-6 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md animate-pulse"></div>
          </div>
          
          <div className="flex flex-col bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl p-8 min-h-[400px] animate-pulse shadow-sm">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex flex-col md:flex-row md:items-center gap-4 py-6 border-b border-[#E5E7EB] dark:border-[#374151] last:border-0">
                 <div className="w-40 h-4 bg-[#F3F4F6] dark:bg-[#374151] rounded-md"></div>
                 <div className="w-full md:max-w-[500px] h-10 bg-[#F9FAFB] dark:bg-[#111827] rounded-xl border border-[#E5E7EB] dark:border-[#374151]"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full p-6 lg:p-10 relative animate-in fade-in duration-500">
      {/* Container Principal */}
      <div className="flex-1 flex flex-col relative overflow-visible">
        
        {/* Breadcrumb Título */}
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-6">
          <button 
             onClick={() => router.push('/instituicoes')}
             className="hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors"
          >
             {institutionName}
          </button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">{formData.name}</span>
        </div>

        {/* Hero Area */}
        <div className="mb-8">
          <h1 className="text-[28px] font-bold text-[#111827] dark:text-white leading-tight mb-2 flex items-center gap-3">
             {formData.name}
             {isEditing && <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F9F5FF] text-[#7F56D9] border border-[#E9D7FE] dark:bg-[#7F56D9]/10">Modo de Edição</span>}
          </h1>
          <p className="text-[15px] font-medium text-[#6B7280]">
             {isEditing ? "Altere as informações da sua turma." : "Visualize e gerencie todos os dados da sua turma."}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-6 border-b border-[#E5E7EB] dark:border-[#374151] mb-8">
          <button 
             onClick={() => setActiveTab("Plan")}
             className={`pb-3 text-[14px] font-semibold border-b-2 transition-all ${activeTab === 'Plan' ? 'text-[#7F56D9] border-[#7F56D9]' : 'text-[#6B7280] dark:text-[#9CA3AF] border-transparent hover:text-[#374151] dark:hover:text-[#D1D5DB]'}`}
          >
             Planejamentos
          </button>
          <button 
             onClick={() => setActiveTab("Info")}
             className={`pb-3 text-[14px] font-semibold border-b-2 transition-all ${activeTab === 'Info' ? 'text-[#7F56D9] border-[#7F56D9]' : 'text-[#6B7280] dark:text-[#9CA3AF] border-transparent hover:text-[#374151] dark:hover:text-[#D1D5DB]'}`}
          >
             Informações
          </button>
        </div>

        {/* Content Area */}
        {activeTab === "Info" && (
          <div className="bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl shadow-sm mb-12">
            
            {/* Header do Card (com Dropdown 3 dots) */}
            <div className="px-8 py-5 border-b border-[#E5E7EB] dark:border-[#374151] flex justify-between items-center relative">
              <div className="flex flex-col">
                 <h2 className="text-[18px] font-semibold text-[#111827] dark:text-white">Informações da turma</h2>
                 <p className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Veja aqui todos os dados da sua turma
                 </p>
              </div>

              {/* Botão Options */}
              <div className="relative" ref={menuRef}>
                 <button 
                   onClick={() => setIsMenuOpen(!isMenuOpen)}
                   className="p-2 border border-[#E5E7EB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#111827] text-[#6B7280] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-all shadow-sm"
                 >
                    <MoreVertical className="w-5 h-5" />
                 </button>

                 {/* Dropdown Menu */}
                 {isMenuOpen && (
                   <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-xl shadow-lg z-50 py-1.5 animate-in fade-in zoom-in-95 duration-100">
                      <button 
                         onClick={() => { setIsEditing(true); setIsMenuOpen(false); }}
                         className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors"
                      >
                         <Pencil className="w-[16px] h-[16px] text-[#6B7280]" />
                         Editar
                      </button>
                      <button 
                         onClick={() => { setIsArchiveModalOpen(true); setIsMenuOpen(false); }}
                         className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors"
                      >
                         <Archive className="w-[16px] h-[16px] text-[#6B7280]" />
                         Arquivar
                      </button>
                      <div className="h-[1px] bg-[#E5E7EB] dark:bg-[#374151] my-1 w-full" />
                      <button 
                         onClick={() => { setIsDeleteModalOpen(true); setIsMenuOpen(false); }}
                         className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#EF4444] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-red-900/20 transition-colors"
                      >
                         <Trash2 className="w-[16px] h-[16px]" />
                         Excluir
                      </button>
                   </div>
                 )}
              </div>
            </div>

            {/* Form Fields - Cada Row é um Grid Left/Right */}
            <div className={`flex flex-col ${!isEditing ? 'opacity-90' : ''}`}>
              
              {/* Nome da turma */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Nome da turma</span>
                <Input 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e as string})} 
                  placeholder="Escreva o nome da turma" 
                  className={`max-w-[500px] ${!isEditing ? 'bg-[#F9FAFB] dark:bg-[#111827] pointer-events-none border-transparent font-medium' : ''}`}
                  disabled={!isEditing}
                />
              </div>

              {/* Número de alunos */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                  Número de alunos <span className="text-[#6B7280] font-normal">(opcional)</span>
                </span>
                <Input 
                  value={formData.number_of_students} 
                  onChange={(e) => setFormData({...formData, number_of_students: e as string})} 
                  placeholder={!isEditing && !formData.number_of_students ? "Não especificado" : "Ex: 32"} 
                  className={`max-w-[500px] ${!isEditing ? 'bg-[#F9FAFB] dark:bg-[#111827] pointer-events-none border-transparent font-medium' : ''}`}
                  type="number"
                  disabled={!isEditing}
                />
              </div>

              {/* Disciplinas lecionadas */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Disciplinas lecionadas</span>
                <select
                  value={formData.subjects}
                  onChange={e => setFormData({...formData, subjects: e.target.value})}
                  disabled={!isEditing}
                  className={`max-w-[500px] w-full px-3 py-2.5 rounded-lg shadow-sm text-[14px] outline-none focus:ring-2 focus:ring-[#7F56D9] appearance-none ${!isEditing ? 'bg-[#F9FAFB] dark:bg-[#111827] pointer-events-none border-transparent font-medium text-[#111827] dark:text-white' : 'bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563] text-[#111827] dark:text-[#D1D5DB]'}`}
                >
                  <option value="">{!isEditing && !formData.subjects ? "Não preenchido" : "Selecione as disciplinas"}</option>
                  <option value="Matematica">Matemática</option>
                  <option value="Fisica">Física</option>
                  <option value="Ingles">Inglês</option>
                  <option value="Espanhol">Espanhol</option>
                </select>
              </div>

              {/* Formato das aulas */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Formato das aulas</span>
                <div className={`flex items-center gap-3 ${!isEditing ? 'pointer-events-none' : ''}`}>
                   <button 
                     onClick={() => setFormData({...formData, format: "Presencial"})}
                     className={`flex-1 max-w-[244px] py-2.5 rounded-lg border text-[14px] font-semibold transition-all ${formData.format === 'Presencial' ? 'border-[#7F56D9] text-[#7F56D9] bg-[#F9F5FF] dark:bg-[#7F56D9]/10' : 'border-[#D1D5DB] dark:border-[#4B5563] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151]'}`}
                     disabled={!isEditing}
                   >
                      Presencial
                   </button>
                   <button 
                     onClick={() => setFormData({...formData, format: "Online"})}
                     className={`flex-1 max-w-[244px] py-2.5 rounded-lg border text-[14px] font-semibold transition-all ${formData.format === 'Online' ? 'border-[#7F56D9] text-[#7F56D9] bg-[#F9F5FF] dark:bg-[#7F56D9]/10' : 'border-[#D1D5DB] dark:border-[#4B5563] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151]'}`}
                     disabled={!isEditing}
                   >
                      Online
                   </button>
                </div>
              </div>

              {/* Materiais didáticos */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                  Materiais didáticos <span className="text-[#6B7280] font-normal">(opcional)</span>
                </span>
                <Input 
                  value={formData.materials} 
                  onChange={(e) => setFormData({...formData, materials: e as string})} 
                  placeholder={!isEditing && !formData.materials ? "Não preenchido" : "Adicione os materiais didáticos disponíveis"} 
                  className={`max-w-[500px] ${!isEditing ? 'bg-[#F9FAFB] dark:bg-[#111827] pointer-events-none border-transparent font-medium' : ''}`}
                  disabled={!isEditing}
                />
              </div>

              {/* Início e fim das aulas */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Duração dos semestres</span>
                <div className={`flex flex-col gap-5 max-w-[500px] ${!isEditing ? 'opacity-90 pointer-events-none' : ''}`}>
                   
                   {/* 1º Semestre */}
                   <div className="flex-1 w-full">
                      <label className={`text-[13px] font-medium text-[#4B5563] mb-1.5 block ${!isEditing ? 'opacity-80' : ''}`}>1º Semestre</label>
                      <div className={`flex items-center gap-3 ${!isEditing ? 'opacity-90 pointer-events-none' : ''}`}>
                        <div>
                          <DatePicker
                            defaultFocusedValue={parseDate(`${new Date().getFullYear()}-01-01`)}
                            maxValue={parseDate(`${new Date().getFullYear()}-06-30`)}
                            value={formData.start_date ? parseDate(formData.start_date) : null}
                            onChange={(val: any) => setFormData({ ...formData, start_date: val ? val.toString() : "" })}
                            isDisabled={!isEditing}
                          />
                        </div>
                        <span className="text-[#9CA3AF] font-medium">—</span>
                        <div>
                          <DatePicker
                            defaultFocusedValue={parseDate(`${new Date().getFullYear()}-06-01`)}
                            maxValue={parseDate(`${new Date().getFullYear()}-08-31`)}
                            value={formData.end_date ? parseDate(formData.end_date) : null}
                            onChange={(val: any) => setFormData({ ...formData, end_date: val ? val.toString() : "" })}
                            isDisabled={!isEditing}
                          />
                        </div>
                      </div>
                   </div>

                   {/* 2º Semestre */}
                   <div className="flex-1 w-full">
                      <label className={`text-[13px] font-medium text-[#4B5563] mb-1.5 block ${!isEditing ? 'opacity-80' : ''}`}>2º Semestre</label>
                      <div className={`flex items-center gap-3 ${!isEditing ? 'opacity-90 pointer-events-none' : ''}`}>
                        <div>
                          <DatePicker
                            minValue={formData.end_date ? parseDate(formData.end_date) : undefined}
                            defaultFocusedValue={formData.end_date ? parseDate(formData.end_date) : parseDate(`${new Date().getFullYear()}-06-01`)}
                            value={sem2StartDate ? parseDate(sem2StartDate) : null}
                            onChange={(val: any) => setSem2StartDate(val ? val.toString() : "")}
                            isDisabled={!isEditing}
                          />
                        </div>
                        <span className="text-[#9CA3AF] font-medium">—</span>
                        <div>
                          <DatePicker
                            value={sem2EndDate ? parseDate(sem2EndDate) : null}
                            onChange={(val: any) => setSem2EndDate(val ? val.toString() : "")}
                            isDisabled={!isEditing}
                          />
                        </div>
                      </div>
                   </div>

                </div>
              </div>



              {/* Dia e horário de aula */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Dia e horário de aula</span>
                <div className="flex flex-col gap-4 max-w-[500px]">
                   <div className="flex flex-wrap gap-2">
                      {daysOfWeek.map(day => (
                        <button 
                          key={day}
                          onClick={() => toggleDay(day)}
                          disabled={!isEditing}
                          className={`w-12 h-10 rounded-lg text-[14px] font-medium transition-colors ${selectedDays.includes(day) ? 'bg-[#7F56D9] text-white border-transparent' : (!isEditing ? 'bg-transparent border-transparent text-[#9CA3AF]' : 'bg-white border-[#D1D5DB] text-[#374151] hover:bg-gray-50')} ${isEditing ? 'border' : ''}`}
                        >
                          {day}
                        </button>
                      ))}
                   </div>
                   
                  <div className={`flex items-center gap-3 ${!isEditing ? 'opacity-90 pointer-events-none' : ''}`}>
                     <div className="w-[140px]">
                       <TimePicker 
                          value={startTime}
                          onChange={setStartTime}
                          disabled={!isEditing}
                       />
                     </div>
                     <span className="text-[14px] text-[#4B5563] font-medium">até</span>
                     <div className="w-[140px]">
                       <TimePicker 
                          value={endTime}
                          onChange={setEndTime}
                          disabled={!isEditing}
                       />
                     </div>
                     <button disabled={!isEditing} className={`text-[14px] font-semibold ml-2 transition-all ${isEditing ? 'text-[#374151] hover:text-[#111827]' : 'text-transparent'}`}>
                        Customizar
                     </button>
                   </div>
                </div>
              </div>

              {/* Anotações extras */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start p-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Anotações extras</span>
                <textarea 
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  disabled={!isEditing}
                  placeholder={!isEditing ? "Nenhuma anotação vinculada." : "Notas ou lembretes sobre a turma."}
                  className={`max-w-[500px] w-full min-h-[140px] px-4 py-3 rounded-xl shadow-sm text-[14px] outline-none focus:ring-2 focus:ring-[#7F56D9] resize-none ${!isEditing ? 'bg-[#F9FAFB] dark:bg-[#111827] border-transparent font-medium text-[#111827] dark:text-[#F9FAFB] pointer-events-none' : 'bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563] text-[#111827] dark:text-[#D1D5DB]'}`}
                />
              </div>

              {/* Documentos */}
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 gap-6">
                <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                  Documentos <span className="text-[#6B7280] font-normal">(opcional)</span>
                </span>
                
                {isEditing ? (
                   <div className="max-w-[500px] w-full border-[1.5px] border-dashed border-[#D1D5DB] dark:border-[#4B5563] bg-white dark:bg-[#111827] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors">
                      <div className="w-10 h-10 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center mb-3">
                         <UploadCloud className="w-5 h-5 text-[#6B7280]" />
                      </div>
                      <p className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mb-1">
                         <span className="text-[#7F56D9] font-semibold">Clique para fazer upload</span> ou arraste e solte
                      </p>
                      <p className="text-[12px] text-[#6B7280]">Docx, PNG, JPG ou PDF</p>
                   </div>
                ) : (
                   <div className="max-w-[500px] w-full p-4 bg-[#F9FAFB] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-xl">
                      <p className="text-[13px] text-[#6B7280] font-medium text-center">Nenhum documento anexado.</p>
                   </div>
                )}
              </div>

            </div>

            {/* Action Footer DENTRO do form container APENAS EM MODO DE EDICÃO */}
            {isEditing && (
              <div className="px-8 py-5 mt-4 border-t border-[#E5E7EB] dark:border-[#374151] gap-3 bg-[#F9FAFB] dark:bg-[#111827]/50 rounded-b-2xl flex justify-end animate-in slide-in-from-bottom-2 duration-300">
                <Button color="secondary" onClick={cancelEdit} className="px-5 shadow-sm rounded-lg border-[#D1D5DB] dark:border-[#4B5563] bg-white h-10" disabled={isSaving}>
                  Cancelar
                </Button>
                <Button color="primary" className="px-6 shadow-sm rounded-lg h-10" onClick={handleSaveChanges} isLoading={isSaving}>
                  Salvar
                </Button>
              </div>
            )}

          </div>
        )}

        {/* Planejamentos Tab */}
        {activeTab === "Plan" && (
           <div className="w-full flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-[18px] font-semibold text-[#111827] dark:text-white">Planejamentos da Turma</h2>
                  <p className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Acompanhe e crie as aulas para esta turma
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    variant="outline" 
                    color="secondary" 
                    iconLeading={<Settings className="w-4 h-4" />}
                    onClick={() => router.push("/planejamento/configuracoes")}
                  >
                    Configurações
                  </Button>
                  <Button 
                    iconLeading={<Plus className="w-4 h-4" />}
                    onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}/planejamentos/novo`)}
                  >
                    Criar planejamento
                  </Button>
                </div>
              </div>
              
              <PlanejamentoTable classIdFilter={turmaId} />
           </div>
        )}

      </div>

      <ArchiveClassModal
         isOpen={isArchiveModalOpen}
         onClose={() => setIsArchiveModalOpen(false)}
         className={formData.name}
         onConfirm={handleArchive}
      />
      <DeleteClassModal
         isOpen={isDeleteModalOpen}
         onClose={() => setIsDeleteModalOpen(false)}
         className={formData.name}
         onConfirm={handleDelete}
      />
    </div>
  );
}
