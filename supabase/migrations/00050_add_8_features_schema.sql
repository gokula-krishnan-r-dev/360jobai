
-- ─────────────────────────────────────────────────────────────
-- 1. Extend profiles: quick-apply defaults
-- ─────────────────────────────────────────────────────────────
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS default_resume_url        text,
  ADD COLUMN IF NOT EXISTS quick_apply_expected_salary integer;

-- ─────────────────────────────────────────────────────────────
-- 2. Extend job_alerts: richer filters + name
-- ─────────────────────────────────────────────────────────────
ALTER TABLE job_alerts
  ADD COLUMN IF NOT EXISTS name               text,
  ADD COLUMN IF NOT EXISTS location           text,
  ADD COLUMN IF NOT EXISTS salary_min         integer,
  ADD COLUMN IF NOT EXISTS salary_max         integer,
  ADD COLUMN IF NOT EXISTS notification_count integer NOT NULL DEFAULT 0;

-- ─────────────────────────────────────────────────────────────
-- 3. Extend applications: hiring pipeline stage
-- ─────────────────────────────────────────────────────────────
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS pipeline_stage text NOT NULL DEFAULT 'applied'
    CHECK (pipeline_stage IN ('applied','screened','interviewed','offered','hired','rejected'));

-- ─────────────────────────────────────────────────────────────
-- 4. company_profiles — branded employer page
-- ─────────────────────────────────────────────────────────────
CREATE TABLE company_profiles (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id     uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  slug            text UNIQUE NOT NULL,
  banner_url      text,
  logo_url        text,
  tagline         text,
  description     text,
  culture_highlights text,
  perks           text[],
  gallery_urls    text[] DEFAULT '{}',
  industry        text,
  website         text,
  location        text,
  employee_count  integer,
  founded_year    integer,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE company_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view company profiles"
  ON company_profiles FOR SELECT TO public USING (true);

CREATE POLICY "Employer can insert own profile"
  ON company_profiles FOR INSERT TO authenticated
  WITH CHECK (employer_id = auth.uid());

CREATE POLICY "Employer can update own profile"
  ON company_profiles FOR UPDATE TO authenticated
  USING (employer_id = auth.uid());

CREATE POLICY "Employer can delete own profile"
  ON company_profiles FOR DELETE TO authenticated
  USING (employer_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- 5. company_reviews — seeker reviews of companies
-- ─────────────────────────────────────────────────────────────
CREATE TABLE company_reviews (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_profile_id  uuid NOT NULL REFERENCES company_profiles(id) ON DELETE CASCADE,
  reviewer_id         uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  rating              integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  pros                text,
  cons                text,
  advice              text,
  is_anonymous        boolean NOT NULL DEFAULT true,
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_profile_id, reviewer_id)
);

ALTER TABLE company_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view reviews"
  ON company_reviews FOR SELECT TO public USING (true);

CREATE POLICY "Seeker can insert review"
  ON company_reviews FOR INSERT TO authenticated
  WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Seeker can update own review"
  ON company_reviews FOR UPDATE TO authenticated
  USING (reviewer_id = auth.uid());

CREATE POLICY "Seeker can delete own review"
  ON company_reviews FOR DELETE TO authenticated
  USING (reviewer_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- 6. skill_assessments — quiz definitions
-- ─────────────────────────────────────────────────────────────
CREATE TABLE skill_assessments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_name       text NOT NULL UNIQUE,
  description      text,
  category         text,
  passing_score    integer NOT NULL DEFAULT 70,
  duration_minutes integer NOT NULL DEFAULT 10,
  created_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE skill_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view assessments"
  ON skill_assessments FOR SELECT TO public USING (true);

-- ─────────────────────────────────────────────────────────────
-- 7. skill_questions — questions per assessment
-- ─────────────────────────────────────────────────────────────
CREATE TABLE skill_questions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id  uuid NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
  question_text  text NOT NULL,
  options        jsonb NOT NULL,   -- ["A","B","C","D"]
  correct_index  integer NOT NULL, -- 0-based index into options
  explanation    text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE skill_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view questions"
  ON skill_questions FOR SELECT TO public USING (true);

-- ─────────────────────────────────────────────────────────────
-- 8. skill_badges — earned badges per user
-- ─────────────────────────────────────────────────────────────
CREATE TABLE skill_badges (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  assessment_id  uuid NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
  score          integer NOT NULL,
  earned_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, assessment_id)
);

ALTER TABLE skill_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view badges"
  ON skill_badges FOR SELECT TO public USING (true);

CREATE POLICY "User can earn badge"
  ON skill_badges FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "User can update own badge"
  ON skill_badges FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- 9. referral_points — ledger per user
-- ─────────────────────────────────────────────────────────────
CREATE TABLE referral_points (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  points           integer NOT NULL DEFAULT 0,
  transaction_type text NOT NULL CHECK (transaction_type IN ('earned','redeemed')),
  description      text,
  created_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE referral_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User can view own points"
  ON referral_points FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "User can insert own points"
  ON referral_points FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- 10. interview_slots & interview_bookings RLS (already exist, add if missing)
-- ─────────────────────────────────────────────────────────────
ALTER TABLE interview_slots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_bookings ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename='interview_slots' AND policyname='Employer can manage own slots'
  ) THEN
    CREATE POLICY "Employer can manage own slots"
      ON interview_slots FOR ALL TO authenticated
      USING (employer_id = auth.uid());
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename='interview_slots' AND policyname='Seeker can view slots for their applications'
  ) THEN
    CREATE POLICY "Seeker can view slots for their applications"
      ON interview_slots FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM interview_bookings ib
          WHERE ib.slot_id = interview_slots.id
            AND ib.applicant_id = auth.uid()
        )
        OR employer_id = auth.uid()
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename='interview_bookings' AND policyname='Seeker can manage own bookings'
  ) THEN
    CREATE POLICY "Seeker can manage own bookings"
      ON interview_bookings FOR ALL TO authenticated
      USING (applicant_id = auth.uid());
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename='interview_bookings' AND policyname='Employer can view bookings for their slots'
  ) THEN
    CREATE POLICY "Employer can view bookings for their slots"
      ON interview_bookings FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM interview_slots s
          WHERE s.id = interview_bookings.slot_id
            AND s.employer_id = auth.uid()
        )
      );
  END IF;
