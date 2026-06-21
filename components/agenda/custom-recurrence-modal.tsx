"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ChevronDown } from "lucide-react";

interface CustomRecurrenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (summary: string, rule: any) => void;
}

export function CustomRecurrenceModal({ isOpen, onClose, onSave }: CustomRecurrenceModalProps) {
  const [frequency, setFrequency] = useState(1);
  const [period, setPeriod] = useState("Semanas");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [endsOn, setEndsOn] = useState<"nunca" | "data" | "ocorrencias">("nunca");
  const [occurrences, setOccurrences] = useState(16);

  if (!isOpen) return null;

  const daysOfWeek = [
    { label: "D", value: 0, name: "domingo" },
    { label: "S", value: 1, name: "segunda" },
    { label: "T", value: 2, name: "terça" },
    { label: "Q", value: 3, name: "quarta" },
    { label: "Q", value: 4, name: "quinta" },
    { label: "S", value: 5, name: "sexta" },
    { label: "S", value: 6, name: "sábado" }
  ];

  const handleDayToggle = (val: number) => {
    if (selectedDays.includes(val)) {
      setSelectedDays(selectedDays.filter(d => d !== val));
    } else {
      setSelectedDays([...selectedDays, val].sort());
    }
  };

  const handleSave = () => {
    let summary = "";
    if (period === "Semanas") {
       if (selectedDays.length === 0) {
          summary = frequency > 1 ? `Repete a cada ${frequency} semanas` : "Semanal";
       } else {
          const names = selectedDays.map(d => daysOfWeek.find(x => x.value === d)?.name);
          let daysStr = names.join(", ");
          if (names.length > 1) {
             const last = names.pop();
             daysStr = names.join(", ") + " e " + last;
          }
          summary = frequency > 1 
            ? `A cada ${frequency} semanas: cada ${daysStr}.`
            : `Semanal: cada ${daysStr}.`;
       }
    } else if (period === "Dias") {
       summary = frequency > 1 ? `A cada ${frequency} dias` : "Todos os dias";
    } else if (period === "Meses") {
       summary = frequency > 1 ? `A cada ${frequency} meses` : "Mensal";
    }

    const rule = {
      period,
      frequency,
      selectedDays,
      endsOn,
      occurrences
    };

    onSave(summary, rule);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[420px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937]">
         <div className="p-7">
            <h2 className="text-[20px] font-medium text-[#111827] dark:text-[#F9FAFB] mb-6">Recorrência personalizada</h2>
            
            {/* Row 1 */}
            <div className="flex items-center gap-3 mb-6">
               <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB]">Repetir a cada:</span>
               <div className="w-[72px]">
                 <Input 
                   type="number"
                   value={frequency.toString()}
                   onChange={(e) => setFrequency(parseInt(e.target.value) || 1)}
                   inputClassName="text-center"
                 />
               </div>
               <div className="relative inline-block w-max flex-1">
                 <button className="w-full flex items-center justify-between px-3.5 py-2.5 border border-[#D1D5DB] dark:border-[#374151] rounded-lg text-[15px] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors shadow-sm focus:ring-2 focus:ring-brand focus:border-brand outline-none">
                   {period}
                   <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                 </button>
               </div>
            </div>

            {/* Row 2: Days */}
            {period === "Semanas" && (
              <div className="mb-6">
                 <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB] mb-4 block">Repetir:</span>
                 <div className="flex items-center justify-between">
                    {daysOfWeek.map((day, idx) => {
                       const isSelected = selectedDays.includes(day.value);
                       return (
                         <button 
                           key={idx}
                           onClick={() => handleDayToggle(day.value)}
                           className={`w-[34px] h-[34px] rounded-full flex items-center justify-center text-[13px] font-medium transition-colors focus:ring-2 focus:ring-[#7F56D9] outline-none ${
                             isSelected ? 'bg-[#7F56D9] text-white' : 'bg-transparent text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#374151]'
                           }`}
                         >
                           {day.label}
                         </button>
                       );
                    })}
                 </div>
              </div>
            )}

            {/* Row 3: Ends on */}
            <div className="mb-8 font-sans">
               <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB] mb-4 block">Termina em:</span>
               
               <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="endsOn" 
                      checked={endsOn === "nunca"} 
                      onChange={() => setEndsOn("nunca")}
                      className="w-4 h-4 text-brand focus:ring-brand accent-brand bg-[#F9FAFB] border-[#D1D5DB]" 
                    />
                    <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB]">Nunca</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="endsOn" 
                      checked={endsOn === "data"} 
                      onChange={() => setEndsOn("data")}
                      className="w-4 h-4 text-brand focus:ring-brand accent-brand bg-[#F9FAFB] border-[#D1D5DB]" 
                    />
                    <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB] w-12">Em</span>
                    <Input disabled={endsOn !== "data"} defaultValue="11 Jan. 2025" className="flex-1 max-w-[160px]" />
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="endsOn" 
                      checked={endsOn === "ocorrencias"} 
                      onChange={() => setEndsOn("ocorrencias")}
                      className="w-4 h-4 text-brand focus:ring-brand accent-brand bg-[#F9FAFB] border-[#D1D5DB]" 
                    />
                    <span className="text-[15px] text-[#374151] dark:text-[#E5E7EB] w-12">Após</span>
                    <div className="flex-1 flex gap-2 items-center">
                      <Input 
                         disabled={endsOn !== "ocorrencias"} 
                         type="number" 
                         value={occurrences.toString()} 
                         onChange={(e) => setOccurrences(parseInt(e.target.value) || 1)}
                         className="w-[140px]"
                         inputClassName="text-right"
                      />
                      <span className="text-[15px] text-[#6B7280]">ocorrências</span>
                    </div>
                  </label>
               </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 pt-2">
               <Button color="secondary" onClick={onClose} className="px-5 border-[#D1D5DB] shadow-sm rounded-lg text-[14px]">
                 Cancelar
               </Button>
               <Button color="primary" onClick={handleSave} className="px-6 shadow-sm rounded-lg text-[14px]">
                 Concluir
               </Button>
            </div>
         </div>
      </div>
    </div>
  );
}
