import { useState, useEffect } from "react";

export type PlanField = {
  id: string;
  label: string;
  visible: boolean;
  required: boolean;
};

export const DEFAULT_PLAN_FIELDS: PlanField[] = [
  { id: "theme", label: "Tema da aula", visible: true, required: true },
  { id: "date", label: "Data da aula", visible: true, required: false },
  { id: "start_time", label: "Horário da aula", visible: true, required: false },
  { id: "base_curriculum", label: "BNCC", visible: true, required: false },
  { id: "general_objective", label: "Objetivo Geral", visible: true, required: false },
  { id: "specific_objective", label: "Objetivo Específico", visible: true, required: false },
  { id: "methodology", label: "Metodologia", visible: true, required: false },
  { id: "didactic_resources", label: "Recursos didáticos", visible: true, required: false },
  { id: "content_development", label: "Desenvolvimento da aula", visible: true, required: false },
  { id: "evaluation", label: "Avaliação", visible: true, required: false },
  { id: "comments", label: "Comentários", visible: true, required: false },
  { id: "documents", label: "Documentos", visible: true, required: false },
];

const STORAGE_KEY = "plan_settings_fields";

export function usePlanSettings() {
  const [fields, setFields] = useState<PlanField[]>(DEFAULT_PLAN_FIELDS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as PlanField[];
        // Merge stored with default to ensure no missing fields
        const merged = parsed.map((storedField) => {
          const defaultField = DEFAULT_PLAN_FIELDS.find(f => f.id === storedField.id);
          if (defaultField) {
            return { ...defaultField, visible: storedField.visible };
          }
          return storedField;
        }).filter(f => DEFAULT_PLAN_FIELDS.some(df => df.id === f.id));
        
        // Add any missing new fields from defaults
        const missing = DEFAULT_PLAN_FIELDS.filter(df => !parsed.some(pf => pf.id === df.id));
        setFields([...merged, ...missing]);
      } catch (e) {
        setFields(DEFAULT_PLAN_FIELDS);
      }
    } else {
      setFields(DEFAULT_PLAN_FIELDS);
    }
    setIsLoaded(true);
  }, []);

  const saveFields = (newFields: PlanField[]) => {
    setFields(newFields);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newFields));
  };

  const toggleVisibility = (id: string) => {
    const newFields = fields.map(f => {
      if (f.id === id && !f.required) {
        return { ...f, visible: !f.visible };
      }
      return f;
    });
    saveFields(newFields);
  };

  const reorderFields = (newFields: PlanField[]) => {
    saveFields(newFields);
  };

  return {
    fields,
    isLoaded,
    toggleVisibility,
    reorderFields,
  };
}