END $$;

-- ─────────────────────────────────────────────────────────────
-- 11. job_alerts RLS
-- ─────────────────────────────────────────────────────────────
ALTER TABLE job_alerts ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='job_alerts' AND policyname='User can manage own alerts') THEN
    CREATE POLICY "User can manage own alerts"
      ON job_alerts FOR ALL TO authenticated
      USING (user_id = auth.uid());
  END IF;
END $$;

-- ─────────────────────────────────────────────────────────────
-- 12. Seed skill assessments + questions
-- ─────────────────────────────────────────────────────────────
INSERT INTO skill_assessments (id, skill_name, description, category, passing_score, duration_minutes) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'React',          'Test your React fundamentals: hooks, state, props, lifecycle.', 'Frontend',  70, 10),
  ('a1000000-0000-0000-0000-000000000002', 'Python',         'Core Python: data structures, functions, OOP, generators.',     'Backend',   70, 10),
  ('a1000000-0000-0000-0000-000000000003', 'SQL',            'Database querying, joins, aggregations, and schema design.',    'Database',  70, 10),
  ('a1000000-0000-0000-0000-000000000004', 'JavaScript',     'ES6+, async/await, closures, and the event loop.',              'Frontend',  70, 10),
  ('a1000000-0000-0000-0000-000000000005', 'Node.js',        'Server-side JS: Express, middleware, async patterns.',          'Backend',   70, 10),
  ('a1000000-0000-0000-0000-000000000006', 'TypeScript',     'Types, interfaces, generics, and advanced patterns.',           'Frontend',  70, 10),
  ('a1000000-0000-0000-0000-000000000007', 'Data Analysis',  'Pandas, NumPy, statistics, and data visualization.',            'Data',      70, 10),
  ('a1000000-0000-0000-0000-000000000008', 'UI/UX Design',   'Design principles, accessibility, prototyping, Figma basics.',  'Design',    70, 10),
  ('a1000000-0000-0000-0000-000000000009', 'DevOps',         'CI/CD, Docker, Kubernetes, and cloud deployment concepts.',     'DevOps',    70, 10),
  ('a1000000-0000-0000-0000-000000000010', 'Communication',  'Professional writing, presentation, and remote collaboration.', 'Soft Skills',70, 10)
ON CONFLICT (skill_name) DO NOTHING;

