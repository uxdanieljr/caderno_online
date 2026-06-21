"use client";

import { Button } from "@/components/base/buttons/button";
import { X, Archive } from "lucide-react";
import { useState } from "react";

interface ArchiveClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  className: string;
  onConfirm: () => void;
}

export function ArchiveClassModal({ isOpen, onClose, className, onConfirm }: ArchiveClassModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    await onConfirm();
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[480px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937]">
         
         <div className="relative p-6 px-8">
            <button onClick={onClose} disabled={isSubmitting} className="absolute top-6 right-6 p-2 -mr-2 -mt-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151] text-[#6B7280] transition-colors">
               <X className="w-5 h-5" />
            </button>
            
            <div className="w-12 h-12 rounded-full bg-[#F3F4F6] dark:bg-[#374151] border-[8px] border-[#F9FAFB] dark:border-[#1F2937] flex items-center justify-center mb-5">
               <Archive className="w-5 h-5 text-[#374151] dark:text-[#D1D5DB]" />
            </div>

            <h2 className="text-[20px] font-semibold text-[#111827] dark:text-[#F9FAFB] mb-2">Arquivar turma</h2>
            <p className="text-[14px] text-[#4B5563] dark:text-[#9CA3AF] mb-1">
              Tem certeza que deseja arquivar a turma <span className="font-semibold text-[#111827] dark:text-[#E5E7EB]">{className}</span>?
            </p>
            <p className="text-[13.5px] text-[#6B7280] dark:text-[#9CA3AF]">
              A turma será ocultada do painel ativo, mas suas informações e planejamentos preenchidos serão completamente mantidos no banco de dados.
            </p>
         </div>

         <div className="flex justify-end gap-3 p-6 pt-0">
            <Button color="secondary" onClick={onClose} disabled={isSubmitting} className="px-5 border-[#D1D5DB] shadow-sm rounded-lg text-[14px]">
              Cancelar
            </Button>
            <Button 
               color="secondary" 
               className="px-6 shadow-sm rounded-lg text-[14px] bg-[#374151] text-white hover:bg-[#1F2937] dark:bg-white dark:text-[#111827] dark:hover:bg-[#E5E7EB]"
               onClick={handleConfirm}
               isLoading={isSubmitting}
            >
              Arquivar
            </Button>
         </div>

      </div>
    </div>
  );
}
