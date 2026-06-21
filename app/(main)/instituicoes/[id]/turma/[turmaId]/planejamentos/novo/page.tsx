"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { InputDate } from "@/components/base/input/input-date";
import { TimePicker } from "@/components/application/time-picker";
import { ChevronRight, Settings, UploadCloud, ChevronLeft } from "lucide-react";
import { usePlanSettings, PlanField } from "@/hooks/use-plan-settings";
import { parseDate } from "@internationalized/date";
import { createClient } from "@/utils/supabase/client";

export default function NovoPlanejamentoPage() {
  const router = useRouter();
  const params = useParams();
  const institutionId = params.id as string;
  const turmaId = params.turmaId as string;

  const { fields, isLoaded } = usePlanSettings();

  const searchParams = useSearchParams();
  const dateQuery = searchParams.get("date");

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [institutionName, setInstitutionName] = useState("Instituições");
  const [className, setClassName] = useState("Turma");
  const [planId, setPlanId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data: classData } = await supabase
        .from('classes')
        .select('name, institutions(name)')
        .eq('id', turmaId)
        .maybeSingle();

      if (classData) {
        setClassName(classData.name || "Turma");
        // @ts-ignore
        if (classData.institutions && classData.institutions.name) {
          // @ts-ignore
          setInstitutionName(classData.institutions.name);
        } else {
          setInstitutionName("Aulas Particulares");
        }
      }

      if (dateQuery) {
        setFormData(prev => ({ ...prev, date: dateQuery }));
        
        const { data: userAuth } = await supabase.auth.getUser();
        if (userAuth?.user) {
          const { data: planData } = await supabase
            .from('lesson_plans')
            .select('*')
            .eq('class_id', turmaId)
            .eq('date', dateQuery)
            .eq('professor_id', userAuth.user.id)
            .maybeSingle();

          if (planData) {
            setPlanId(planData.id);
            setFormData({
              theme: planData.theme || "",
              base_curriculum: planData.base_curriculum || "",
              methodology: planData.methodology || "",
              didactic_resources: planData.didactic_resources || "",
              date: planData.date || "",
              start_time: planData.start_time || "",
              end_time: planData.end_time || "",
              general_objective: planData.general_objective || "",
              specific_objective: planData.specific_objective || "",
              content_development: planData.content_development || "",
              evaluation: planData.evaluation || "",
              comments: planData.comments || "",
            });
          }
        }
      }
      setInitialLoading(false);
    };
    if (turmaId) fetchData();
  }, [turmaId, dateQuery]);

  if (!isLoaded || initialLoading) {
    return (
      <div className="flex flex-col w-full h-full p-6 lg:p-10 relative">
        <div className="flex-1 flex flex-col relative overflow-visible">
          <div className="w-64 h-4 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse mb-6"></div>
          
          <div className="flex justify-between items-start mb-8">
            <div className="flex flex-col gap-3">
              <div className="w-56 h-8 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
              <div className="w-80 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md animate-pulse"></div>
            </div>
            <div className="w-32 h-10 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
          </div>
          
          <div className="bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl shadow-sm p-8 flex flex-col gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col gap-3 pb-6 border-b border-[#E5E7EB] dark:border-[#374151] last:border-0 last:pb-0">
                <div className="w-40 h-4 bg-[#F3F4F6] dark:bg-[#374151] rounded-md"></div>
                <div className="w-full h-12 bg-[#F9FAFB] dark:bg-[#111827] rounded-xl border border-[#E5E7EB] dark:border-[#374151]"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleFieldChange = (id: string, value: any) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = async (isConclusion: boolean = false) => {
    setIsSaving(true);
    const supabase = createClient();
    const { data: userAuth } = await supabase.auth.getUser();
    if (!userAuth?.user) {
      setIsSaving(false);
      return;
    }

    const payload = {
      professor_id: userAuth.user.id,
      class_id: turmaId,
      date: formData.date || null,
      start_time: formData.start_time || null,
      end_time: formData.end_time || null,
      theme: formData.theme || "",
      base_curriculum: formData.base_curriculum || "",
      methodology: formData.methodology || "",
      didactic_resources: formData.didactic_resources || "",
      general_objective: formData.general_objective || "",
      specific_objective: formData.specific_objective || "",
      content_development: formData.content_development || "",
      evaluation: formData.evaluation || "",
      comments: formData.comments || "",
      updated_at: new Date().toISOString()
    };

    let resultError = null;

    if (planId) {
      const { error } = await supabase
        .from('lesson_plans')
        .update(payload)
        .eq('id', planId);
      resultError = error;
    } else {
      // Check if plan exists for this date just in case
      if (payload.date) {
        const { data: existingPlan } = await supabase
          .from('lesson_plans')
          .select('id')
          .eq('class_id', turmaId)
          .eq('date', payload.date)
          .maybeSingle();

        if (existingPlan) {
          const { error } = await supabase
            .from('lesson_plans')
            .update(payload)
            .eq('id', existingPlan.id);
          resultError = error;
          setPlanId(existingPlan.id);
        } else {
          const { data, error } = await supabase
            .from('lesson_plans')
            .insert({ ...payload, created_at: new Date().toISOString() })
            .select('id')
            .single();
          resultError = error;
          if (data) setPlanId(data.id);
        }
      } else {
        const { data, error } = await supabase
          .from('lesson_plans')
          .insert({ ...payload, created_at: new Date().toISOString() })
          .select('id')
          .single();
        resultError = error;
        if (data) setPlanId(data.id);
      }
    }

    setIsSaving(false);

    if (resultError) {
      alert(`Erro ao salvar plano de aula: ${resultError.message}`);
    } else if (isConclusion) {
      router.push(`/instituicoes/${institutionId}/turma/${turmaId}`);
    } else {
      // alert visual feedback can be added here
    }
  };

  const renderField = (field: PlanField) => {
    switch (field.id) {
      case "theme":
      case "base_curriculum":
      case "methodology":
      case "didactic_resources":
        return (
          <div className="flex flex-col gap-2">
            <Input 
              value={formData[field.id] || ""}
              onChange={(e) => handleFieldChange(field.id, e as string)}
              placeholder={`Digite o ${field.label.toLowerCase()}`}
            />
          </div>
        );
      case "date":
        return (
          <div className="flex flex-col gap-2">
            <InputDate 
              value={formData[field.id] ? parseDate(formData[field.id]) : null}
              onChange={(val: any) => handleFieldChange(field.id, val ? val.toString() : "")}
            />
          </div>
        );
      case "start_time":
        return (
          <div className="flex flex-col gap-2 max-w-[200px]">
            <TimePicker 
              value={formData[field.id] || ""}
              onChange={(val) => handleFieldChange(field.id, val)}
            />
          </div>
        );
      case "general_objective":
      case "specific_objective":
      case "content_development":
      case "evaluation":
      case "comments":
        return (
          <div className="flex flex-col gap-2">
            <textarea 
              value={formData[field.id] || ""}
              onChange={e => handleFieldChange(field.id, e.target.value)}
              placeholder={`Escreva aqui o ${field.label.toLowerCase()}...`}
              className="w-full min-h-[120px] px-4 py-3 rounded-xl shadow-sm text-[14px] outline-none focus:ring-2 focus:ring-[#7F56D9] resize-none bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563] text-[#111827] dark:text-[#D1D5DB]"
            />
          </div>
        );
      case "documents":
        return (
          <div className="max-w-[500px] w-full border-[1.5px] border-dashed border-[#D1D5DB] dark:border-[#4B5563] bg-white dark:bg-[#111827] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937] transition-colors mt-2">
            <div className="w-10 h-10 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center mb-3">
               <UploadCloud className="w-5 h-5 text-[#6B7280]" />
            </div>
            <p className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mb-1">
               <span className="text-[#7F56D9] font-semibold">Clique para fazer upload</span> ou arraste e solte
            </p>
            <p className="text-[12px] text-[#6B7280]">Docx, PNG, JPG ou PDF</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col w-full h-full p-6 lg:p-10 relative animate-in fade-in duration-500">
      <div className="flex-1 flex flex-col relative overflow-visible">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-6">
          <button onClick={() => router.push(`/instituicoes`)} className="hover:text-[#111827] transition-colors">{institutionName}</button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <button onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}`)} className="hover:text-[#111827] transition-colors">{className}</button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">
            {formData.theme && formData.theme.trim().length > 0 ? formData.theme : "Planejamento de aula"}
          </span>
        </div>

        {/* Hero Area */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-[28px] font-bold text-[#111827] dark:text-white leading-tight mb-2">Planejamento de aula</h1>
            <p className="text-[15px] font-medium text-[#6B7280]">Use esta página para estruturar cada parte do seu planejamento de aula.</p>
          </div>
          <Button 
            color="secondary" 
            iconLeading={<Settings className="w-4 h-4"/>}
            onClick={() => {
              const query = formData.theme && formData.theme.trim().length > 0 ? `?theme=${encodeURIComponent(formData.theme)}` : '';
              router.push(`/instituicoes/${institutionId}/turma/${turmaId}/planejamentos/configuracoes${query}`);
            }}
          >
            Configurações
          </Button>
        </div>

        {/* Navigation Mock */}
        <div className="flex justify-between items-center mb-6">
          <button className="flex items-center gap-2 text-[14px] font-medium text-[#6B7280] hover:text-[#111827] transition-colors">
            <ChevronLeft className="w-4 h-4" /> Planejamento anterior
          </button>
          <button className="flex items-center gap-2 text-[14px] font-medium text-[#6B7280] hover:text-[#111827] transition-colors">
            Planejamento seguinte <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl shadow-sm mb-12">
          
          {/* Card Header */}
          <div className="px-8 py-5 border-b border-[#E5E7EB] dark:border-[#374151] flex justify-between items-center flex-wrap gap-4">
            <div className="flex flex-col">
               <h2 className="text-[18px] font-semibold text-[#111827] dark:text-white">Informações do planejamento</h2>
               <p className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Preencha os campos abaixo para criar um planejamento de aula completo.
               </p>
            </div>
            <div className="flex items-center gap-3">
              <Button color="secondary" className="px-4 text-[13px] h-9" onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}`)} disabled={isSaving}>Cancelar</Button>
              <Button color="secondary" className="px-4 text-[13px] h-9" onClick={() => handleSave(false)} isLoading={isSaving}>Salvar alterações</Button>
              <Button color="primary" className="px-5 text-[13px] h-9" onClick={() => handleSave(true)} isLoading={isSaving}>Concluir</Button>
            </div>
          </div>

          {/* Form Fields Rendering based on config */}
          <div className="flex flex-col">
            {fields.map(field => {
              if (!field.visible) return null;
              
              return (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-[240px_1fr] items-start py-8 mx-8 border-b border-[#E5E7EB] dark:border-[#374151] gap-6 last:border-0">
                  <span className="text-[14px] font-medium text-[#374151] dark:text-[#D1D5DB] mt-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </span>
                  <div className="w-full">
                    {renderField(field)}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
}
