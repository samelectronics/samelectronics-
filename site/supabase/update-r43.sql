-- R43 · a visitor who wrote before signing in gets that conversation (and its answers) in their account.
-- Only threads that belong to nobody can be joined, only by a signed-in customer, and only by whoever holds the thread's
-- random id (it is kept on the device that sent the message).
create or replace function public.claim_threads(p_ids uuid[]) returns integer
language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  if auth.uid() is null then raise exception 'Not allowed.'; end if;
  if coalesce(array_length(p_ids, 1), 0) = 0 or array_length(p_ids, 1) > 20 then return 0; end if;
  update threads set user_id = auth.uid() where id = any(p_ids) and user_id is null;
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.claim_threads(uuid[]) from public, anon;
grant execute on function public.claim_threads(uuid[]) to authenticated;
