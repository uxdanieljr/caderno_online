"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { DatePicker } from "@/components/application/date-picker/date-picker";
import { ChevronRight, Calendar, UploadCloud, Clock, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { parseDate } from "@internationalized/date";
import { DateRangePicker } from "@/components/application/date-picker/date-range-picker";
import { TimePicker } from "@/components/application/time-picker";

// Tipos para os states do form
type DayCode = "Seg" | "Ter" | "Qua" | "Qui" | "Sex" | "Sáb";

export default function NovaTurmaPage() {
  const router = useRouter();
  const params = useParams();
  const institutionId = params.id as string; // from the route [id]
  const supabase = createClient();

  const [loading, setLoading] = useState(false);

  // State principal de dados
  const [formData, setFormData] = useState({
    name: "",
    number_of_students: "",
    format: "Presencial" as "Presencial" | "Online",
    materials: "",
    start_date: "",
    end_date: "",
    subjects: "",
    notes: ""
  });

  // State para dias e horarios
  const [selectedDays, setSelectedDays] = useState<DayCode[]>([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [sem2StartDate, setSem2StartDate] = useState("");
  const [sem2EndDate, setSem2EndDate] = useState("");
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const daysOfWeek: DayCode[] = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const toggleDay = (day: DayCode) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const attemptCancel = () => {
    const hasData = formData.name || formData.number_of_students || formData.materials || formData.start_date || formData.end_date || formData.subjects || formData.notes || selectedDays.length > 0 || startTime || endTime;
    if (hasData) {
      setIsCancelModalOpen(true);
    } else {
      router.back();
    }
  };

  const handleSave = async () => {
    if (!formData.name) {
      alert("O nome da turma é obrigatório");
      return;
    }

    setLoading(true);

    try {
      const { data: userAuth, error: authErr } = await supabase.auth.getUser();
      if (authErr || !userAuth?.user) {
        console.error("Auth Fail", authErr, userAuth);
        alert(`Falha de auth ao criar turma.\nUser: ${userAuth?.user?.id || 'null'}\nErro: ${authErr?.message || 'Token não encontrado'}\nFaça login novamente.`);
        setLoading(false);
        return;
      }

      const schedule_rules = {
        days: selectedDays,
        startTime,
        endTime,
        sem1Start: formData.start_date,
        sem1End: formData.end_date,
        sem2Start: sem2StartDate,
        sem2End: sem2EndDate
      };

      const { data: newClass, error } = await supabase.from('classes').insert({
        institution_id: institutionId,
        professor_id: userAuth.user.id,
        name: formData.name,
        number_of_students: formData.number_of_students ? parseInt(formData.number_of_students) : null,
        type: 'institution', // hardcoded because we are inside /instituicoes/ route
        format: formData.format === 'Online' ? 'online' : 'presential',
        materials: formData.materials,
        // Optional dates, store only if provided
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        subjects: formData.subjects ? [formData.subjects] : [],
        schedule_rules: schedule_rules,
        notes: formData.notes
      }).select().single();

      if (error) throw error;

      // Se o usuário preencheu as datas do semestre, dia e horário, criar os planejamentos vazios no banco
      if (formData.start_date && formData.end_date && selectedDays.length > 0 && startTime) {
        const { extrapolateScheduleDates, generateEmptyLessonPlans } = await import("@/utils/schedule-utils");
        
        let allDates: Date[] = [];
        
        // Extrapola semestre 1
        const datesSem1 = extrapolateScheduleDates(formData.start_date, formData.end_date, selectedDays);
        allDates = [...allDates, ...datesSem1];
        
        // Extrapola semestre 2 se existir
        if (sem2StartDate && sem2EndDate) {
          const datesSem2 = extrapolateScheduleDates(sem2StartDate, sem2EndDate, selectedDays);
          allDates = [...allDates, ...datesSem2];
        }

        if (allDates.length > 0) {
          const emptyPlans = generateEmptyLessonPlans(newClass.id, userAuth.user.id, allDates, startTime);
          
          const { error: plansError } = await supabase.from('lesson_plans').insert(emptyPlans);
          if (plansError) {
            console.error("Erro ao criar planejamentos vazios:", plansError);
          }
        }
      }

      // Retorna para a página da instituição
      router.back();

    } catch (err: any) {
      console.error(err);
      alert("Falha ao criar turma: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full h-full p-6 lg:p-10 relative animate-in fade-in duration-500">
      {/* Container Principal */}
      <div className="flex-1 flex flex-col relative overflow-visible">

        {/* Breadcrumb Título */}
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-6">
          <div className="w-5 h-5 flex items-center justify-center opacity-60">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-4" /><path d="M9 11v2" /><path d="M9 15v2" /></svg>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">Adicionar turma</span>
        </div>

        {/* Hero do FormHeader */}
        <div className="mb-8">
          <h1 className="text-[28px] font-bold text-[#111827] dark:text-white leading-tight mb-2">Adicionar turma</h1>
          <p className="text-[15px] font-medium text-[#6B7280]">Preencha as informações e crie sua turma</p>
        </div>

        {/* Card do Formulário Branco */}
        <div className="bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl shadow-sm mb-12">

          {/* Header do Card com Botões principais omitidos por estarem no bottom agora */}
          <div className="px-8 py-5 border-b border-[#E5E7EB] dark:border-[#374151] flex flex-col">
            <h2 className="text-[18px] font-semibold text-[#111827] dark:text-white">Informações da turma</h2>
            <p className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">Preencha as informações de sua turma.</p>
          </div>

          {/* Form Fields - Cada Row é um Grid Left/Right */}
          <div className="flex flex-col">

            {/* Nome da turma */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Nome da turma</span>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e as string })}
                placeholder="Escreva o nome da turma"
                className="max-w-[500px]"
              />
            </div>

            {/* Número de alunos */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                Número de alunos <span className="text-[#6B7280] font-normal">(opcional)</span>
              </span>
              <Input
                value={formData.number_of_students}
                onChange={(e) => setFormData({ ...formData, number_of_students: e as string })}
                placeholder="Ex: 32"
                className="max-w-[500px]"
                type="number"
              />
            </div>

            {/* Disciplinas lecionadas */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Disciplinas lecionadas</span>
              <select
                value={formData.subjects}
                onChange={e => setFormData({ ...formData, subjects: e.target.value })}
                className="max-w-[500px] w-full px-3 py-2.5 bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563] rounded-lg shadow-sm text-[14px] text-[#111827] dark:text-[#D1D5DB] outline-none focus:ring-2 focus:ring-[#7F56D9] appearance-none"
              >
                <option value="">Selecione as disciplinas</option>
                <option value="Matematica">Matemática</option>
                <option value="Fisica">Física</option>
                <option value="Ingles">Inglês</option>
                <option value="Espanhol">Espanhol</option>
              </select>
            </div>

            {/* Formato das aulas */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Formato das aulas</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFormData({ ...formData, format: "Presencial" })}
                  className={`flex-1 max-w-[244px] py-2.5 rounded-lg border text-[14px] font-semibold transition-all ${formData.format === 'Presencial' ? 'border-[#7F56D9] text-[#7F56D9] bg-[#F9F5FF] dark:bg-[#7F56D9]/10' : 'border-[#D1D5DB] dark:border-[#4B5563] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151]'}`}
                >
                  Presencial
                </button>
                <button
                  onClick={() => setFormData({ ...formData, format: "Online" })}
                  className={`flex-1 max-w-[244px] py-2.5 rounded-lg border text-[14px] font-semibold transition-all ${formData.format === 'Online' ? 'border-[#7F56D9] text-[#7F56D9] bg-[#F9F5FF] dark:bg-[#7F56D9]/10' : 'border-[#D1D5DB] dark:border-[#4B5563] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F9FAFB] dark:hover:bg-[#374151]'}`}
                >
                  Online
                </button>
              </div>
            </div>

            {/* Materiais didáticos */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                Materiais didáticos <span className="text-[#6B7280] font-normal">(opcional)</span>
              </span>
              <Input
                value={formData.materials}
                onChange={(e) => setFormData({ ...formData, materials: e as string })}
                placeholder="Adicione os materiais didáticos disponíveis"
                className="max-w-[500px]"
              />
            </div>

            {/* Início e fim das aulas */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Duração dos semestres</span>
              <div className="flex flex-col gap-5 max-w-[500px]">

                {/* 1º Semestre */}
                <div className="flex-1 w-full">
                  <label className="text-[13px] font-medium text-[#4B5563] mb-1.5 block">1º Semestre</label>
                  <div className="flex items-center gap-3">
                    <div>
                      <DatePicker
                        defaultFocusedValue={parseDate(`${new Date().getFullYear()}-01-01`)}
                        maxValue={parseDate(`${new Date().getFullYear()}-06-30`)}
                        value={formData.start_date ? parseDate(formData.start_date) : null}
                        onChange={(val: any) => setFormData({ ...formData, start_date: val ? val.toString() : "" })}
                      />
                    </div>
                    <span className="text-[#9CA3AF] font-medium">—</span>
                    <div>
                      <DatePicker
                        defaultFocusedValue={parseDate(`${new Date().getFullYear()}-06-01`)}
                        maxValue={parseDate(`${new Date().getFullYear()}-08-31`)}
                        value={formData.end_date ? parseDate(formData.end_date) : null}
                        onChange={(val: any) => setFormData({ ...formData, end_date: val ? val.toString() : "" })}
                      />
                    </div>
                  </div>
                </div>

                {/* 2º Semestre */}
                <div className="flex-1 w-full">
                  <label className="text-[13px] font-medium text-[#4B5563] mb-1.5 block">2º Semestre</label>
                  <div className="flex items-center gap-3">
                    <div>
                      <DatePicker
                        minValue={formData.end_date ? parseDate(formData.end_date) : undefined}
                        defaultFocusedValue={formData.end_date ? parseDate(formData.end_date) : parseDate(`${new Date().getFullYear()}-06-01`)}
                        value={sem2StartDate ? parseDate(sem2StartDate) : null}
                        onChange={(val: any) => setSem2StartDate(val ? val.toString() : "")}
                      />
                    </div>
                    <span className="text-[#9CA3AF] font-medium">—</span>
                    <div>
                      <DatePicker
                        value={sem2EndDate ? parseDate(sem2EndDate) : null}
                        onChange={(val: any) => setSem2EndDate(val ? val.toString() : "")}
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>



            {/* Dia e horário de aula */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Dia e horário de aula</span>
              <div className="flex flex-col gap-4 max-w-[500px]">
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(day => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`w-12 h-10 rounded-lg border text-[14px] font-medium transition-colors ${selectedDays.includes(day) ? 'bg-[#7F56D9] border-[#7F56D9] text-white' : 'bg-white border-[#D1D5DB] text-[#374151] hover:bg-gray-50'}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-[140px]">
                    <TimePicker
                      value={startTime}
                      onChange={setStartTime}
                    />
                  </div>
                  <span className="text-[14px] text-[#4B5563] font-medium">até</span>
                  <div className="w-[140px]">
                    <TimePicker
                      value={endTime}
                      onChange={setEndTime}
                    />
                  </div>
                  <button className="text-[14px] font-semibold text-[#374151] ml-2 hover:text-[#111827]">
                    Customizar
                  </button>
                </div>
              </div>
            </div>

            {/* Anotações extras */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">Anotações extras</span>
              <textarea
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notas ou lembretes sobre a turma."
                className="max-w-[500px] w-full min-h-[140px] px-4 py-3 bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563] rounded-xl shadow-sm text-[14px] text-[#111827] dark:text-[#D1D5DB] outline-none focus:ring-2 focus:ring-[#7F56D9] resize-none"
              />
            </div>

            {/* Documentos */}
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] items-start py-8 mx-8 gap-6">
              <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                Documentos <span className="text-[#6B7280] font-normal">(opcional)</span>
              </span>
              <div className="max-w-[500px] w-full border-[1.5px] border-dashed border-[#D1D5DB] dark:border-[#4B5563] bg-white dark:bg-[#111827] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors">
                <div className="w-10 h-10 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center mb-3">
                  <UploadCloud className="w-5 h-5 text-[#6B7280]" />
                </div>
                <p className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mb-1">
                  <span className="text-[#7F56D9] font-semibold">Clique para fazer upload</span> ou arraste e solte
                </p>
                <p className="text-[12px] text-[#6B7280]">Docx, PNG, JPG ou PDF</p>
              </div>
            </div>

          </div>

          {/* Action Footer DENTRO do form container (borda top) */}
          <div className="px-8 py-5 mt-4 border-t border-[#E5E7EB] dark:border-[#374151] flex justify-end gap-3 bg-[#F9FAFB] dark:bg-[#111827]/50 rounded-b-2xl">
            <Button color="secondary" className="px-5 shadow-sm rounded-lg border-[#D1D5DB] dark:border-[#4B5563] bg-white h-10" onClick={attemptCancel}>
              Cancelar
            </Button>
            <Button color="primary" className="px-5 shadow-sm rounded-lg h-10" onClick={handleSave} isLoading={loading}>
              Criar turma
            </Button>
          </div>

        </div>

      </div>

      {/* Modal de Cancelamento de Dados Não Salvos */}
      {
        isCancelModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#101828]/40 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl w-full max-w-[440px] overflow-hidden animate-in fade-in zoom-in-[0.98] duration-200 border border-[#E5E7EB] dark:border-[#1F2937]">
              <div className="flex items-start justify-between p-6 pb-2">
                <h2 className="text-[20px] font-semibold text-[#111827] dark:text-[#F9FAFB] leading-snug w-[85%]">
                  Descartar alterações?
                </h2>
                <button onClick={() => setIsCancelModalOpen(false)} className="p-2 -mt-2 -mr-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#374151] text-[#6B7280] transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6 flex flex-col gap-4">
                <p className="text-[13.5px] text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                  Você possui dados preenchidos que não foram salvos.<br />
                  Tem certeza que deseja sair agora? Todos os progresso será perdido e cancelado.
                </p>
              </div>
              <div className="flex gap-4 p-6 pt-5 bg-white dark:bg-[#111827]">
                <Button color="secondary" onClick={() => setIsCancelModalOpen(false)} className="flex-1 border-[#D1D5DB] shadow-sm rounded-lg text-[14px] font-semibold h-11">
                  Continuar editando
                </Button>
                <Button color="primary-destructive" className="flex-1 shadow-sm rounded-lg text-[14px] font-semibold h-11" onClick={() => router.back()}>
                  Descartar e Sair
                </Button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
