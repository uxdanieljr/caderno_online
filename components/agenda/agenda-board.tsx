"use client";

import { useState, useEffect } from "react";
import { SidebarPanel } from "@/components/agenda/sidebar-panel";
import { WeeklyGrid } from "@/components/agenda/weekly-grid";
import { EventModal } from "@/components/agenda/event-modal";
import { ViewEventModal } from "@/components/agenda/view-event-modal";

import { createClient } from "@/utils/supabase/client";
import { extrapolateScheduleDates } from "@/utils/schedule-utils";

export type CalendarEvent = {
  id: string;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: "Evento" | "Aula avulsa" | "Aula de Turma";
  allDay?: boolean;
  recurrence?: string;
  recurrenceRule?: any;
  notifications?: string;
  classId?: string; // Para redirecionar para o planejamento
  institutionId?: string; 
};

export function AgendaBoard() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventModalData, setEventModalData] = useState<{ date: Date, startTime: string, endTime: string, type: "Evento" | "Aula avulsa", editEventId?: string, title?: string } | null>(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchAgendaData();
  }, [currentDate]);

  const fetchAgendaData = async () => {
    setLoading(true);
    const { data: userAuth } = await supabase.auth.getUser();
    if (!userAuth?.user) return;

    // Calcular limites da semana
    const startOfRange = new Date(currentDate);
    const day = startOfRange.getDay();
    startOfRange.setDate(startOfRange.getDate() - day);
    
    const endOfRange = new Date(startOfRange);
    endOfRange.setDate(endOfRange.getDate() + 6);

    startOfRange.setHours(0, 0, 0, 0);
    endOfRange.setHours(23, 59, 59, 999);

    const startStr = startOfRange.toISOString().split('T')[0];
    const endStr = endOfRange.toISOString().split('T')[0];

    // Buscar Eventos (Tabela events)
    const { data: dbEvents } = await supabase
      .from("events")
      .select("*")
      .eq("professor_id", userAuth.user.id)
      .gte("date", startStr)
      .lte("date", endStr);

    // Buscar Turmas (Para extrapolar aulas da semana)
    const { data: classesData } = await supabase
      .from("classes")
      .select("*")
      .eq("professor_id", userAuth.user.id);

    const mergedEvents: CalendarEvent[] = [];

    // Adiciona eventos do banco
    if (dbEvents) {
      dbEvents.forEach(e => {
        mergedEvents.push({
          id: e.id,
          title: e.title,
          date: new Date(e.date + "T12:00:00"),
          startTime: e.start_time,
          endTime: e.end_time,
          type: e.type as "Evento" | "Aula avulsa",
          allDay: e.all_day,
          recurrence: e.recurrence,
          classId: e.class_id,
        });
      });
    }

    // Extrapola aulas das turmas
    if (classesData) {
      classesData.forEach(cls => {
        const rules = cls.schedule_rules || {};
        const days = rules.days || [];
        const startTime = rules.startTime || "08:00";
        const endTime = rules.endTime || "09:00";

        let validStartDate = startStr;
        let validEndDate = endStr;
        
        if (rules.sem1Start && startStr < rules.sem1Start) validStartDate = rules.sem1Start;
        if (rules.sem1End && endStr > rules.sem1End && !rules.sem2Start) validEndDate = rules.sem1End;

        if (days.length > 0) {
          const dates = extrapolateScheduleDates(validStartDate, validEndDate, days);
          
          dates.forEach(d => {
            const dateStr = d.toISOString().split('T')[0];
            mergedEvents.push({
              id: `class-${cls.id}-${dateStr}`, // ID virtual
              title: `Aula: ${cls.name}`,
              date: new Date(dateStr + "T12:00:00"),
              startTime: startTime,
              endTime: endTime,
              type: "Aula de Turma",
              classId: cls.id,
              institutionId: cls.institution_id,
            });
          });
        }
      });
    }

    setEvents(mergedEvents);
    setLoading(false);
  };

  const handleOpenCreateModal = (date: Date, startTime: string, endTime: string) => {
    setEventModalData({ date, startTime, endTime, type: "Evento" });
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEventModalData({ 
       date: event.date, 
       startTime: event.startTime, 
       endTime: event.endTime, 
       type: event.type === "Aula de Turma" ? "Aula avulsa" : event.type, // Fallback safely
       editEventId: event.id,
       title: event.title
    });
    setIsViewModalOpen(false);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (data: Omit<CalendarEvent, "id">, editId?: string) => {
    // Optimistic Update
    if (editId && !editId.startsWith('class-')) {
      setEvents(evs => evs.map(e => e.id === editId ? { ...data, id: editId } as CalendarEvent : e));
    } else {
      setEvents(evs => [...evs, { ...data, id: Math.random().toString(36).substring(2, 9) } as CalendarEvent]);
    }
    setIsEventModalOpen(false);
    
    // Na prática, aqui salvaríamos no supabase.
    // await supabase.from('events').upsert({...})
  };

  const handleDeleteEvent = async (id: string) => {
    // Optimistic Delete
    setEvents(evs => evs.filter(e => e.id !== id));
    setIsViewModalOpen(false);
    
    if (!id.startsWith('class-')) {
       // await supabase.from('events').delete().eq('id', id);
    }
  };

  const handleEventClick = (id: string) => {
    setSelectedEventId(id);
    setIsViewModalOpen(true);
  };

  const selectedEvent = events.find(e => e.id === selectedEventId) || null;

  return (
    <div className="flex flex-col lg:flex-row flex-1 min-h-[600px] relative">
      <SidebarPanel 
        currentDate={currentDate} 
        onChangeDate={setCurrentDate} 
        onQuickCreate={() => handleOpenCreateModal(currentDate, "10:00", "11:00")}
      />
      
      <WeeklyGrid 
        currentDate={currentDate}
        onChangeDate={setCurrentDate}
        events={events}
        onEmptySlotClick={handleOpenCreateModal}
        onEventClick={handleEventClick}
      />

      <EventModal 
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        initialData={eventModalData}
        onSave={handleSaveEvent}
      />

      {selectedEvent && (
        <ViewEventModal 
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          event={selectedEvent}
          onEdit={() => handleEditEvent(selectedEvent)}
          onDelete={() => handleDeleteEvent(selectedEvent.id)}
        />
      )}
    </div>
  );
}
