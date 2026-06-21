"use client";

import { Button } from "@/components/base/buttons/button";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { format, addMonths, subMonths, isSameMonth, isSameDay, startOfMonth, startOfWeek, endOfMonth, endOfWeek, eachDayOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

interface SidebarPanelProps {
  currentDate: Date;
  onChangeDate: (date: Date) => void;
  onQuickCreate: () => void;
}

export function SidebarPanel({ currentDate, onChangeDate, onQuickCreate }: SidebarPanelProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handlePrevMonth = () => onChangeDate(subMonths(currentDate, 1));
  const handleNextMonth = () => onChangeDate(addMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="w-full lg:w-[280px] flex flex-col shrink-0 relative">
      
      <div className="relative mb-6">
        <Button 
          color="primary"
          className="w-fit rounded-[10px] shadow-sm py-2.5 px-4 transition-transform active:scale-95" 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          iconLeading={<span className="text-xl leading-none font-light -mt-0.5">+</span>}
          iconTrailing={<ChevronDown className={`w-4 h-4 opacity-80 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />}
        >
          <span className="font-semibold text-[15px]">Criar</span>
        </Button>

        {isDropdownOpen && (
          <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-lg shadow-lg z-30 overflow-hidden flex flex-col py-1 animate-in fade-in slide-in-from-top-2">
            <button onClick={() => { onQuickCreate(); setIsDropdownOpen(false); }} className="text-left px-4 py-2.5 text-sm font-medium text-[#374151] dark:text-[#E5E7EB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors">
              Evento
            </button>
            <button onClick={() => { onQuickCreate(); setIsDropdownOpen(false); }} className="text-left px-4 py-2.5 text-sm font-medium text-[#374151] dark:text-[#E5E7EB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors">
              Aula avulsa
            </button>
          </div>
        )}
      </div>

      {/* Mini Calendar Dinâmico */}
      <div className="bg-primary border border-[#E5E7EB] dark:border-[#1F2937] rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[15px] font-semibold text-[#344054] dark:text-[#E5E7EB] capitalize">
            {format(currentDate, "MMMM yyyy", { locale: ptBR })}
          </span>
          <div className="flex">
             <button onClick={handlePrevMonth} className="p-1 hover:bg-secondary rounded-lg text-[#6B7280]">
               <ChevronLeft className="w-5 h-5" />
             </button>
             <button onClick={handleNextMonth} className="p-1 hover:bg-secondary rounded-lg text-[#6B7280]">
               <ChevronRight className="w-5 h-5" />
             </button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center text-xs text-[#6B7280] font-medium mb-2">
          <span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span>
        </div>
        
        <div className="grid grid-cols-7 text-center text-[13px] gap-y-1 text-[#344054] dark:text-[#D1D5DB]">
          {days.map((day, idx) => {
             const isSelected = isSameDay(day, currentDate);
             const isCurrentMonth = isSameMonth(day, currentDate);
             const isToday = isSameDay(day, new Date());

             return (
               <button 
                 key={idx} 
                 onClick={() => onChangeDate(day)}
                 className={`p-1 flex items-center justify-center w-7 h-7 mx-auto rounded-full transition-colors ${
                   isSelected 
                     ? 'bg-[#7F56D9] text-white font-semibold shadow-sm' 
                     : isToday 
                       ? 'bg-[#F3E8FF] text-[#7F56D9] font-semibold hover:bg-[#E9D5FF]'
                       : isCurrentMonth
                         ? 'hover:bg-secondary cursor-pointer'
                         : 'text-[#9CA3AF] hover:bg-secondary cursor-pointer'
                 }`}
               >
                 {format(day, "d")}
               </button>
             );
          })}
        </div>
      </div>

    </div>
  );
}
