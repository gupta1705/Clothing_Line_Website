-- Products (prices the server trusts), orders and order lines.
-- RLS is on with no policies: only the Edge Functions (service role) can read or write.

create table products (
  id text primary key,
  name text not null,
  price integer not null check (price > 0),          -- rupees, inclusive of tax
  sizes text[] not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create type order_status as enum ('pending', 'paid', 'failed', 'cancelled');

create table orders (
  id bigint generated always as identity primary key,
  number text generated always as ('PBP-' || lpad(id::text, 6, '0')) stored unique,
  status order_status not null default 'pending',
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR',
  name text not null,
  phone text not null,
  email text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  gift_wrap boolean not null default false,
  gift_hide_prices boolean not null default false,
  gift_message text,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table order_items (
  order_id bigint not null references orders (id) on delete cascade,
  product_id text not null references products (id),
  name text not null,
  size text not null,
  qty integer not null check (qty between 1 and 10),
  price integer not null,                               -- rupees per piece at time of order
  primary key (order_id, product_id, size)
);

create index orders_status_created on orders (status, created_at desc);

alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
