"use client";

import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Plus } from "lucide-react";

export function MinhasAgendas() {
  return (
    <div className="bg-primary border border-[#E5E7EB] dark:border-[#1F2937] rounded-xl p-4 mt-4 w-full shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm text-[#374151] dark:text-[#E5E7EB]">Minhas agendas</h3>
        <button className="text-[#6B7280] hover:text-primary">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <Checkbox name="escolas" aria-label="Escolas" defaultSelected>
          <span className="text-sm font-medium text-[#4B5563] dark:text-[#D1D5DB]">Escolas</span>
        </Checkbox>
        <Checkbox name="alunos" aria-label="Alunos" defaultSelected>
          <span className="text-sm font-medium text-[#4B5563] dark:text-[#D1D5DB]">Alunos particulares</span>
        </Checkbox>
        <Checkbox name="turmas" aria-label="Turmas" defaultSelected>
          <span className="text-sm font-medium text-[#4B5563] dark:text-[#D1D5DB]">Turmas particulares</span>
        </Checkbox>
      </div>
    </div>
  );
}
