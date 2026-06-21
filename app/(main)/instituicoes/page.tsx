"use client";

import { Button } from "@/components/base/buttons/button";
import Image from "next/image";
import { Plus, MoreVertical, Pencil, Archive, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { CreateInstitutionModal } from "@/components/institutions/create-institution-modal";
import { SuccessInstitutionModal } from "@/components/institutions/success-institution-modal";
import { RenameInstitutionModal } from "@/components/institutions/rename-institution-modal";
import { DeleteInstitutionModal } from "@/components/institutions/delete-institution-modal";

interface ClassType {
  id: string;
  name: string;
  subjects: string[];
  schedule_rules?: {
    days: string[];
    startTime: string;
    endTime: string;
  };
}

interface Institution {
  id: string;
  name: string;
  is_archived: boolean;
  classes?: ClassType[];
}

export default function InstituicoesPage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [createdName, setCreatedName] = useState("");
  const [createdId, setCreatedId] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Estado local para armazenar as instituições criadas
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  
  // Dropdown e Ações
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameInst, setRenameInst] = useState<Institution | null>(null);
  const [deleteInst, setDeleteInst] = useState<Institution | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  const [isSavingInst, setIsSavingInst] = useState(false);

  // Load and click-outside handler
  useEffect(() => {
    fetchInstitutions();
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchInstitutions = async () => {
    setLoading(true);
    const { data: userAuth } = await supabase.auth.getUser();
    if (userAuth?.user) {
       const { data, error } = await supabase
         .from('institutions')
         .select(`
            id, name, is_archived,
            classes (
               id, name, subjects, schedule_rules
            )
         `)
         .order('created_at', { ascending: false });

       if (!error && data) {
         setInstitutions(data as Institution[]);
       }
    }
    setLoading(false);
  };

  const handleCreated = async (name: string) => {
    setIsSavingInst(true);
    try {
        const { data: userAuth, error: authErr } = await supabase.auth.getUser();
        if (authErr || !userAuth?.user) {
           console.error("Auth Fail", authErr, userAuth);
           alert(`Falha de auth ao criar instituição.\nUser: ${userAuth?.user?.id || 'null'}\nErro: ${authErr?.message || 'Token não encontrado'}\nFaça login novamente.`);
           setIsSavingInst(false);
           return;
        }

        const { data, error } = await supabase
           .from('institutions')
           .insert({ professor_id: userAuth.user.id, name })
           .select()
           .single();

        if (error) {
           console.error("Erro interno Supabase (Insert Institution):", error);
           alert("Parece que o banco rejeitou por falta de uma coluna. Você já executou o código SQL atualizado no painel do Supabase com a coluna is_archived?\n\nErro: " + error.message);
        }

        if (!error && data) {
           setCreatedName(data.name);
           setCreatedId(data.id);
           setInstitutions(prev => [{ ...data, classes: [] }, ...prev]);
           setIsModalOpen(false);
           setTimeout(() => setIsSuccessModalOpen(true), 150);
        }
    } catch (err: any) {
        alert("Erro fatal na requisição: " + err.message);
    } finally {
        setIsSavingInst(false);
    }
  };

  const handleAddClass = () => {
    setIsSuccessModalOpen(false);
    router.push(`/instituicoes/${createdId}/nova-turma`);
  };

  const handleRename = async (id: string, newName: string) => {
    const { error } = await supabase.from('institutions').update({ name: newName }).eq('id', id);
    if (!error) {
      setInstitutions(prev => prev.map(inst => inst.id === id ? { ...inst, name: newName } : inst));
      setRenameInst(null);
    }
  };

  const handleArchive = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase.from('institutions').update({ is_archived: !currentStatus }).eq('id', id);
    if (!error) {
      setInstitutions(prev => prev.map(inst => inst.id === id ? { ...inst, is_archived: !currentStatus } : inst));
      setOpenMenuId(null);
    }
  };

  const handleDelete = async (id: string) => {
     const { error } = await supabase.from('institutions').delete().eq('id', id);
     if (!error) {
       setInstitutions(prev => prev.filter(inst => inst.id !== id));
       setDeleteInst(null);
     }
  };

  const formatDays = (days?: string[]) => {
    if (!days || days.length === 0) return "";
    if (days.length === 6) return "Todos os dias da semana";
    if (days.length === 1) return days[0];
    const initial = days.slice(0, -1).join(", ");
    const last = days[days.length - 1];
    return `${initial} e ${last}`;
  };

  const formatTime = (t?: string) => {
     if (!t) return "";
     const parts = t.split(':');
     if (parts.length >= 2) {
       const [h, m] = parts;
       return m === "00" ? `${parseInt(h)}h` : `${parseInt(h)}h${m}`;
     }
     return t;
  };

  const activeInstitutions = institutions.filter(inst => !inst.is_archived);

  return (
    <div className="flex flex-col w-full h-full p-6 lg:p-10 relative animate-in fade-in duration-500">
      
      <div className="flex-1 flex flex-col relative overflow-visible">
        
        {/* Header (Mantido, mas ajustado para ter divider caso tenha itens) */}
        <div className={`flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 relative z-20 ${activeInstitutions.length > 0 ? "border-b border-[#E5E7EB] dark:border-[#1F2937] mb-8" : "mb-16"}`}>
          <div className="max-w-3xl">
            <h1 className="text-[28px] font-semibold text-[#111827] dark:text-white leading-tight mb-2">Instituições</h1>
            <p className="text-[14px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Aqui você pode adicionar, visualizar, modificar e remover instituições, além de gerenciar as turmas vinculadas a cada uma delas.
            </p>
          </div>
          <Button 
            color="secondary" 
            onClick={() => setIsModalOpen(true)}
            className="shrink-0 text-[#7F56D9] border-[#D8B4FE] hover:bg-[#F3E8FF] border shadow-sm rounded-lg py-2.5 px-4 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
            iconLeading={<Plus className="w-[18px] h-[18px]" />}
          >
            Adicionar Instituição
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col w-full gap-12">
            {[1, 2].map((groupIndex) => (
              <div key={groupIndex} className="flex flex-col w-full">
                <div className="flex justify-between items-center mb-6">
                   <div className="w-48 h-6 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse"></div>
                   <div className="flex items-center gap-3">
                     <div className="w-36 h-10 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
                     <div className="w-10 h-10 bg-[#E5E7EB] dark:bg-[#374151] rounded-full animate-pulse"></div>
                   </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex flex-col bg-white dark:bg-[#111827] border-[1.5px] border-[#E5E7EB] dark:border-[#374151] rounded-2xl p-5 min-h-[140px] animate-pulse">
                      <div className="w-3/4 h-5 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md mb-4"></div>
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-1/2 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md"></div>
                        <div className="w-1/3 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md"></div>
                      </div>
                      <div className="flex gap-2 mt-auto">
                        <div className="w-16 h-6 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-full"></div>
                        <div className="w-20 h-6 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-full"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : activeInstitutions.length === 0 ? (
          /* =========================================================
             1. EMPTY STATE (Sem nehuma instituição ativa)
             ========================================================= */
          <div className="flex flex-col relative items-center justify-center flex-1 w-full max-w-4xl mx-auto z-10 pb-10">
            <div className="absolute right-0 lg:-right-4 top-[-80px] hidden lg:block opacity-60">
              <Image 
                src="/hand_drawn_arrow.svg" 
                alt="Seta" 
                width={160} 
                height={160} 
                className="object-contain transform rotate-6"
              />
            </div>

            <div className="flex flex-col items-center text-center relative z-20">
               <h2 className="text-[28px] font-semibold text-[#111827] dark:text-white mb-3">
                 Ainda não há nenhuma instituição cadastrada
               </h2>
               <p className="text-[16px] text-[#4B5563] dark:text-[#9CA3AF] mb-16 max-w-2xl font-medium">
                 Comece agora mesmo adicionando uma instituição para organizar suas turmas
               </p>
            </div>
            
            <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center -mt-6">
              <Image 
                src="/undraw_building.svg"
                alt="Nenhuma instituição cadastrada ilustrada com um prédio"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        ) : (
          /* =========================================================
             2. ESTADO PREENCHIDO (Com instituições e turmas)
             ========================================================= */
          <div className="flex flex-col flex-1 w-full gap-12" ref={menuRef}>
            {activeInstitutions.map((inst) => {
              const hasClasses = Array.isArray(inst.classes) && inst.classes.length > 0;

              return (
              <div key={inst.id} className="flex flex-col w-full">
                
                {/* Cabecalho da Instituição */}
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-[18px] font-bold text-[#111827] dark:text-[#F9FAFB]">
                     {inst.name}
                   </h3>
                   <div className="flex items-center gap-3">
                      <Button 
                        color="secondary" 
                        className="shadow-sm rounded-lg text-[14px] font-medium px-4 py-2 bg-white"
                        iconLeading={<Plus className="w-[18px] h-[18px]" />}
                        onClick={() => router.push(`/instituicoes/${inst.id}/nova-turma`)}
                      >
                        Adicionar turma
                      </Button>
                      
                      <div className="relative">
                        <button 
                          onClick={() => setOpenMenuId(openMenuId === inst.id ? null : inst.id)}
                          className="p-2 text-[#6B7280] hover:text-[#111827] dark:hover:text-white transition-colors rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151]"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        {openMenuId === inst.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-xl shadow-lg z-50 py-1.5 animate-in fade-in zoom-in-95 duration-100">
                             <button 
                               onClick={() => { setRenameInst(inst); setOpenMenuId(null); }}
                               className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors"
                             >
                                <Pencil className="w-[16px] h-[16px] text-[#6B7280]" />
                                Renomear
                             </button>
                             <button 
                               onClick={() => handleArchive(inst.id, inst.is_archived)}
                               className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors"
                             >
                                <Archive className="w-[16px] h-[16px] text-[#6B7280]" />
                                Arquivar
                             </button>
                             <div className="h-[1px] bg-[#E5E7EB] dark:bg-[#374151] my-1 w-full" />
                            <button 
                               onClick={() => { setDeleteInst(inst); setOpenMenuId(null); }}
                               className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#EF4444] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-red-900/20 transition-colors"
                             >
                                <Trash2 className="w-[16px] h-[16px]" />
                                Excluir
                             </button>
                          </div>
                        )}
                      </div>

                   </div>
                </div>

                {/* Grade de Turmas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {hasClasses ? inst.classes!.map(cls => (
                     <div 
                       key={cls.id} 
                       onClick={() => router.push(`/instituicoes/${inst.id}/turma/${cls.id}`)}
                       className="flex flex-col cursor-pointer bg-white dark:bg-[#111827] border-[1.5px] border-[#E5E7EB] dark:border-[#374151] rounded-2xl p-5 shadow-xs hover:shadow-sm hover:border-[#D1D5DB] dark:hover:border-[#4B5563] transition-all min-h-[140px]"
                     >
                        <h4 className="text-[15px] font-semibold text-[#111827] dark:text-[#F9FAFB] mb-4">
                          {cls.name}
                        </h4>
                        
                        <div className="flex justify-between items-start text-[13.5px] text-[#6B7280] dark:text-[#D1D5DB] font-medium mb-6">
                           <span className="flex-1 pr-2">
                             {formatDays(cls.schedule_rules?.days) || "Dias não definidos"}
                           </span>
                           {cls.schedule_rules?.startTime && cls.schedule_rules?.endTime ? (
                             <span className="shrink-0 text-right">
                               {formatTime(cls.schedule_rules.startTime)} até {formatTime(cls.schedule_rules.endTime)}
                             </span>
                           ) : (
                             <span className="shrink-0 text-right italic font-normal text-[#9CA3AF]">
                               Sem horário
                             </span>
                           )}
                        </div>

                        <div className="flex flex-wrap gap-2 mt-auto">
                           {cls.subjects && cls.subjects.length > 0 ? cls.subjects.map(s => (
                             <span key={s} className="px-2.5 py-1 bg-[#F9FAFB] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#4B5563] text-[#4B5563] dark:text-[#D1D5DB] rounded-full text-[12px] font-semibold">
                                {s}
                             </span>
                           )) : (
                             <span className="px-2.5 py-1 bg-[#F9FAFB] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#4B5563] text-[#9CA3AF] rounded-full text-[12px] font-normal italic">
                               Nenhuma disciplina
                             </span>
                           )}
                        </div>
                     </div>
                   )) : (
                     /* Card de Empty State quando instituição não possui turmas */
                     <button 
                       onClick={() => router.push(`/instituicoes/${inst.id}/nova-turma`)}
                       className="group flex flex-col items-center justify-center w-full min-h-[140px] rounded-2xl border-[2px] border-dashed border-[#E5E7EB] dark:border-[#374151] hover:border-[#D1D5DB] dark:hover:border-[#4B5563] hover:bg-[#F9FAFB] dark:hover:bg-[#111827]/50 transition-all"
                     >
                        <div className="w-10 h-10 flex items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#374151] bg-white dark:bg-[#111827] group-hover:scale-105 transition-transform shadow-sm mb-2">
                          <Plus className="w-5 h-5 text-[#9CA3AF]" />
                        </div>
                        <span className="text-[14px] font-medium text-[#6B7280]">Adicionar primeira turma</span>
                     </button>
                   )}
                </div>

              </div>
              )
            })}
          </div>
        )}

      </div>

      <CreateInstitutionModal 
         isOpen={isModalOpen}
         onClose={() => !isSavingInst && setIsModalOpen(false)}
         onSave={handleCreated}
         isSaving={isSavingInst}
      />
      <SuccessInstitutionModal
         isOpen={isSuccessModalOpen}
         onClose={() => setIsSuccessModalOpen(false)}
         institutionName={createdName}
         onAddClass={handleAddClass}
      />
      <RenameInstitutionModal
         isOpen={!!renameInst}
         onClose={() => setRenameInst(null)}
         initialName={renameInst?.name || ""}
         onSave={(newName) => renameInst && handleRename(renameInst.id, newName)}
      />
      <DeleteInstitutionModal
         isOpen={!!deleteInst}
         onClose={() => setDeleteInst(null)}
         institutionName={deleteInst?.name || ""}
         onConfirm={() => deleteInst && handleDelete(deleteInst.id)}
      />
    </div>
  );
}
