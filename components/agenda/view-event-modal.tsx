"use client";

import { X, Pencil, Trash2, Clock, Bell } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { CalendarEvent } from "./agenda-board";

interface ViewEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent;
  onEdit: () => void;
  onDelete: () => void;
}

export function ViewEventModal({ isOpen, onClose, event, onEdit, onDelete }: ViewEventModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-[16px] shadow-2xl w-full max-w-[440px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200">
         
         {/* Top Actions */}
         <div className="flex justify-end items-center gap-1 p-3 pb-0">
            <button onClick={onEdit} className="p-2.5 text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] rounded-full transition-colors">
              <Pencil className="w-[18px] h-[18px]" />
            </button>
            <button onClick={onDelete} className="p-2.5 text-[#6B7280] hover:bg-[#FEE2E2] hover:text-[#EF4444] rounded-full transition-colors ml-1 mr-2">
              <Trash2 className="w-[18px] h-[18px]" />
            </button>
            <button onClick={onClose} className="p-2.5 text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
         </div>

         {/* Content */}
         <div className="px-6 sm:px-8 pb-8 flex flex-col gap-6 pt-2">
            <div className="pl-11">
               <h2 className="text-[22px] font-[400] tracking-tight text-[#111827] dark:text-[#F9FAFB]">{event.title || "(Sem título)"}</h2>
            </div>
            
            <div className="flex gap-5">
               <div className="mt-0.5 shrink-0">
                 <Clock className="w-6 h-6 text-[#4B5563] dark:text-[#9CA3AF] stroke-[1.5]" />
               </div>
               <div className="flex flex-col text-[#374151] dark:text-[#D1D5DB] text-[15px] leading-tight">
                  <span className="capitalize">
                    {format(new Date(event.date), "EEEE, d MMM", { locale: ptBR })}
                    <span className="inline-block ml-4">
                      {event.allDay ? "Dia inteiro" : `${event.startTime} - ${event.endTime}`}
                    </span>
                  </span>
                  {event.recurrence && (
                    <span className="text-[14px] text-[#4B5563] dark:text-[#9CA3AF] mt-1.5">{event.recurrence}</span>
                  )}
               </div>
            </div>

             <div className="flex gap-5 mb-2">
               <div className="shrink-0">
                 <Bell className="w-6 h-6 text-[#4B5563] dark:text-[#9CA3AF] stroke-[1.5]" />
               </div>
               <div className="flex items-center text-[#374151] dark:text-[#D1D5DB] text-[15px]">
                  30 minutos antes
               </div>
            </div>

            {event.type === "Aula de Turma" && event.classId && (
              <div className="pl-11 mt-2">
                <button 
                  onClick={() => {
                    onClose();
                    const instPath = event.institutionId ? `instituicoes/${event.institutionId}` : "instituicoes/private";
                    window.location.href = `/${instPath}/turma/${event.classId}/planejamentos/novo?date=${event.date.toISOString().split('T')[0]}`;
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#7F56D9] hover:bg-[#6941C6] text-white text-[14px] font-medium rounded-lg transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Ver planejamento
                </button>
              </div>
            )}

         </div>
      </div>
    </div>
  );
}
