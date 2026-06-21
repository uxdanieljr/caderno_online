import { AgendaBoard } from "@/components/agenda/agenda-board";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agenda | Caderno Online",
};

export default function AgendaPage() {
  return (
    <div className="flex flex-col h-full bg-secondary">
      <div className="p-6 md:p-8 flex-1 flex flex-col max-w-[1600px] mx-auto w-full">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">Agenda</h1>
          <p className="text-[#667085] text-sm sm:text-base">Visualize sua semana, organize eventos e aulas, e otimize sua rotina com "Minhas agendas".</p>
        </div>

        <AgendaBoard />
      </div>
    </div>
  );
}
