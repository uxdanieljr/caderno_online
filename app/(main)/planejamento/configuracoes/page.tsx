"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, GripVertical, Eye, EyeOff, Check, ArrowLeft } from "lucide-react";
import { usePlanSettings, PlanField } from "@/hooks/use-plan-settings";
import { Button } from "@/components/base/buttons/button";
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

  const { fields, isLoaded, toggleVisibility, reorderFields } = usePlanSettings();
  const [localFields, setLocalFields] = useState<PlanField[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isLoaded) {
      setLocalFields(fields);
    }
  }, [fields, isLoaded]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = localFields.findIndex((item) => item.id === active.id);
      const newIndex = localFields.findIndex((item) => item.id === over.id);
      
      const newOrder = arrayMove(localFields, oldIndex, newIndex);
      setLocalFields(newOrder);
    }
  };

  const handleToggleVisibility = (id: string) => {
    setLocalFields(current => 
      current.map(f => {
        if (f.id === id && !f.required) {
          return { ...f, visible: !f.visible };
        }
        return f;
      })
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    reorderFields(localFields);
    
    // Simulate slight delay for better UX
    setTimeout(() => {
      setIsSaving(false);
      router.push(`/planejamento`);
    }, 500);
  };

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB] dark:bg-[#111827]">
      <div className="p-6 lg:p-10 max-w-4xl mx-auto w-full">
        
        {/* Header/Breadcrumbs */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex items-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
            <button onClick={() => router.push('/planejamento')} className="hover:text-[#111827] dark:hover:text-[#F9FAFB] transition-colors">
              Planejamentos
            </button>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-[#111827] dark:text-[#F9FAFB] font-medium">Configurações</span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => router.push(`/planejamento`)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-[#1F2937] text-[#6B7280] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-2xl lg:text-[28px] font-bold text-[#111827] dark:text-[#F9FAFB] tracking-tight">
                  Configurações do Planejamento
                </h1>
              </div>
              <p className="text-[15px] text-[#6B7280] dark:text-[#9CA3AF] mt-1 ml-11">
                Personalize quais campos aparecem e em qual ordem ao criar um novo plano de aula.
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button 
                variant="outline" 
                color="secondary" 
                onClick={() => router.push(`/planejamento`)}
                className="flex-1 sm:flex-none"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleSave} 
                loading={isSaving}
                iconLeading={!isSaving ? <Check className="w-4 h-4" /> : undefined}
                className="flex-1 sm:flex-none"
              >
                Salvar alterações
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-[#F0F2F5] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-2xl p-6 lg:p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-[16px] font-semibold text-[#111827] dark:text-[#F9FAFB] mb-1">Ordem dos campos</h2>
            <p className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
              Arraste para reordenar. Clique no ícone de olho para ocultar/exibir um campo.
            </p>
          </div>

          <div className="max-w-2xl">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={localFields.map(f => f.id)}
                strategy={verticalListSortingStrategy}
              >
                {localFields.map((field) => (
                  <SortableFieldItem 
                    key={field.id} 
                    field={field} 
                    onToggle={handleToggleVisibility}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        </div>

      </div>
    </div>
  );
}
