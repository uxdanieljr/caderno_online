"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ChevronRight, GripVertical, Eye, EyeOff, Check } from "lucide-react";
import { usePlanSettings, PlanField } from "@/hooks/use-plan-settings";
import { Button } from "@/components/base/buttons/button";
import { createClient } from "@/utils/supabase/client";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Sortable Item Component
function SortableFieldItem({ 
  field, 
  onToggle 
}: { 
  field: PlanField; 
  onToggle: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`flex items-center justify-between p-4 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-xl mb-3 shadow-sm ${isDragging ? 'shadow-md border-[#7F56D9]' : ''}`}
    >
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <button 
          {...attributes} 
          {...listeners} 
          className="cursor-grab hover:bg-[#F3F4F6] dark:hover:bg-[#374151] p-1.5 rounded-md text-[#9CA3AF] transition-colors"
        >
          <GripVertical className="w-5 h-5" />
        </button>
        
        <div>
          <p className="text-[14px] font-semibold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
            {field.label}
            {field.required && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F3F4F6] dark:bg-[#374151] text-[#6B7280] dark:text-[#D1D5DB] font-medium">Obrigatório</span>}
          </p>
          <p className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
            {field.visible ? "Visível no formulário" : "Oculto no formulário"}
          </p>
        </div>
      </div>

      <button
        onClick={() => onToggle(field.id)}
        disabled={field.required}
        className={`flex items-center justify-center p-2 rounded-lg transition-colors ${field.required ? 'opacity-50 cursor-not-allowed text-[#D1D5DB]' : 'hover:bg-[#F3F4F6] dark:hover:bg-[#374151] cursor-pointer'} ${field.visible ? 'text-[#7F56D9]' : 'text-[#9CA3AF]'}`}
      >
        {field.visible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
      </button>
    </div>
  );
}

export default function ConfiguracoesPlanejamentoPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const institutionId = params.id as string;
  const turmaId = params.turmaId as string;
  const themeQuery = searchParams.get("theme");

  const [institutionName, setInstitutionName] = useState("Instituições");
  const [className, setClassName] = useState("Turma");

  useEffect(() => {
    const fetchNames = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('classes')
        .select('name, institutions(name)')
        .eq('id', turmaId)
        .maybeSingle();

      if (data) {
        setClassName(data.name || "Turma");
        // @ts-ignore
        if (data.institutions && data.institutions.name) {
          // @ts-ignore
          setInstitutionName(data.institutions.name);
        } else {
          setInstitutionName("Aulas Particulares");
        }
      }
    };
    if (turmaId) fetchNames();
  }, [turmaId]);

  const { fields, isLoaded, toggleVisibility, reorderFields } = usePlanSettings();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      
      const newFields = arrayMove(fields, oldIndex, newIndex);
      reorderFields(newFields);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col w-full h-full p-6 lg:p-10 relative">
        <div className="flex-1 flex flex-col relative overflow-visible">
          <div className="w-72 h-4 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse mb-6"></div>
          
          <div className="flex justify-between items-start mb-8">
            <div className="flex flex-col gap-3">
              <div className="w-64 h-8 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
              <div className="w-80 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md animate-pulse"></div>
            </div>
            <div className="w-28 h-10 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg animate-pulse"></div>
          </div>
          
          <div className="flex flex-col gap-2 mb-4">
            <div className="w-40 h-5 bg-[#E5E7EB] dark:bg-[#374151] rounded-md animate-pulse"></div>
            <div className="w-96 h-4 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-md animate-pulse"></div>
          </div>
          
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-full h-20 bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-xl animate-pulse shadow-sm"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full p-6 lg:p-10 relative animate-in fade-in duration-500">
      <div className="flex-1 flex flex-col relative overflow-visible">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-6">
          <button onClick={() => router.push(`/instituicoes`)} className="hover:text-[#111827] transition-colors">{institutionName}</button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <button onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}`)} className="hover:text-[#111827] transition-colors">{className}</button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <button onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}/planejamentos/novo`)} className="hover:text-[#111827] transition-colors">
            {themeQuery && themeQuery.trim().length > 0 ? themeQuery : "Planejamento de aula"}
          </button>
          <ChevronRight className="w-4 h-4 opacity-50" />
          <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">Configurações</span>
        </div>

        {/* Hero Area */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-[28px] font-bold text-[#111827] dark:text-white leading-tight mb-2">Configurações do Planejamento</h1>
            <p className="text-[15px] font-medium text-[#6B7280]">Ordene os campos e escolha quais exibir no seu formulário.</p>
          </div>
          <Button 
            color="primary" 
            iconLeading={<Check className="w-4 h-4"/>}
            onClick={() => router.push(`/instituicoes/${institutionId}/turma/${turmaId}/planejamentos/novo`)}
          >
            Concluir
          </Button>
        </div>

        {/* Content */}
        <div className="w-full bg-transparent">
          <div className="mb-4">
            <h3 className="text-[16px] font-semibold text-[#111827] dark:text-white">Ordem dos campos</h3>
            <p className="text-[14px] text-[#6B7280] mt-1">Arraste os itens para reordená-los ou clique no ícone de olho para esconder campos opcionais.</p>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={fields.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col">
                {fields.map((field) => (
                  <SortableFieldItem 
                    key={field.id} 
                    field={field} 
                    onToggle={toggleVisibility} 
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

      </div>
    </div>
  );
}
