-- Sam Electronics · R34 update for a database set up before 28 Dec 2026. Supabase → SQL Editor → paste → Run.
-- place_order now prices an order exactly as the website shows it: offers on retail prices only, rounded to whole
-- dirhams; the delivery prices and coupons set in the Control Room; one line per part (no empty lines); and an order
-- can only name a company the customer owns.
create or replace function place_order(p jsonb) returns orders language plpgsql security definer set search_path = public as $$
declare l jsonb; pr products; trade boolean; unit numeric; fixed boolean; lines jsonb := '[]'; parts jsonb := '[]'; sub numeric := 0; ship numeric := 0; pend boolean := false; r orders;
  dcfg jsonb; cps jsonb; cp jsonb; base numeric := 0; disc numeric := 0; vat numeric; co uuid; now_ms numeric := extract(epoch from now()) * 1000;
begin
  select coalesce(trade_approved,false) into trade from profiles where id = auth.uid();
  for l in select * from jsonb_array_elements(p->'lines') loop
    select * into pr from products where id = l->>'id' and visible;
    if pr.id is null then raise exception 'A part in your cart is no longer available.'; end if;
    -- priced exactly as the site shows it (src/lib/catalog.ts): trade accounts pay the trade price; everyone else pays the
    -- retail price less any running offer, rounded to whole dirhams
    if coalesce(trade,false) then unit := pr.wholesale_price;
    else unit := round(pr.retail_price * (1 - coalesce((select max(discount) from deals d where d.product_id = pr.id and now() between d.starts and d.ends),0) / 100.0), 0);
    end if;
    fixed := (pr.price_mode = 'exact' or (pr.price_mode = 'trade' and coalesce(trade,false))) and unit > 0 and pr.stock_qty > 0;
    if not fixed then unit := 0; pend := true; end if;
    lines := lines || jsonb_build_array(jsonb_build_object('id', pr.id, 'title', pr.title, 'grade', pr.grade, 'qty', greatest(1,(l->>'qty')::int), 'unit', unit) || case when fixed then '{}'::jsonb else '{"confirm": true}'::jsonb end);
    parts := parts || jsonb_build_array(jsonb_build_object('id', pr.id, 'cat', pr.category, 'amt', unit * greatest(1,(l->>'qty')::int)));
    sub := sub + unit * greatest(1,(l->>'qty')::int);
  end loop;
  -- delivery: the prices set in the Control Room (Settings → delivery), as the cart shows them; world is quoted by the team
  select value into dcfg from settings where key = 'delivery';
  ship := case p->>'delivery' when 'uae' then (case when sub >= coalesce((dcfg->>'freeOver')::numeric, 500) then 0 else coalesce((dcfg->>'uae')::numeric, 25) end) else 0 end;
  -- coupon: the same rules as the cart (Control Room → Pricing → coupons)
  if coalesce(p->>'coupon','') <> '' then
    select value into cps from settings where key = 'coupons';
    select c into cp from jsonb_array_elements(coalesce(cps,'[]'::jsonb)) c
      where upper(c->>'code') = upper(p->>'coupon') and coalesce((c->>'active')::boolean, true)
        and (c->>'until' is null or (c->>'until')::numeric > now_ms) and (c->>'min' is null or sub >= (c->>'min')::numeric)
        and (not coalesce((c->>'trade')::boolean, false) or coalesce(trade,false)) limit 1;
    if cp is not null then
      select coalesce(sum((x->>'amt')::numeric),0) into base from jsonb_array_elements(parts) x
        where (jsonb_array_length(coalesce(cp->'ids','[]'::jsonb)) = 0 or (cp->'ids') ? (x->>'id'))
          and (jsonb_array_length(coalesce(cp->'cats','[]'::jsonb)) = 0 or (cp->'cats') ? (x->>'cat'));
      disc := least(base, round(case when cp->>'kind' = 'pct' then base * (cp->>'value')::numeric / 100 else (cp->>'value')::numeric end, 2));
    end if;
  end if;
  vat := round((sub - disc + ship) * 0.05, 2);
  -- an order can only be placed for a company the customer owns
  select id into co from companies where id = nullif(p->>'company_id','')::uuid and owner = auth.uid();
  insert into orders (no, user_id, company_id, email, name, phone, lines, sub, vat, ship, total, delivery, address, country, note, pay, pending, history)
  values ('SE-' || extract(year from now())::int || '-' || nextval('order_no'), auth.uid(), co, p->>'email', p->>'name', p->>'phone', lines, sub - disc, vat, ship, sub - disc + ship + vat,
          p->>'delivery', p->>'address', p->>'country', p->>'note', case when pend then 'whatsapp' else coalesce(p->>'pay','whatsapp') end, pend, jsonb_build_array(jsonb_build_object('at', extract(epoch from now())*1000, 'status', 'New')))
  returning * into r;
  insert into email_queue (to_email, template, data) values (r.email, 'order-received', to_jsonb(r));
  return r;
end $$;