-- React questions
INSERT INTO skill_questions (assessment_id, question_text, options, correct_index, explanation) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Which hook is used to manage side effects in functional components?', '["useState","useEffect","useContext","useReducer"]', 1, 'useEffect runs side effects after render.'),
  ('a1000000-0000-0000-0000-000000000001', 'What does the second argument to useEffect control?', '["The cleanup function","The dependency array","The initial state","The return value"]', 1, 'The dependency array controls when the effect re-runs.'),
  ('a1000000-0000-0000-0000-000000000001', 'Which method triggers a re-render in a class component?', '["forceUpdate","setState","render","componentDidMount"]', 1, 'setState schedules a re-render with new state.'),
  ('a1000000-0000-0000-0000-000000000001', 'What is the purpose of React.memo?', '["Memoize expensive calculations","Prevent unnecessary re-renders of functional components","Create a context","Cache API responses"]', 1, 'React.memo skips re-render if props did not change.'),
  ('a1000000-0000-0000-0000-000000000001', 'How do you pass data from parent to child?', '["State","Props","Context","Ref"]', 1, 'Props flow from parent to child.'),
  ('a1000000-0000-0000-0000-000000000001', 'What does useCallback memoize?', '["A value","A function reference","A DOM node","A context"]', 1, 'useCallback returns a memoized callback function.'),
  ('a1000000-0000-0000-0000-000000000001', 'What is a key used for in lists?', '["Styling","Accessibility","Reconciliation","Event handling"]', 2, 'Keys help React identify which items changed.'),
  ('a1000000-0000-0000-0000-000000000001', 'What does the React Context API solve?', '["Performance","Prop drilling","Styling","Routing"]', 1, 'Context avoids passing props through many levels.'),
  ('a1000000-0000-0000-0000-000000000001', 'What is a controlled component?', '["A component with no state","A form element whose value is controlled by React state","A pure component","A lazy-loaded component"]', 1, 'Controlled components have their value tied to state.'),
  ('a1000000-0000-0000-0000-000000000001', 'Which lifecycle method is equivalent to componentDidMount in hooks?', '["useEffect with empty array","useState","useMemo","useRef"]', 0, 'useEffect with [] runs once after mount.');

-- Python questions
INSERT INTO skill_questions (assessment_id, question_text, options, correct_index, explanation) VALUES
  ('a1000000-0000-0000-0000-000000000002', 'What is a list comprehension?', '["A list import","A concise way to create lists","A list sorting method","A list type annotation"]', 1, 'List comprehensions create lists concisely.'),
  ('a1000000-0000-0000-0000-000000000002', 'Which keyword defines a generator function?', '["return","async","yield","lambda"]', 2, 'yield pauses execution and returns a value.'),
  ('a1000000-0000-0000-0000-000000000002', 'What does *args do in a function signature?', '["Unpacks a dict","Collects positional args into a tuple","Makes args optional","Sets default values"]', 1, '*args collects extra positional arguments.'),
  ('a1000000-0000-0000-0000-000000000002', 'What is the output of bool([])?', '["True","False","None","Error"]', 1, 'Empty collections are falsy in Python.'),
  ('a1000000-0000-0000-0000-000000000002', 'How do you open a file safely in Python?', '["open()","with open()","file.open()","io.open()"]', 1, 'with open() ensures the file is closed.'),
  ('a1000000-0000-0000-0000-000000000002', 'What is the difference between is and ==?', '["No difference","is checks identity, == checks equality","== checks identity","is compares values"]', 1, 'is checks if two references point to the same object.'),
  ('a1000000-0000-0000-0000-000000000002', 'What does @staticmethod do?', '["Creates a class method","Creates a method that needs no instance or class ref","Decorates a property","Makes a method async"]', 1, 'Static methods do not receive self or cls.'),
  ('a1000000-0000-0000-0000-000000000002', 'What is a dictionary comprehension?', '["Creating dicts from loops","A built-in dict method","A dict type hint","An ordered dict"]', 0, 'Dict comprehensions build dicts concisely.'),
  ('a1000000-0000-0000-0000-000000000002', 'Which module is used for regular expressions?', '["regex","re","string","pattern"]', 1, 'The re module handles regex in Python.'),
  ('a1000000-0000-0000-0000-000000000002', 'What does enumerate() do?', '["Sorts a list","Returns index-value pairs","Filters a list","Zips two lists"]', 1, 'enumerate yields (index, value) tuples.');

