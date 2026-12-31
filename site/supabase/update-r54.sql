-- R54 · e-mails for more than orders (owner: "once ordered or anything sent, alert the user fully").
-- Safe to run more than once. It only fills email_queue; nothing is sent until the send-emails function is connected.
-- Only signed-in customers get these, at the address of their own account, so nobody can use a form on the website to
-- send e-mail to a stranger. At most one per event and ten a day per person.
create or replace function queue_mail(p_user uuid, p_template text, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
declare e text; n text;
begin
  select email, name into e, n from profiles where id = p_user;
  if e is null or (select count(*) from email_queue where to_email = e and template = p_template and created_at > now() - interval '1 day') >= 10 then return; end if;
  insert into email_queue (to_email, template, data) values (e, p_template, jsonb_build_object('name', n) || p_data);
exception when others then null; -- an e-mail must never stop a message or an approval from being saved
end $$;
revoke all on function queue_mail(uuid, text, jsonb) from public, anon, authenticated;

create or replace function mail_on_message() returns trigger language plpgsql security definer set search_path = public as $$
declare t threads;
begin
  select * into t from threads where id = new.thread_id;
  if t.user_id is null or t.topic ~* '^(system|website chat|samsoom)' then return new; end if;
  if new.sender = 'visitor' and not exists (select 1 from messages where thread_id = t.id and id <> new.id) then
    perform queue_mail(t.user_id, 'message-received', jsonb_build_object('topic', split_part(t.topic, ' · ', 1), 'text', new.text));
  elsif new.sender = 'staff' then
    perform queue_mail(t.user_id, 'chat-reply', jsonb_build_object('staff', new.name, 'text', new.text));
  end if;
  return new;
end $$;
drop trigger if exists mail_on_message on messages;
create trigger mail_on_message after insert on messages for each row execute function mail_on_message();

create or replace function mail_on_trade() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.trade_approved and not coalesce(old.trade_approved, false) then perform queue_mail(new.id, 'trade-approved', '{}'::jsonb); end if;
  return new;
end $$;
drop trigger if exists mail_on_trade on profiles;
create trigger mail_on_trade after update of trade_approved on profiles for each row execute function mail_on_trade();

create or replace function mail_on_application() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then perform queue_mail(auth.uid(), 'application', jsonb_build_object('type', new.type)); end if;
  return new;
end $$;
drop trigger if exists mail_on_application on applications;
create trigger mail_on_application after insert on applications for each row execute function mail_on_application();
