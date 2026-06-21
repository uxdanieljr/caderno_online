"use client";

import { Button } from "@/components/base/buttons/button";
import { Check, Plus, X } from "lucide-react";

interface SuccessInstitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  institutionName: string;
  onAddClass: () => void;
}

export function SuccessInstitutionModal({ isOpen, onClose, institutionName, onAddClass }: SuccessInstitutionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[420px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937] p-7 relative">
         
         <button onClick={onClose} className="absolute right-5 top-5 p-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151] text-[#6B7280] transition-colors">
            <X className="w-5 h-5" />
         </button>

         <div className="flex flex-col items-start pt-1">
            <div className="w-12 h-12 rounded-full bg-[#ECFDF3] dark:bg-green-900/40 flex items-center justify-center mb-6 border-[6px] border-[#D1FADF] dark:border-green-900/20">
               <Check className="w-5 h-5 text-[#039855] dark:text-[#32D583] stroke-[3]" />
            </div>

            <h2 className="text-[19px] font-semibold text-[#111827] dark:text-[#F9FAFB] leading-snug mb-2 pr-4">
               {institutionName || "Instituição"} adicionado com sucesso!
            </h2>
            <p className="text-[14.5px] text-[#4B5563] dark:text-[#9CA3AF] mb-8 font-medium">
               Continue agora para adicionar uma turma
            </p>

            <Button 
               color="primary" 
               className="w-full shadow-sm rounded-lg text-[15px] py-2.5 font-semibold"
               iconLeading={<Plus className="w-[18px] h-[18px]" />}
               onClick={onAddClass}
            >
               Adicionar turma
            </Button>
         </div>

      </div>
    </div>
  );
}