-- JavaScript questions
INSERT INTO skill_questions (assessment_id, question_text, options, correct_index, explanation) VALUES
  ('a1000000-0000-0000-0000-000000000004', 'What is a closure?', '["A loop","A function with access to its outer scope","A class method","An async pattern"]', 1, 'Closures retain access to their enclosing scope.'),
  ('a1000000-0000-0000-0000-000000000004', 'What does Promise.all() do?', '["Runs promises sequentially","Resolves when all promises resolve","Resolves on first resolve","Rejects if any rejects and returns first resolve"]', 1, 'Promise.all waits for all promises to resolve.'),
  ('a1000000-0000-0000-0000-000000000004', 'What is the event loop?', '["A for loop","A mechanism to handle async tasks","A DOM API","A timer function"]', 1, 'The event loop processes async callbacks.'),
  ('a1000000-0000-0000-0000-000000000004', 'What does typeof null return?', '["null","undefined","object","string"]', 2, 'typeof null returns object (historic bug).'),
  ('a1000000-0000-0000-0000-000000000004', 'What is the spread operator?', '["...","??","||","->"]', 0, '... spreads iterable elements.'),
  ('a1000000-0000-0000-0000-000000000004', 'What is optional chaining?', '["?:","?.","!.","??"]', 1, '?. safely accesses nested properties.'),
  ('a1000000-0000-0000-0000-000000000004', 'What does Array.map() return?', '["The original array","A new array","undefined","A boolean"]', 1, 'map returns a new transformed array.'),
  ('a1000000-0000-0000-0000-000000000004', 'What is hoisting?', '["Sorting variables","Moving declarations to the top of scope","Deleting variables","Copying variables"]', 1, 'Hoisting moves var/function declarations to scope top.'),
  ('a1000000-0000-0000-0000-000000000004', 'What is a pure function?', '["A function with no params","Same input = same output, no side effects","A function inside a class","An async function"]', 1, 'Pure functions are deterministic with no side effects.'),
  ('a1000000-0000-0000-0000-000000000004', 'What does async/await do?', '["Creates a generator","Makes async code look synchronous","Blocks the main thread","Creates a web worker"]', 1, 'async/await simplifies promise-based code.');

-- SQL questions
INSERT INTO skill_questions (assessment_id, question_text, options, correct_index, explanation) VALUES
  ('a1000000-0000-0000-0000-000000000003', 'What does INNER JOIN return?', '["All rows from both tables","Only matching rows from both tables","All rows from left table","Only rows from right table"]', 1, 'INNER JOIN returns rows with matches in both tables.'),
  ('a1000000-0000-0000-0000-000000000003', 'Which clause filters groups?', '["WHERE","GROUP BY","HAVING","ORDER BY"]', 2, 'HAVING filters after GROUP BY.'),
  ('a1000000-0000-0000-0000-000000000003', 'What does COUNT(*) count?', '["Non-null values only","All rows including nulls","Distinct values","Column names"]', 1, 'COUNT(*) counts all rows.'),
  ('a1000000-0000-0000-0000-000000000003', 'What is a PRIMARY KEY?', '["A foreign reference","A unique non-null column that identifies rows","An indexed column","A computed column"]', 1, 'Primary key uniquely identifies each row.'),
  ('a1000000-0000-0000-0000-000000000003', 'What does DISTINCT do?', '["Sorts rows","Removes duplicate rows","Filters nulls","Groups rows"]', 1, 'DISTINCT removes duplicate result rows.'),
  ('a1000000-0000-0000-0000-000000000003', 'What is a LEFT JOIN?', '["Only matching rows","All left rows and matching right rows","All right rows","Only non-matching rows"]', 1, 'LEFT JOIN keeps all left rows.'),
  ('a1000000-0000-0000-0000-000000000003', 'Which function returns the number of characters?', '["SIZE","LEN","LENGTH","COUNT"]', 2, 'LENGTH returns string character count in SQL.'),
  ('a1000000-0000-0000-0000-000000000003', 'What does NULL mean in SQL?', '["Zero","Empty string","Unknown/missing value","False"]', 2, 'NULL represents an unknown value.'),
  ('a1000000-0000-0000-0000-000000000003', 'What is an INDEX used for?', '["Constraints","Speeding up queries","Storing blobs","Encrypting data"]', 1, 'Indexes speed up data retrieval.'),
  ('a1000000-0000-0000-0000-000000000003', 'What does TRUNCATE do?', '["Deletes specific rows","Removes all rows quickly without logging each","Drops the table","Renames the table"]', 1, 'TRUNCATE removes all rows faster than DELETE.');
