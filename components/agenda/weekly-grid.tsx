"use client";

import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { CalendarEvent } from "./agenda-board";
import { useEffect, useRef } from "react";

interface WeeklyGridProps {
  currentDate: Date;
  onChangeDate: (date: Date) => void;
  events: CalendarEvent[];
  onEmptySlotClick: (date: Date, startTime: string, endTime: string) => void;
  onEventClick: (id: string) => void;
}

export function WeeklyGrid({ currentDate, onChangeDate, events, onEmptySlotClick, onEventClick }: WeeklyGridProps) {
  const startDate = startOfWeek(currentDate, { weekStartsOn: 0 }); 
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
  const hours = Array.from({ length: 24 }).map((_, i) => i); // 00:00 to 23:00

  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll para focar próximo ao horário atual
  useEffect(() => {
     if (scrollRef.current) {
        const hour = new Date().getHours();
        // Subtraímos 3h para que a hora atual seja o 4º item (dentro dos 6 primeiros)
        scrollRef.current.scrollTop = Math.max(0, (hour - 3) * 60);
     }
  }, []);

  const calculateEventStyles = (event: CalendarEvent) => {
    const start = event.startTime.split(":");
    const end = event.endTime.split(":");
    
    const startHour = parseInt(start[0], 10);
    const startMin = parseInt(start[1], 10);
    const endHour = parseInt(end[0], 10);
    const endMin = parseInt(end[1], 10);
 
    const top = (startHour * 60) + startMin;
    const durationInMinutes = ((endHour * 60) + endMin) - top;
    
    return {
       top: `${top}px`,
       height: `${Math.max(durationInMinutes, 20)}px`, // No minimum of 20px so tiny events stay visible
    };
  };

  const currentHour = new Date().getHours();
  const currentMinute = new Date().getMinutes();
  const currentTimeTop = (currentHour * 60) + currentMinute;

  return (
    <div className="flex-1 bg-primary border bg-white dark:bg-[#111827] border-[#E5E7EB] dark:border-[#1F2937] rounded-xl overflow-hidden shadow-xs flex flex-col mt-6 lg:mt-0 lg:ml-6 min-w-[700px] xl:min-w-[800px]">
      
      {/* Top Controls */}
      <div className="h-16 border-b border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-between px-4 sm:px-6">
         <div className="flex items-center gap-4">
            <button 
              onClick={() => onChangeDate(new Date())}
              className="px-4 py-1.5 border border-[#E5E7EB] dark:border-[#1F2937] rounded-lg text-sm font-semibold text-[#374151] hover:bg-secondary transition-colors"
            >
              Hoje
            </button>
            <div className="flex items-center gap-1">
              <button onClick={() => onChangeDate(addDays(currentDate, -7))} className="p-1.5 hover:bg-secondary rounded-lg text-[#6B7280]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <button onClick={() => onChangeDate(addDays(currentDate, 7))} className="p-1.5 hover:bg-secondary rounded-lg text-[#6B7280]">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
            <span className="text-lg font-medium ml-2 text-primary capitalize">
              {format(currentDate, "MMMM 'de' yyyy", { locale: ptBR })}
            </span>
         </div>
      </div>

      {/* Grid Container */}
      <div ref={scrollRef} className="overflow-y-auto relative h-[480px] max-h-[480px] flex-none">
         
         {/* Grid Header (Dentro do scroll para linhamento perfeito de colunas) */}
         <div className="grid grid-cols-8 border-b border-[#E5E7EB] dark:border-[#1F2937] sticky top-0 z-30 bg-white dark:bg-[#111827]">
           <div className="col-span-1 border-r border-[#E5E7EB] dark:border-[#1F2937]"></div> {/* Gutter */}
           {weekDays.map((day, idx) => {
             const isSelected = isSameDay(day, currentDate);
             return (
               <div key={idx} className="col-span-1 flex flex-col items-center justify-center py-3 border-r border-[#E5E7EB] dark:border-[#1F2937] last:border-r-0">
                  <span className={`text-xs font-semibold uppercase ${isSelected ? 'text-[#7F56D9]' : 'text-[#667085]'}`}>
                    {format(day, "eee.", { locale: ptBR })}
                  </span>
                  <span className={`text-xl mt-1.5 w-10 h-10 flex items-center justify-center rounded-full ${isSelected ? 'bg-[#7F56D9] text-white shadow-sm' : 'text-[#344054] dark:text-[#E5E7EB]'}`}>
                    {format(day, "d")}
                  </span>
               </div>
             );
           })}
         </div>
         <div className="grid grid-cols-8 relative select-none">
            
            {/* Timeline da Hora Atual conectada à data de hoje real */}
            {weekDays.some(d => isSameDay(d, new Date())) && (
              <div 
                className="absolute left-0 right-0 border-t-[1.5px] border-[#ea4335] z-10 flex pointer-events-none"
                style={{ top: `${currentTimeTop}px` }}
              >
                 <div className="w-2.5 h-2.5 bg-[#ea4335] rounded-full absolute -left-1.5 -top-[5.5px]"></div>
              </div>
            )}

            {/* Time Axis (Left) */}
            <div className="col-span-1 border-r border-[#E5E7EB] dark:border-[#1F2937] bg-primary">
              {hours.map(hour => (
                <div key={hour} className="h-[60px] relative">
                   <div className="absolute -top-3 right-4 text-xs font-medium text-[#667085]">
                     {hour.toString().padStart(2, '0')}:00
                   </div>
                </div>
              ))}
            </div>

            {/* Days Columns */}
            {weekDays.map((day, dIdx) => (
               <div key={dIdx} className="col-span-1 border-r border-[#E5E7EB] dark:border-[#1F2937] last:border-r-0 relative">
                 
                 {/* Clickable Background Slots */}
                 {hours.map(hour => (
                   <div 
                     key={hour} 
                     className="h-[60px] border-b border-[#F2F4F7] dark:border-[#1F2937] relative hover:bg-brand/5 cursor-pointer transition-colors"
                     onClick={() => {
                        const start = `${hour.toString().padStart(2, '0')}:00`;
                        const endHour = hour + 1 > 23 ? 23 : hour + 1;
                        const endLimit = hour + 1 > 23 ? "59" : "00";
                        const end = `${endHour.toString().padStart(2, '0')}:${endLimit}`;
                        onEmptySlotClick(day, start, end);
                     }}
                   >
                   </div>
                 ))}

                 {/* Render Events for this day */}
                 {events.filter(e => {
                    const eventDate = new Date(e.date);
                    if (isSameDay(eventDate, day)) return true;
                    
                    if (e.recurrenceRule && eventDate <= day) {
                       const rule = e.recurrenceRule;
                       if (rule.period === "Dias") return true;
                       if (rule.period === "Semanas" && rule.selectedDays) {
                          if (rule.selectedDays.includes(day.getDay())) return true;
                       }
                    }
                    return false;
                 }).map(event => (
                    <div 
                      key={`${event.id}-${day.getTime()}`}
                      onClick={(e) => {
                         e.stopPropagation();
                         onEventClick(event.id);
                      }}
                      className="absolute left-1 right-1 rounded-md bg-[#F3E8FF] border border-[#D8B4FE] text-[#7F56D9] overflow-hidden cursor-pointer hover:shadow-md transition-shadow z-20 flex flex-col p-1.5"
                      style={calculateEventStyles(event)}
                    >
                       <span className="text-xs font-bold truncate leading-tight">{event.title || "(Sem título)"}</span>
                       <span className="text-[10px] truncate leading-tight opacity-80">{event.startTime} - {event.endTime}</span>
                    </div>
                 ))}

               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
