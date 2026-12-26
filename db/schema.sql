-- Safe to run again and again: it only creates what is missing.

-- One gym, one trainer. The check makes a second row impossible.
create table if not exists trainer (
  id            int primary key default 1 check (id = 1),
  name          text not null,
  email         text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  trainer_id int not null references trainer(id) on delete cascade,
  expires_at timestamptz not null
);

-- Wrong password / wrong setup code attempts, used to slow down guessing.
create table if not exists failed_logins (
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists failed_logins_ip_at on failed_logins (ip, at);

create table if not exists athletes (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null default '',
  goal       text,
  link_token text not null unique,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists workouts (
  id         uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references athletes(id) on delete cascade,
  day        date not null,
  muscle     text not null,
  exercise   text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists workouts_day on workouts (day, athlete_id);
create index if not exists workouts_athlete on workouts (athlete_id, day);

create table if not exists workout_sets (
  id         bigint generated always as identity primary key,
  workout_id uuid not null references workouts(id) on delete cascade,
  reps       int check (reps between 0 and 999),
  weight     numeric(5, 2) check (weight between 0 and 999)
);
create index if not exists workout_sets_workout on workout_sets (workout_id);

create table if not exists rest_days (
  athlete_id uuid not null references athletes(id) on delete cascade,
  day        date not null,
  primary key (athlete_id, day)
);

create table if not exists meal_items (
  id         uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references athletes(id) on delete cascade,
  day        date not null,
  meal       text not null check (meal in ('pre_workout', 'post_workout', 'lunch', 'dinner')),
  food       text not null,
  grams      int not null check (grams between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists meal_items_day on meal_items (day, athlete_id);
create index if not exists meal_items_athlete on meal_items (athlete_id, day);

create table if not exists reports (
  athlete_id uuid not null references athletes(id) on delete cascade,
  day        date not null,
  feedback   text not null default '',
  focus      text not null default '',
  plan       text not null default '',
  sent_at    timestamptz,
  updated_at timestamptz not null default now(),
  primary key (athlete_id, day)
);
