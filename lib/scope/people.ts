/**
 * The people a view covers, derived from $1 (the actor), $2 (the scope) and $3 (an optional
 * person) ONLY — shared by Analytics (TASK-048) and the Calendar (TASK-049), so there is exactly
 * one definition of "who may I see".
 *  - `allowed_all`: everyone the actor may see in that scope — empty when the actor isn't entitled
 *    to it. Deactivated people stay in historical figures.
 *  - `allowed`: `allowed_all`, narrowed to the chosen person IF that person is in it; a person
 *    outside the scope is ignored (the filter can only narrow, never widen or probe).
 */
export const ALLOWED_PEOPLE = `
  allowed_all as (
    select u.id
      from users u
     where ($2::text = 'me' and u.id = $1::uuid and u.is_active)
        or ($2::text = 'team' and u.manager_id = $1::uuid
            and exists (select 1 from users a
                         where a.id = $1::uuid and a.is_active
                           and a.role in ('manager', 'hr_admin')))
        or ($2::text = 'org'
            and exists (select 1 from users a
                         where a.id = $1::uuid and a.is_active and a.role = 'hr_admin'))
  ),
  allowed as (
    select a.id
      from allowed_all a
     where $3::uuid is null
        or a.id = $3::uuid
        or not exists (select 1 from allowed_all x where x.id = $3::uuid)
  )`;
