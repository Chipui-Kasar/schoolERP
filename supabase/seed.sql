insert into public.schools (id, name, slug, contact_email, phone, status, timezone)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'Green Valley Public School',
    'green-valley',
    'admin@greenvalley.edu',
    '+91-9876500001',
    'active',
    'Asia/Kolkata'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'North Ridge Academy',
    'north-ridge',
    'hello@northridge.edu',
    '+91-9876500002',
    'trial',
    'Asia/Kolkata'
  )
on conflict (id) do nothing;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    'authenticated',
    'authenticated',
    'platform@schoolerp.test',
    crypt('Password@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Platform Owner","role":"super_admin"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
    'authenticated',
    'authenticated',
    'principal@greenvalley.edu',
    crypt('Password@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Aisha Khan","role":"school_admin","school_id":"11111111-1111-4111-8111-111111111111"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
    'authenticated',
    'authenticated',
    'teacher@greenvalley.edu',
    crypt('Password@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Rohit Sharma","role":"teacher","school_id":"11111111-1111-4111-8111-111111111111"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'authenticated',
    'authenticated',
    'student@greenvalley.edu',
    crypt('Password@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Ishita Verma","role":"student","school_id":"11111111-1111-4111-8111-111111111111"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
    'authenticated',
    'authenticated',
    'admin@northridge.edu',
    crypt('Password@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Neha Arora","role":"school_admin","school_id":"22222222-2222-4222-8222-222222222222"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  )
on conflict (id) do nothing;

insert into public.teachers (
  id,
  school_id,
  user_id,
  employee_no,
  department,
  qualification,
  joining_date
)
values (
  '33333333-3333-4333-8333-333333333333',
  '11111111-1111-4111-8111-111111111111',
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  'GV-EMP-001',
  'Mathematics',
  'M.Sc, B.Ed',
  '2024-06-01'
)
on conflict (id) do nothing;

insert into public.classes (
  id,
  school_id,
  name,
  section,
  academic_year,
  capacity,
  homeroom_teacher_id
)
values
  (
    '44444444-4444-4444-8444-444444444441',
    '11111111-1111-4111-8111-111111111111',
    'Grade 8',
    'A',
    '2026-2027',
    35,
    '33333333-3333-4333-8333-333333333333'
  ),
  (
    '44444444-4444-4444-8444-444444444442',
    '22222222-2222-4222-8222-222222222222',
    'Grade 6',
    'B',
    '2026-2027',
    32,
    null
  )
on conflict (id) do nothing;

insert into public.teacher_class_assignments (
  id,
  school_id,
  teacher_id,
  class_id,
  subject_name
)
values (
  '55555555-5555-4555-8555-555555555551',
  '11111111-1111-4111-8111-111111111111',
  '33333333-3333-4333-8333-333333333333',
  '44444444-4444-4444-8444-444444444441',
  'Mathematics'
)
on conflict (id) do nothing;

insert into public.students (
  id,
  school_id,
  user_id,
  class_id,
  admission_no,
  first_name,
  last_name,
  gender,
  date_of_birth,
  parent_name,
  parent_phone,
  parent_email,
  guardian_relation,
  joined_on
)
values
  (
    '66666666-6666-4666-8666-666666666661',
    '11111111-1111-4111-8111-111111111111',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    '44444444-4444-4444-8444-444444444441',
    'GV-2026-001',
    'Ishita',
    'Verma',
    'Female',
    '2013-08-17',
    'Anita Verma',
    '+91-9800000001',
    'anita.verma@example.com',
    'Mother',
    '2026-04-01'
  ),
  (
    '66666666-6666-4666-8666-666666666662',
    '11111111-1111-4111-8111-111111111111',
    null,
    '44444444-4444-4444-8444-444444444441',
    'GV-2026-002',
    'Kabir',
    'Singh',
    'Male',
    '2013-05-04',
    'Raj Singh',
    '+91-9800000002',
    'raj.singh@example.com',
    'Father',
    '2026-04-01'
  )
on conflict (id) do nothing;

insert into public.fee_structures (
  id,
  school_id,
  class_id,
  title,
  amount,
  frequency,
  due_day,
  academic_year,
  created_by
)
values (
  '77777777-7777-4777-8777-777777777771',
  '11111111-1111-4111-8111-111111111111',
  '44444444-4444-4444-8444-444444444441',
  'Term 1 Tuition',
  18000,
  'term',
  10,
  '2026-2027',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1'
)
on conflict (id) do nothing;

insert into public.fees (
  id,
  school_id,
  fee_structure_id,
  student_id,
  class_id,
  title,
  amount,
  due_date,
  academic_year,
  created_by
)
values
  (
    '88888888-8888-4888-8888-888888888881',
    '11111111-1111-4111-8111-111111111111',
    '77777777-7777-4777-8777-777777777771',
    '66666666-6666-4666-8666-666666666661',
    '44444444-4444-4444-8444-444444444441',
    'Term 1 Tuition',
    18000,
    '2026-06-10',
    '2026-2027',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1'
  ),
  (
    '88888888-8888-4888-8888-888888888882',
    '11111111-1111-4111-8111-111111111111',
    '77777777-7777-4777-8777-777777777771',
    '66666666-6666-4666-8666-666666666662',
    '44444444-4444-4444-8444-444444444441',
    'Term 1 Tuition',
    18000,
    '2026-06-10',
    '2026-2027',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1'
  )
on conflict (id) do nothing;

insert into public.payments (
  id,
  school_id,
  fee_id,
  student_id,
  amount,
  paid_on,
  method,
  reference_no,
  received_by
)
values (
  '99999999-9999-4999-8999-999999999991',
  '11111111-1111-4111-8111-111111111111',
  '88888888-8888-4888-8888-888888888881',
  '66666666-6666-4666-8666-666666666661',
  9000,
  '2026-05-18',
  'upi',
  'UPI-GV-001',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1'
)
on conflict (id) do nothing;

insert into public.exams (
  id,
  school_id,
  class_id,
  title,
  term,
  exam_date,
  max_marks,
  published_at,
  created_by
)
values (
  '12121212-1212-4212-8212-121212121212',
  '11111111-1111-4111-8111-111111111111',
  '44444444-4444-4444-8444-444444444441',
  'Mid Term Assessment',
  'Term 1',
  '2026-08-20',
  100,
  now(),
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc1'
)
on conflict (id) do nothing;

insert into public.results (
  id,
  school_id,
  exam_id,
  student_id,
  subject_name,
  max_marks,
  marks_obtained,
  grade,
  remarks,
  entered_by
)
values (
  '13131313-1313-4313-8313-131313131313',
  '11111111-1111-4111-8111-111111111111',
  '12121212-1212-4212-8212-121212121212',
  '66666666-6666-4666-8666-666666666661',
  'Mathematics',
  100,
  92,
  'A+',
  'Excellent concept clarity.',
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc1'
)
on conflict (id) do nothing;

insert into public.attendance (
  id,
  school_id,
  class_id,
  student_id,
  attendance_date,
  status,
  marked_by
)
values
  (
    '14141414-1414-4414-8414-141414141411',
    '11111111-1111-4111-8111-111111111111',
    '44444444-4444-4444-8444-444444444441',
    '66666666-6666-4666-8666-666666666661',
    current_date - interval '2 day',
    'present',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1'
  ),
  (
    '14141414-1414-4414-8414-141414141412',
    '11111111-1111-4111-8111-111111111111',
    '44444444-4444-4444-8444-444444444441',
    '66666666-6666-4666-8666-666666666661',
    current_date - interval '1 day',
    'late',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1'
  ),
  (
    '14141414-1414-4414-8414-141414141413',
    '11111111-1111-4111-8111-111111111111',
    '44444444-4444-4444-8444-444444444441',
    '66666666-6666-4666-8666-666666666662',
    current_date - interval '1 day',
    'absent',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1'
  )
on conflict (id) do nothing;

insert into public.announcements (
  id,
  school_id,
  title,
  body,
  scope,
  target_class_id,
  posted_by,
  pinned
)
values
  (
    '15151515-1515-4515-8515-151515151511',
    '11111111-1111-4111-8111-111111111111',
    'Parent orientation this Friday',
    'Please arrive by 9:00 AM at the auditorium for the Term 1 orientation session.',
    'school',
    null,
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
    true
  ),
  (
    '15151515-1515-4515-8515-151515151512',
    '11111111-1111-4111-8111-111111111111',
    'Math revision worksheet uploaded',
    'Grade 8A students should complete the worksheet before Monday.',
    'class',
    '44444444-4444-4444-8444-444444444441',
    'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
    false
  )
on conflict (id) do nothing;
