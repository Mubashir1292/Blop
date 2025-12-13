-- Supabase Database Schema for Blop App
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Profiles table (extends auth.users)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  created_at timestamp with time zone default now()
);

-- Groups table
create table if not exists groups (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  currency text not null,
  invite_code text unique not null,
  created_by uuid references profiles(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Group members junction table
create table if not exists group_members (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid references groups(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  display_name text not null,
  joined_at timestamp with time zone default now(),
  unique(group_id, user_id)
);

-- Expenses table
create table if not exists expenses (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid references groups(id) on delete cascade not null,
  description text not null,
  amount numeric not null check (amount >= 0),
  currency text not null,
  paid_by uuid references group_members(id) not null,
  expense_date timestamp with time zone not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Expense splits table
create table if not exists expense_splits (
  id uuid primary key default uuid_generate_v4(),
  expense_id uuid references expenses(id) on delete cascade not null,
  member_id uuid references group_members(id) not null,
  amount numeric not null check (amount >= 0)
);

-- ============================================
-- INDEXES for performance
-- ============================================

create index if not exists idx_groups_invite_code on groups(invite_code);
create index if not exists idx_group_members_group_id on group_members(group_id);
create index if not exists idx_group_members_user_id on group_members(user_id);
create index if not exists idx_expenses_group_id on expenses(group_id);
create index if not exists idx_expense_splits_expense_id on expense_splits(expense_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

alter table profiles enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;
alter table expenses enable row level security;
alter table expense_splits enable row level security;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Profiles policies
drop policy if exists "Users can view their own profile" on profiles;
create policy "Users can view their own profile" 
  on profiles for select 
  using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on profiles;
create policy "Users can update their own profile" 
  on profiles for update 
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on profiles;
create policy "Users can insert their own profile" 
  on profiles for insert 
  with check (auth.uid() = id);

-- Groups policies
drop policy if exists "Users can view groups they are members of" on groups;
create policy "Users can view groups they are members of" 
  on groups for select 
  using (
    exists (
      select 1 from group_members 
      where group_id = groups.id 
      and user_id = auth.uid()
    )
  );

drop policy if exists "Users can create groups" on groups;
create policy "Users can create groups" 
  on groups for insert 
  with check (auth.uid() = created_by);

drop policy if exists "Group creators can update their groups" on groups;
create policy "Group creators can update their groups" 
  on groups for update 
  using (auth.uid() = created_by);

-- Group members policies
drop policy if exists "Users can view members of their groups" on group_members;
create policy "Users can view members of their groups" 
  on group_members for select 
  using (
    exists (
      select 1 from group_members gm 
      where gm.group_id = group_members.group_id 
      and gm.user_id = auth.uid()
    )
  );

drop policy if exists "Users can join groups" on group_members;
create policy "Users can join groups" 
  on group_members for insert 
  with check (auth.uid() = user_id);

-- Expenses policies
drop policy if exists "Users can view expenses in their groups" on expenses;
create policy "Users can view expenses in their groups" 
  on expenses for select 
  using (
    exists (
      select 1 from group_members 
      where group_id = expenses.group_id 
      and user_id = auth.uid()
    )
  );

drop policy if exists "Group members can create expenses" on expenses;
create policy "Group members can create expenses" 
  on expenses for insert 
  with check (
    exists (
      select 1 from group_members 
      where group_id = expenses.group_id 
      and user_id = auth.uid()
    )
  );

drop policy if exists "Group members can update expenses" on expenses;
create policy "Group members can update expenses" 
  on expenses for update 
  using (
    exists (
      select 1 from group_members 
      where group_id = expenses.group_id 
      and user_id = auth.uid()
    )
  );

drop policy if exists "Group members can delete expenses" on expenses;
create policy "Group members can delete expenses" 
  on expenses for delete 
  using (
    exists (
      select 1 from group_members 
      where group_id = expenses.group_id 
      and user_id = auth.uid()
    )
  );

-- Expense splits policies
drop policy if exists "Users can view splits in their groups" on expense_splits;
create policy "Users can view splits in their groups" 
  on expense_splits for select 
  using (
    exists (
      select 1 from expenses e
      join group_members gm on gm.group_id = e.group_id
      where e.id = expense_splits.expense_id 
      and gm.user_id = auth.uid()
    )
  );

drop policy if exists "Group members can create splits" on expense_splits;
create policy "Group members can create splits" 
  on expense_splits for insert 
  with check (
    exists (
      select 1 from expenses e
      join group_members gm on gm.group_id = e.group_id
      where e.id = expense_splits.expense_id 
      and gm.user_id = auth.uid()
    )
  );

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to generate unique invite codes
create or replace function generate_invite_code()
returns text as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
begin
  for i in 1..6 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$ language plpgsql;

-- Trigger to auto-generate invite codes
create or replace function set_invite_code()
returns trigger as $$
begin
  if new.invite_code is null or new.invite_code = '' then
    new.invite_code := generate_invite_code();
    -- Ensure uniqueness
    while exists (select 1 from groups where invite_code = new.invite_code) loop
      new.invite_code := generate_invite_code();
    end loop;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_set_invite_code on groups;
create trigger trigger_set_invite_code
  before insert on groups
  for each row
  execute function set_invite_code();

-- Trigger to update updated_at timestamp
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_update_groups_updated_at on groups;
create trigger trigger_update_groups_updated_at
  before update on groups
  for each row
  execute function update_updated_at();

drop trigger if exists trigger_update_expenses_updated_at on expenses;
create trigger trigger_update_expenses_updated_at
  before update on expenses
  for each row
  execute function update_updated_at();

-- ============================================
-- INITIAL DATA (Optional)
-- ============================================

-- You can add test data here if needed
