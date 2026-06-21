"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { X } from "lucide-react";

interface RenameInstitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newName: string) => void;
  initialName: string;
}

export function RenameInstitutionModal({ isOpen, onClose, onSave, initialName }: RenameInstitutionModalProps) {
  const [name, setName] = useState(initialName);

  // Sincroniza o valor inicial sempre que o modal abrir ou a inst mudar
  useEffect(() => {
    if (isOpen) {
      setName(initialName);
    }
  }, [isOpen, initialName]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (name.trim().length > 0 && name !== initialName) {
       onSave(name);
    } else {
       onClose(); // Se o nome for o mesmo, so fecha
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[480px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937]">
         
         <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB] dark:border-[#1F2937]">
            <h2 className="text-[20px] font-semibold text-[#111827] dark:text-[#F9FAFB]">Renomear Instituição</h2>
            <button onClick={onClose} className="p-2 -mr-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151] text-[#6B7280] transition-colors">
               <X className="w-5 h-5" />
            </button>
         </div>

         <div className="p-6">
            <div className="mb-2">
               <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">
                 Novo nome da instituição
               </label>
               <Input 
                 value={name}
                 onChange={setName}
                 placeholder="Ex: Espaço Sideral Educação"
                 autoFocus
               />
            </div>
         </div>

         <div className="flex justify-end gap-3 p-6 pt-2 border-t border-[#E5E7EB] dark:border-[#1F2937] bg-[#F9FAFB] dark:bg-[#111827]/50 mt-4">
            <Button color="secondary" onClick={onClose} className="px-5 border-[#D1D5DB] shadow-sm rounded-lg text-[14px]">
              Cancelar
            </Button>
            <Button 
               color="primary" 
               className="px-6 shadow-sm rounded-lg text-[14px]"
               onClick={handleSave}
               disabled={!name.trim() || name === initialName}
            >
              Salvar alterações
            </Button>
         </div>

      </div>
    </div>
  );
}
