-- ==============================================================================
-- CADERNO ONLINE - SUPABASE SQL SCHEMA
-- Instruções: Copie este código e cole no painel "SQL Editor" do Supabase e clique em "Run".
-- ==============================================================================

-- 1. Ativando extensão necessária para gerar UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- LIMPEZA DO BANCO: Deleta tabelas velhas caso existam (Permite criar do zero)
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS lesson_plans CASCADE;
DROP TABLE IF EXISTS class_students CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;

-- 2. Tabela: Instituições
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabela: Turmas (Tanto para instituições quanto aulas particulares)
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE, -- NULL se for aula particular
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('institution', 'private')) NOT NULL,
  number_of_students INTEGER,
  school_year TEXT,
  format TEXT CHECK (format IN ('online', 'presential')),
  materials TEXT,
  start_date DATE,
  end_date DATE,
  subjects TEXT[], 
  schedule_rules JSONB, -- Integração direta com a visualização da grade da Agenda
  notes TEXT,
  documents TEXT[], 
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabela: Alunos (Dados Pessoais Universais)
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  birth_date DATE,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabela: Vínculo Alunos x Turmas (Um aluno pode estar em várias turmas e vice-versa)
CREATE TABLE class_students (
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  PRIMARY KEY (class_id, student_id)
);

-- 6. Tabela: Planejamentos (Planos de Aula)
CREATE TABLE lesson_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL, -- Redundância intencional para segurança/velocidade
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  theme TEXT NOT NULL,
  date DATE,
  start_time TIME,
  base_curriculum TEXT[],
  general_objective TEXT,
  specific_objective TEXT,
  methodology TEXT,
  didactic_resources TEXT,
  content_development TEXT,
  evaluation TEXT,
  comments TEXT,
  documents TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabela: Eventos da Agenda (Integração Direta com o Cérebro já criado)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  type TEXT CHECK (type IN ('Evento', 'Aula avulsa')) NOT NULL,
  all_day BOOLEAN DEFAULT FALSE,
  recurrence TEXT,
  recurrence_rule JSONB,
  notifications JSONB, -- Array JSON armazenando 1 ou múltiplas notificações (ex: 15 min antes, 1 dia antes)
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE, -- Preenchido se o evento diz respeito a uma turma
  lesson_plan_id UUID REFERENCES lesson_plans(id) ON DELETE SET NULL, -- Clique no evento abrirá o planejamento
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- POLÍTICAS DE SEGURANÇA (RLS - Row Level Security)
-- Protege os dados vazarem de um professor para outro
-- ==============================================================================

ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Políticas universais: Um professor só lê/altera o que é DELE.
CREATE POLICY "Institutions isolation" ON institutions FOR ALL USING (auth.uid() = professor_id);
CREATE POLICY "Classes isolation" ON classes FOR ALL USING (auth.uid() = professor_id);
CREATE POLICY "Students isolation" ON students FOR ALL USING (auth.uid() = professor_id);
CREATE POLICY "LessonPlans isolation" ON lesson_plans FOR ALL USING (auth.uid() = professor_id);
CREATE POLICY "Events isolation" ON events FOR ALL USING (auth.uid() = professor_id);

-- Para tabela pivô, verificaríamos o dono da class vinculada, mas como a RLS da class filtra o banco, a leitura em Join é segura.
-- Para simplificar inserções, class_students usa a validação de acesso na Class referenciada:
CREATE POLICY "Class Students isolation" ON class_students FOR ALL USING (
  EXISTS (SELECT 1 FROM classes WHERE classes.id = class_students.class_id AND classes.professor_id = auth.uid())
);
