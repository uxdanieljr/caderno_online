"use client";

import { Plus, Settings } from "lucide-react";
import { Button } from "@/components/base/buttons/button";
import { useRouter } from "next/navigation";
import { PlanejamentoTable } from "@/components/planejamento/planejamento-table";

export default function PlanejamentoPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col h-full bg-secondary">
      <div className="p-6 md:p-8 flex-1 flex flex-col max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#111827] mb-1">Planejamentos</h1>
            <p className="text-[#6B7280] text-[15px]">Crie, edite e visualize os planejamentos de suas turmas.</p>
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
            {/* The primary button creation logic will remain somewhat open or router push to a selector. 
                Currently we don't have a global create without a class.
                For now we keep the UI as is. */}
            <Button iconLeading={<Plus className="w-4 h-4" />}>
              Criar planejamento
            </Button>
          </div>
        </div>

        <PlanejamentoTable />
        
      </div>
    </div>
  );
}
