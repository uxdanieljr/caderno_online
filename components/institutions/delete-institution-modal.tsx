"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { X } from "lucide-react";

interface DeleteInstitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  institutionName: string;
  onConfirm: () => void;
}

export function DeleteInstitutionModal({ isOpen, onClose, institutionName, onConfirm }: DeleteInstitutionModalProps) {
  const [confirmationText, setConfirmationText] = useState("");

  // Limpa o input sempre que abrir
  useEffect(() => {
    if (isOpen) {
      setConfirmationText("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isConfirmed = confirmationText === institutionName;

  const handleDelete = () => {
    if (isConfirmed) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[440px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937]">
         
         <div className="flex items-start justify-between p-6 pb-2">
            <h2 className="text-[20px] font-semibold text-[#111827] dark:text-[#F9FAFB] leading-snug w-[85%]">
               Tem certeza que deseja excluir instituição?
            </h2>
            <button onClick={onClose} className="p-2 -mt-2 -mr-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151] text-[#6B7280] transition-colors">
               <X className="w-5 h-5" />
            </button>
         </div>

         <div className="px-6 flex flex-col gap-4">
            <p className="text-[13.5px] text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
               Essa ação é irreversível e não poderá ser desfeita.<br/>
               Todas as turmas vinculadas serão excluídas junto com essa instituição.<br/>
               Para excluir, você deve preencher o campo com o nome da instituição.
            </p>

            <div className="mb-2">
               <label className="block text-[13px] font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">
                 Nome da instituição
               </label>
               <Input 
                 value={confirmationText}
                 onChange={setConfirmationText}
                 placeholder={institutionName}
                 className="text-sm"
                 autoFocus
               />
            </div>
         </div>

         <div className="flex gap-4 p-6 pt-5 bg-white dark:bg-[#111827]">
            <Button color="secondary" onClick={onClose} className="flex-1 border-[#D1D5DB] shadow-sm rounded-lg text-[14px] font-semibold h-11">
              Cancelar
            </Button>
            <Button 
               color="primary-destructive"
               className="flex-1 shadow-sm rounded-lg text-[14px] font-semibold h-11"
               onClick={handleDelete}
               isDisabled={!isConfirmed}
            >
              Excluir
            </Button>
         </div>

      </div>
    </div>
  );
}
