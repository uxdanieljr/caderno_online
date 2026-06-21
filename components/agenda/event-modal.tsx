"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { CalendarEvent } from "./agenda-board";

import { X, Clock, Bell, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { CustomRecurrenceModal } from "./custom-recurrence-modal";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: { date: Date, startTime: string, endTime: string, type: "Evento" | "Aula avulsa", editEventId?: string, title?: string } | null;
  onSave: (data: Omit<CalendarEvent, "id">, editId?: string) => void;
}

const timeOptions: string[] = [];
for (let i = 0; i < 24; i++) {
  for (let m = 0; m < 60; m += 15) {
    const hh = i.toString().padStart(2, '0');
    const mm = m.toString().padStart(2, '0');
    timeOptions.push(`${hh}:${mm}`);
  }
}

export function EventModal({ isOpen, onClose, initialData, onSave }: EventModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"Evento" | "Aula avulsa">("Evento");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [allDay, setAllDay] = useState(false);
  const [repeatOption, setRepeatOption] = useState("Não se repete");
  
  const [isRepeatOpen, setIsRepeatOpen] = useState(false);
  const [isCustomRecurrenceOpen, setIsCustomRecurrenceOpen] = useState(false);
  
  const [isStartTimeOpen, setIsStartTimeOpen] = useState(false);
  const [isEndTimeOpen, setIsEndTimeOpen] = useState(false);
  
  const [customRecurrenceData, setCustomRecurrenceData] = useState<any>(null);

  useEffect(() => {
     if (isOpen && initialData) {
        setTitle(initialData.title || "");
        setType(initialData.type);
        setStartTime(initialData.startTime);
        setEndTime(initialData.endTime);
        setAllDay(false);
        setRepeatOption("Não se repete");
        setCustomRecurrenceData(null);
        setIsRepeatOpen(false);
        setIsStartTimeOpen(false);
        setIsEndTimeOpen(false);
     }
  }, [isOpen, initialData]);

  if (!isOpen || !initialData) return null;

  const handleCreate = () => {
     let rule = null;
     if (repeatOption === "Todos os dias") {
        rule = { period: "Dias", frequency: 1, selectedDays: [0,1,2,3,4,5,6] };
     } else if (repeatOption === "Semanal") {
        rule = { period: "Semanas", frequency: 1, selectedDays: [initialData.date.getDay()] };
     } else if (repeatOption === "Segunda à Sexta feira") {
        rule = { period: "Semanas", frequency: 1, selectedDays: [1,2,3,4,5] };
     } else if (customRecurrenceData) {
        rule = customRecurrenceData;
     }

     onSave({
        title,
        date: initialData.date,
        startTime,
        endTime,
        type,
        allDay,
        recurrence: repeatOption !== "Não se repete" ? repeatOption : undefined,
        recurrenceRule: rule
     }, initialData.editEventId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-[16px] shadow-2xl w-full max-w-[480px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 relative pt-12 pb-6 px-6 sm:px-8 border border-[#E5E7EB] dark:border-[#1F2937]">
        
        <button onClick={onClose} className="absolute top-4 right-4 text-[#9CA3AF] hover:text-[#4B5563] dark:hover:text-[#D1D5DB] transition-colors p-1">
          <X className="w-5 h-5 stroke-[1.5]" />
        </button>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-1 -mt-4">
             <button onClick={() => setType("Evento")} className={`px-4 py-2 rounded-lg text-[15px] font-medium transition-colors ${type === 'Evento' ? 'bg-[#F3F4F6] dark:bg-[#1F2937] text-[#111827] dark:text-[#F9FAFB]' : 'text-[#6B7280] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]'}`}>
               Evento
             </button>
             <button onClick={() => setType("Aula avulsa")} className={`px-4 py-2 rounded-lg text-[15px] font-medium transition-colors ${type === 'Aula avulsa' ? 'bg-[#F3F4F6] dark:bg-[#1F2937] text-[#111827] dark:text-[#F9FAFB]' : 'text-[#6B7280] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]'}`}>
               Aula avulsa
             </button>
          </div>

          <div className="mb-2">
            <Input 
              value={title}
              onChange={setTitle}
              placeholder="Adicionar título" 
              className="text-lg w-full"
            />
          </div>

          <div className="flex gap-5">
             <div className="mt-1 shrink-0">
               <Clock className="w-6 h-6 text-[#4B5563] dark:text-[#9CA3AF] stroke-[1.5]" />
             </div>
             <div className="flex flex-col gap-3.5 flex-1">
                <div className="flex items-center gap-4 text-[#374151] dark:text-[#D1D5DB] text-[15px]">
                  <span className="capitalize">{format(initialData.date, "EEEE, d MMM", { locale: ptBR })}</span>
                  
                  {!allDay && (
                    <div className="flex items-center gap-1 ml-2">
                      <div className="relative">
                        <button 
                          onClick={() => { setIsStartTimeOpen(!isStartTimeOpen); setIsEndTimeOpen(false); }}
                          className="px-2 py-1 hover:bg-[#F3F4F6] dark:hover:bg-[#374151] rounded transition-colors text-[#374151] dark:text-[#D1D5DB]"
                        >
                          {startTime}
                        </button>
                        {isStartTimeOpen && (
                          <div className="absolute top-full left-0 mt-1 w-24 max-h-48 overflow-y-auto bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-lg shadow-lg z-[60] py-1 animate-in fade-in zoom-in-95">
                            {timeOptions.map(t => (
                              <button 
                                key={`start-${t}`}
                                onClick={() => { setStartTime(t); setIsStartTimeOpen(false); }}
                                className={`w-full text-left px-3 py-1.5 text-[14px] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] text-[#374151] dark:text-[#E5E7EB] transition-colors ${startTime === t ? 'bg-[#F3F4F6] dark:bg-[#374151] font-medium' : ''}`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="text-[#6B7280]">-</span>
                      <div className="relative">
                        <button 
                          onClick={() => { setIsEndTimeOpen(!isEndTimeOpen); setIsStartTimeOpen(false); }}
                          className="px-2 py-1 hover:bg-[#F3F4F6] dark:hover:bg-[#374151] rounded transition-colors text-[#374151] dark:text-[#D1D5DB]"
                        >
                          {endTime}
                        </button>
                        {isEndTimeOpen && (
                          <div className="absolute top-full left-0 mt-1 w-24 max-h-48 overflow-y-auto bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-lg shadow-lg z-[60] py-1 animate-in fade-in zoom-in-95">
                            {timeOptions.map(t => (
                              <button 
                                key={`end-${t}`}
                                onClick={() => { setEndTime(t); setIsEndTimeOpen(false); }}
                                className={`w-full text-left px-3 py-1.5 text-[14px] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] text-[#374151] dark:text-[#E5E7EB] transition-colors ${endTime === t ? 'bg-[#F3F4F6] dark:bg-[#374151] font-medium' : ''}`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <Checkbox name="allDay" label="Dia inteiro" isSelected={allDay} onChange={setAllDay} />
                
                <div className="relative inline-block w-max mt-0.5">
                   <button 
                     onClick={() => setIsRepeatOpen(!isRepeatOpen)}
                     className="flex items-center justify-between gap-3 px-3.5 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg text-[15px] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors shadow-sm"
                   >
                     {repeatOption}
                     <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                   </button>

                   {isRepeatOpen && (
                     <div className="absolute top-full left-0 mt-1.5 w-56 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-lg shadow-lg z-30 overflow-hidden flex flex-col py-1 animate-in fade-in slide-in-from-top-2">
                       {["Não se repete", "Todos os dias", "Semanal", "Segunda à Sexta feira", "Personalizar"].filter(opt => opt !== repeatOption).map(opt => (
                         <button 
                           key={opt}
                           onClick={() => { 
                             if (opt === "Personalizar") {
                               setIsCustomRecurrenceOpen(true);
                             } else {
                               setRepeatOption(opt); 
                             }
                             setIsRepeatOpen(false); 
                           }}
                           className="text-left px-4 py-2.5 text-[15px] text-[#374151] dark:text-[#E5E7EB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors"
                         >
                           {opt}
                         </button>
                       ))}
                     </div>
                   )}
                </div>
             </div>
          </div>

          <div className="flex gap-5 mt-1">
             <div className="mt-2 shrink-0">
               <Bell className="w-6 h-6 text-[#4B5563] dark:text-[#9CA3AF] stroke-[1.5]" />
             </div>
             <div className="flex flex-col gap-4 flex-1">
                <div className="flex items-center gap-3">
                   <div className="w-20">
                     <Input 
                       defaultValue="30" 
                       inputClassName="text-center"
                     />
                   </div>
                   <button className="flex items-center justify-between gap-3 px-3.5 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg text-[15px] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors shadow-sm">
                     minutos
                     <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                   </button>
                </div>
                <button className="flex items-center gap-2 text-[15px] font-medium text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111827] dark:hover:text-[#F9FAFB] w-fit pt-1">
                  <Plus className="w-4 h-4" />
                  Adicionar notificação
                </button>
             </div>
          </div>

        </div>

        <div className="flex justify-end mt-10">
           <Button color="primary" onClick={handleCreate} className="px-6 rounded-[8px] text-[15px] font-medium shadow-sm">
             Salvar
           </Button>
        </div>
      </div>

      <CustomRecurrenceModal 
         isOpen={isCustomRecurrenceOpen} 
         onClose={() => setIsCustomRecurrenceOpen(false)} 
         onSave={(summary, rule) => {
            setRepeatOption(summary);
            setCustomRecurrenceData(rule);
            setIsCustomRecurrenceOpen(false);
         }} 
      />
    </div>
  );
}
