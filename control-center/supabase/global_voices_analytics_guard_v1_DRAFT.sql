-- Additive analytics abuse protection. Draft: apply and QA before enabling intake.
begin;
create table public.gv_analytics_rate_buckets (
 bucket_hash text primary key check(bucket_hash ~ '^[a-f0-9]{64}$'),
 window_start timestamptz not null,
 attempts integer not null check(attempts between 1 and 121)
);
create index gv_analytics_rate_time_idx on public.gv_analytics_rate_buckets(window_start);
alter table public.gv_analytics_rate_buckets enable row level security;
revoke all on public.gv_analytics_rate_buckets from public,anon,authenticated;
grant select,insert,update,delete on public.gv_analytics_rate_buckets to service_role;
create function public.gv_record_guarded_connection_event(p_event uuid,p_connection uuid,p_placement text,p_kind text,p_bucket text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare n integer; stamp timestamptz:=clock_timestamp();
begin
 if p_bucket is null or p_bucket !~ '^[a-f0-9]{64}$' or p_event is null or p_connection is null or p_placement is null or p_placement not in ('portrait','pdp') or p_kind is null or p_kind not in ('impression','click') then return jsonb_build_object('status','invalid');end if;
 insert into public.gv_analytics_rate_buckets as b(bucket_hash,window_start,attempts) values(p_bucket,stamp,1)
 on conflict(bucket_hash) do update set
 window_start=case when b.window_start<=stamp-interval '1 minute' then stamp else b.window_start end,
 attempts=case when b.window_start<=stamp-interval '1 minute' then 1 else least(121,b.attempts+1) end
 returning attempts into n;
 if n>120 then return jsonb_build_object('status','rate_limited');end if;
 return public.gv_record_connection_event(p_event,p_connection,p_placement,p_kind);
end;
$$;
revoke all on function public.gv_record_guarded_connection_event(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.gv_record_guarded_connection_event(uuid,uuid,text,text,text) to service_role;
-- Maintenance can be scheduled only after verifying pg_cron availability and owner.
create function public.gv_prune_analytics_receipts() returns jsonb language plpgsql security invoker set search_path='' as $$
declare a bigint;b bigint;
begin
 delete from public.gv_connection_event_receipts where received_at<now()-interval '7 days';
 get diagnostics a=row_count;
 delete from public.gv_analytics_rate_buckets where window_start<now()-interval '2 days';
 get diagnostics b=row_count;
 return jsonb_build_object('receipts_deleted',a,'buckets_deleted',b);
end;
$$;
revoke all on function public.gv_prune_analytics_receipts() from public,anon,authenticated;
grant execute on function public.gv_prune_analytics_receipts() to service_role;
commit;
