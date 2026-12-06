-- TASK-060 pre-deploy check (READ-ONLY). Lists every EXISTING leave / work-request conflict:
-- a live work request on a date that a live leave request of the same employee CHARGED
-- (calendar-rule leave: every date in its range; business-rule leave: weekdays that were not a
-- live holiday when the leave was submitted). Run before or after 20261218000000; after it, the
-- same conflicts appear in HR's review queue on /work-requests until each has a disposition.
-- Nothing is changed automatically.
select u.name employee, w.work_date, w.id work_request_id, w.status work_status,
       lr.id leave_request_id, lr.start_date, lr.end_date, lr.status::text leave_status,
       lr.day_count_rule
  from work_requests w
  join leave_requests lr
    on lr.user_id = w.user_id
   and lr.status in ('pending', 'approved') and not lr.is_deleted
   and w.work_date between lr.start_date and lr.end_date
   and (lr.day_count_rule = 'calendar'
        or (extract(isodow from w.work_date) < 6
            and not exists (
              select 1 from holidays h
               where h.holiday_date = w.work_date
                 and h.created_at <= lr.created_at
                 and (h.removed_at is null or h.removed_at > lr.created_at))))
  join users u on u.id = w.user_id
 where w.status in ('pending', 'approved')
 order by u.name, w.work_date;
