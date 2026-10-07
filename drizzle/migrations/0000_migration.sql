CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  priority text NOT NULL DEFAULT 'Medium',
  due_date date,
  due_time time,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.tasks FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own insert" ON public.tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.tasks FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own delete" ON public.tasks FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX tasks_user_idx ON public.tasks(user_id, due_date);

CREATE OR REPLACE FUNCTION public.seed_demo_tasks()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.tasks (user_id, title, category, priority, due_date, due_time, completed, completed_at) VALUES
  (NEW.id, 'Finish Software Engineering assignment', 'Study', 'High', current_date + 1, '23:59', false, null),
  (NEW.id, 'Call Sara', 'Personal', 'Medium', current_date, '20:00', false, null),
  (NEW.id, 'Buy stationery', 'Shopping', 'Low', current_date + 3, null, false, null),
  (NEW.id, 'Gym session', 'Health', 'Medium', current_date, '18:00', false, null),
  (NEW.id, 'Prepare slides for team meeting', 'Work', 'High', current_date + 2, '10:00', false, null),
  (NEW.id, 'Read chapter 4 of Databases', 'Study', 'Medium', current_date - 1, null, true, now());
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.seed_demo_tasks() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created_seed AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.seed_demo_tasks();