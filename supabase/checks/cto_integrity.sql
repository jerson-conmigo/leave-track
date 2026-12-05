-- TASK-059 pre-deploy check (READ-ONLY). Run before applying 20261217000000_cto_integrity.sql.
-- Both queries must return no rows; otherwise the migration stops with the same list.

-- (1) Non-accruing (CTO) balances that are already negative.
select b.user_id, t.name leave_type, b.balance
  from leave_balances b
  join leave_types t on t.id = b.leave_type_id
 where not t.accrues and b.balance < 0;

-- (2) Compensation credits that don't match an approved CTO work request.
select l.id ledger_id, l.user_id, l.delta, l.source_key,
       w.id work_request_id, w.status, w.compensation, w.user_id request_user, w.cto_days
  from balance_ledger l
  left join work_requests w
    on l.source_key ~* '^compensation:[0-9a-f-]{36}$' -- any case, as the migration's uuid cast
   and w.id = substring(l.source_key from 14)::uuid
  left join leave_types t on t.id = l.leave_type_id
 where l.source = 'compensation'
   and (w.id is null or w.status <> 'approved' or w.compensation <> 'cto'
        or w.user_id <> l.user_id or w.cto_days is distinct from l.delta or t.accrues);
