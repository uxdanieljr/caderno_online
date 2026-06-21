"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search, Calendar as CalendarIcon, Clock } from "lucide-react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { createClient } from "@/utils/supabase/client";
import { extrapolateScheduleDates } from "@/utils/schedule-utils";
import { useRouter } from "next/navigation";

export type PlanRow = {
  id?: string;
  className: string;
  institutionName: string;
  institutionId?: string;
  subject: string;
  status: "Pendente" | "Concluído";
  title: string;
  date: string; // ISO Date YYYY-MM-DD
  startTime: string;
  endTime: string;
  classId: string;
};

interface PlanejamentoTableProps {
  classIdFilter?: string; // Se passado, filtra apenas para esta turma
}

export function PlanejamentoTable({ classIdFilter }: PlanejamentoTableProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"Semana" | "Mês">("Semana");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<PlanRow[]>([]);
  const [search, setSearch] = useState("");

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, [currentDate, viewMode, classIdFilter]);

  const fetchData = async () => {
    setLoading(true);
    const { data: userAuth } = await supabase.auth.getUser();
    if (!userAuth?.user) return;

    // Get date range bounds
    const startOfRange = new Date(currentDate);
    const endOfRange = new Date(currentDate);
    
    if (viewMode === "Semana") {
      const day = startOfRange.getDay();
      startOfRange.setDate(startOfRange.getDate() - day);
      endOfRange.setDate(endOfRange.getDate() + (6 - day));
    } else {
      startOfRange.setDate(1);
      endOfRange.setMonth(endOfRange.getMonth() + 1);
      endOfRange.setDate(0);
    }

    startOfRange.setHours(0, 0, 0, 0);
    endOfRange.setHours(23, 59, 59, 999);

    const startStr = startOfRange.toISOString().split('T')[0];
    const endStr = endOfRange.toISOString().split('T')[0];

    // Fetch classes
    let classesQuery = supabase
      .from("classes")
      .select("*, institutions(name)")
      .eq("professor_id", userAuth.user.id);
      
    if (classIdFilter) {
      classesQuery = classesQuery.eq("id", classIdFilter);
    }

    const { data: classesData } = await classesQuery;

    // Fetch existing lesson plans in range
    let plansQuery = supabase
      .from("lesson_plans")
      .select("*")
      .eq("professor_id", userAuth.user.id)
      .gte("date", startStr)
      .lte("date", endStr);
      
    if (classIdFilter) {
      plansQuery = plansQuery.eq("class_id", classIdFilter);
    }

    const { data: plansData } = await plansQuery;

    let generatedRows: PlanRow[] = [];

    if (classesData) {
      for (const cls of classesData) {
        // @ts-ignore
        const instName = cls.institutions?.name || (cls.type === 'private' ? "Aulas Particulares" : "Sem Instituição");
        const rules = cls.schedule_rules || {};
        const days = rules.days || [];
        const startTime = rules.startTime || "";
        const endTime = rules.endTime || "";

        let validStartDate = startStr;
        let validEndDate = endStr;
        
        if (rules.sem1Start && startStr < rules.sem1Start) validStartDate = rules.sem1Start;
        if (rules.sem1End && endStr > rules.sem1End && !rules.sem2Start) validEndDate = rules.sem1End;
        
        if (days.length > 0) {
          const dates = extrapolateScheduleDates(validStartDate, validEndDate, days);
          
          for (const d of dates) {
            const dateStr = d.toISOString().split('T')[0];
            const existingPlan = plansData?.find(p => p.class_id === cls.id && p.date === dateStr);
            
            if (existingPlan) {
              generatedRows.push({
                id: existingPlan.id,
                className: cls.name,
                institutionName: instName,
                institutionId: cls.institution_id,
                subject: cls.subjects?.[0] || "Sem Disciplina",
                status: existingPlan.theme && existingPlan.theme !== "" && existingPlan.theme !== "-" ? "Concluído" : "Pendente",
                title: existingPlan.theme || "-",
                date: dateStr,
                startTime: existingPlan.start_time || startTime,
                endTime: endTime,
                classId: cls.id,
              });
            } else {
              generatedRows.push({
                className: cls.name,
                institutionName: instName,
                institutionId: cls.institution_id,
                subject: cls.subjects?.[0] || "Sem Disciplina",
                status: "Pendente",
                title: "-",
                date: dateStr,
                startTime: startTime,
                endTime: endTime,
                classId: cls.id,
              });
            }
          }
        } else {
            const existingPlansForClass = plansData?.filter(p => p.class_id === cls.id) || [];
            for (const existingPlan of existingPlansForClass) {
              generatedRows.push({
                id: existingPlan.id,
                className: cls.name,
                institutionName: instName,
                institutionId: cls.institution_id,
                subject: cls.subjects?.[0] || "Sem Disciplina",
                status: existingPlan.theme && existingPlan.theme !== "" && existingPlan.theme !== "-" ? "Concluído" : "Pendente",
                title: existingPlan.theme || "-",
                date: existingPlan.date,
                startTime: existingPlan.start_time || startTime,
                endTime: endTime,
                classId: cls.id,
              });
            }
        }
      }
    }
    
    generatedRows.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });

    const uniqueRows = generatedRows.filter((r, idx, self) => 
       idx === self.findIndex(t => t.classId === r.classId && t.date === r.date)
    );

    setRows(uniqueRows);
    setLoading(false);
  };

  const handlePrev = () => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === "Semana") d.setDate(d.getDate() - 7);
      else d.setMonth(d.getMonth() - 1);
      return d;
    });
  };

  const handleNext = () => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === "Semana") d.setDate(d.getDate() + 7);
      else d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  const formatDateLabel = () => {
    if (viewMode === "Semana") {
      const start = new Date(currentDate);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      
      const startDay = start.getDate();
      const endDay = end.getDate();
      const monthStr = start.toLocaleString('pt-BR', { month: 'long' });
      const year = start.getFullYear();
      
      return `${startDay} - ${endDay} de ${monthStr.charAt(0).toUpperCase() + monthStr.slice(1)} de ${year}`;
    } else {
      const monthStr = currentDate.toLocaleString('pt-BR', { month: 'long' });
      const year = currentDate.getFullYear();
      return `${monthStr.charAt(0).toUpperCase() + monthStr.slice(1)} de ${year}`;
    }
  };

  const filteredRows = rows.filter(r => 
    r.className.toLowerCase().includes(search.toLowerCase()) || 
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.institutionName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm flex flex-col flex-1 overflow-hidden min-h-[500px]">
      {/* Controls Header */}
      <div className="p-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <Button color="secondary" className="bg-white font-medium text-[14px] px-4 py-2 h-auto" onClick={() => setCurrentDate(new Date())}>
            {viewMode === "Semana" ? "Semana atual" : "Mês atual"}
          </Button>
          <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-lg p-1">
            <button onClick={handlePrev} className="p-1.5 hover:bg-[#F3F4F6] rounded-md text-[#6B7280] transition-colors"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={handleNext} className="p-1.5 hover:bg-[#F3F4F6] rounded-md text-[#6B7280] transition-colors"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <span className="ml-4 font-semibold text-[#111827] text-[15px]">
            {formatDateLabel()}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-[#F3F4F6] p-1 rounded-lg">
            <button 
              onClick={() => setViewMode("Semana")}
              className={`px-4 py-1.5 text-[14px] font-semibold rounded-md transition-colors ${viewMode === "Semana" ? "bg-white text-[#7F56D9] shadow-sm" : "text-[#6B7280] hover:text-[#374151]"}`}
            >
              Semana
            </button>
            <button 
              onClick={() => setViewMode("Mês")}
              className={`px-4 py-1.5 text-[14px] font-semibold rounded-md transition-colors ${viewMode === "Mês" ? "bg-white text-[#7F56D9] shadow-sm" : "text-[#6B7280] hover:text-[#374151]"}`}
            >
              Mês
            </button>
          </div>
          
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <Input 
              placeholder="Pesquisar" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-10 text-[14px]"
            />
          </div>
        </div>
        
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1 relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
            <div className="w-8 h-8 border-4 border-[#7F56D9] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8">
            <div className="w-12 h-12 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-4">
              <CalendarIcon className="w-6 h-6 text-[#9CA3AF]" />
            </div>
            <h3 className="text-[18px] font-semibold text-[#111827] mb-2">Nenhum planejamento encontrado</h3>
            <p className="text-[#6B7280] text-[14px] max-w-sm">
              Você não tem aulas programadas para este período ou não cadastrou turmas com dias e horários.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                {!classIdFilter && <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Nome</th>}
                <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Disciplina</th>
                <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Planejamento</th>
                <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Título da Aula</th>
                <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Data da aula</th>
                <th className="py-4 px-6 text-[12px] font-medium text-[#6B7280] uppercase tracking-wider">Horário da aula</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-[#E5E7EB] last:border-0 hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                  onClick={() => {
                    const instPath = row.institutionId ? `instituicoes/${row.institutionId}` : "instituicoes/private";
                    router.push(`/${instPath}/turma/${row.classId}/planejamentos/novo?date=${row.date}`);
                  }}
                >
                  {!classIdFilter && (
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-semibold text-[#111827]">{row.className}</span>
                        <span className="text-[13px] text-[#6B7280]">{row.institutionName}</span>
                      </div>
                    </td>
                  )}
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-[#F3F4F6] text-[#374151]">
                      {row.subject}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {row.status === "Concluído" ? (
                       <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-[#ECFDF3] text-[#027A48] border border-[#ABEFC6]">
                         Concluído
                       </span>
                    ) : (
                       <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-[#FFFBEB] text-[#B54708] border border-[#FEF0C7]">
                         Pendente
                       </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-[14px] text-[#4B5563] font-medium">
                    {row.title}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-[14px] text-[#4B5563]">
                      <CalendarIcon className="w-4 h-4 text-[#9CA3AF]" />
                      {new Date(row.date + "T12:00:00").toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-[14px] text-[#4B5563]">
                      <Clock className="w-4 h-4 text-[#9CA3AF]" />
                      {row.startTime?.slice(0, 5)} {row.endTime ? `- ${row.endTime.slice(0, 5)}` : ''}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
