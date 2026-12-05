# LeaveTrack UI glossary

TASK-062 — one term per concept on every screen (AC2), with the plain-language meaning employees
see (AC3). **Status: approved by the Product Owner on 2026-12-01** (decision D1); HR may review later.
Display text only: stored values (statuses, leave-type names such as `CTO`), API codes and the
database are unchanged.

## Terms

| Concept                                     | Use on screen                                    | Don't use                                      | Plain-language meaning                                                                                      |
| ------------------------------------------- | ------------------------------------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Confirmed balance                           | **Balance**                                      | Confirmed                                      | Leave days you have after approved leave is taken off.                                                      |
| Balance minus pending requests              | **Available** ("days available")                 | Days you can use; remaining                    | Your balance minus requests still waiting for approval — what you can still ask for.                        |
| Pending request                             | **Waiting for approval** (status badge: Pending) | Pending approval                               | Sent, not yet decided by your approver.                                                                     |
| Pending request taken back by the requester | **Withdrawn**                                    | Cancelled                                      | You took it back before it was decided. Stored as `cancelled`; shown as Withdrawn when it was never decided. |
| Approved leave called off before it starts  | **Cancelled**                                    | Withdrawn                                      | Approved leave you called off before it started; its days go back to your balance.                          |
| Balance below zero after approval           | **Below zero** — "HR will follow up"             | HR override                                    | More leave was approved than you had; HR agrees with you how to settle it.                                  |
| Negative-balance settlement                 | **You've used more leave than you had**          | Negative balance resolution                    | HR's proposal to settle a balance below zero.                                                               |
| Days settled as unpaid                      | **Counted as unpaid leave**                      | Converted to Unpaid                            | Those days are treated as unpaid leave instead of coming off your balance.                                  |
| Days recovered over time                    | **Taken from your future monthly leave**         | Recovered from your accruals                   | A fixed number of days is deducted from the leave you earn each month until it is settled.                  |
| Monthly accrual, on employee screens        | **Monthly leave added** ("Monthly leave last added on …") | Accrual (employee screens) | The leave days added to your balance each month. HR screens keep "accrual". |
| Accrual (kept, explained)                   | **Current rate (days a month)**                  | Accrual now                                    | How many leave days you earn each month.                                                                    |
| Next scheduled rate                         | **Next change**                                  | Scheduled:                                     | A new monthly rate HR has set to start in a later month.                                                    |
| Rate before effective dating                | **Original rate**                                | Baseline; from the start                       | The rate recorded when the system started tracking rates.                                                   |
| Compensatory time off (kept, explained)     | **CTO (time off in lieu)**; short **CTO**        | CTO alone where employees choose or read it    | Extra leave days earned by approved weekend & holiday work. Badges and HR tables use the short form.        |
| Holiday / rest-day work requests            | **Weekend & holiday work**                       | Holiday work; holiday / rest day work          | Asking for CTO or cash for work done on a weekend, rest day or holiday.                                     |
| Cash record handled by payroll              | **Done in payroll**; button **Mark payroll done** | Mark processed; processed                     | HR records that payroll has paid or handled it. LeaveTrack never calculates or pays.                        |
| Cash request approved, not yet handled      | **Approved — HR/payroll will arrange your pay** (employee); **Approved — not yet done in payroll** (HR) | Awaiting payroll processing | Approved; payroll still has to act.                                                                         |
| A record the system won't change            | **This record can't be changed or deleted.**     | Records are never deleted (retention policy)   | History is kept permanently, so the change was refused.                                                     |

## Settings names (TASK-040)

| Setting key                    | On screen                       | Applies to                                     |
| ------------------------------ | ------------------------------- | ---------------------------------------------- |
| `resolution_response_days`     | **Days to respond to a proposal** | New proposals only                           |
| `session_idle_timeout_minutes` | **Sign out after inactivity**   | New sign-ins only                              |
| `max_request_days`             | **Longest leave request**       | New requests only                              |
| `cto_hours_per_day`            | **Hours of work per CTO day**   | Work requests approved from now on             |
| `two_step_available`           | **Allow two-step verification** (switch: **On** / **Off**) | New set-ups only — people who already have an authenticator app keep it |

## User administration (TASK-043)

| Concept                               | On screen                     | Meaning                                                        |
| ------------------------------------- | ----------------------------- | -------------------------------------------------------------- |
| `is_active = false`                   | **Deactivated**               | Can't sign in or approve; nothing is deleted; can be reactivated. |
| No sign-in identity linked yet        | **Invite pending**            | Added by HR; signs in after the invite email.                  |
| Moving a leaver's direct reports      | **Move their N reports to …** | Their pending requests then wait for that person.              |

## Profile (TASK-044)

| Concept                          | On screen                                    |
| -------------------------------- | -------------------------------------------- |
| The signed-in person's own page  | **Profile** (user menu)                      |
| Re-authentication                | **Current password**                         |
| Other sessions ended on change   | **You've been signed out on your other devices.** |

## Identity changes and photos (TASK-045)

| Concept                                  | On screen                                   |
| ---------------------------------------- | ------------------------------------------- |
| Asking HR to change your name / email    | **Request a name change** / **Request an email change** |
| Pending request                          | **Waiting for HR**                          |
| Approved email change, not yet confirmed | **Approved — confirm your new address**     |
| Sending Supabase's confirmation email    | **Send confirmation link**                  |
| HR changing a name without a request     | **Change name** (reason required)           |
| HR's queue                               | **Name and email change requests**          |
| /audit section                           | **Identity changes**                        |
| Nobody can approve you (has_approver)    | **Nobody can approve your requests yet**    |

## Two-step verification (TASK-046)

| Concept                                   | On screen                                          |
| ----------------------------------------- | -------------------------------------------------- |
| MFA / TOTP                                | **Two-step verification**                          |
| TOTP factor                               | **Authenticator app**                              |
| TOTP code                                 | **Authenticator code** / **Code from the app**     |
| First-use / Profile enrolment             | **Set up authenticator app**                       |
| Emailed OTP sign-in                       | **Email me a sign-in code instead**; **Code from the email** |
| Lost-device help                          | **If you lose your phone**                         |
| HR's switch is off (Profile)              | **HR hasn't turned on two-step verification yet.**; with one already set up: **HR isn't allowing new set-ups right now. Yours stays on until you turn it off.** |
| Turning it off yourself                   | **Turn off two-step verification** (asks for a code from your app, then removes your authenticator apps) |
| Audit actions                             | **Authenticator app added / removed**; **Two-step verification reset** |

## Analytics (TASK-048)

| Concept                                   | On screen                                                        |
| ----------------------------------------- | ---------------------------------------------------------------- |
| The page                                  | **Analytics**                                                    |
| Views                                     | **My leave** / **My team** / **Organisation**                    |
| Narrowing to one person                   | **Person** — "Everyone in this view (N)" or a name; applies as soon as a name is chosen |
| Who the figures are about                 | "Showing **Name**" / "My team · 3 people" under each chart title |
| By-person chart                           | **Leave days by person**                                         |
| Usage chart                               | **Leave days by month** (approved leave minus cancellations, by the month the leave starts) |
| Balance chart                             | **Balance at the end of each month**                             |
| Month not finished yet                    | **—**                                                            |
| Why unpaid leave isn't shown              | "unpaid leave doesn't change a balance, so it isn't here"        |

## Calendar (TASK-049)

| Concept                                   | On screen                                                        |
| ----------------------------------------- | ---------------------------------------------------------------- |
| The page                                  | **Calendar**                                                     |
| Views                                     | **My leave** / **My team** / **Organisation** (as in Analytics)  |
| Layouts                                   | **Month grid** / **List**                                        |
| Month navigation                          | **Previous** · **Next** · **Today** (Philippine dates)           |
| Waiting for approval                      | **Pending approval** (dashed outline AND the words)              |
| Decided                                   | **Approved**                                                     |
| Non-working days                          | **Weekend** · **Holiday: {name}** (muted AND written out)        |
| A day with more people than fit           | **+N more** (opens the day's details); phone cells show a count  |
| Truncated month                           | **Showing the first 500 leave requests … pick a person or your team to narrow it down.** |

## Time (TASK-049)

| Concept                                   | On screen                                                        |
| ----------------------------------------- | ---------------------------------------------------------------- |
| A timestamp (when something happened)     | **Dec 2, 2026, 5:12 PM PHT** — Philippine Time, label "PHT"      |
| The date of a timestamp (submitted on, respond by, last added on) | **Dec 3, 2026** — the Philippine date |
| A date with no time (leave dates)         | **Dec 21 – 31, 2026** — shown as written, never shifted          |

## Strings reviewed (TASK-062)

Scope (decision D3): the 14 examples from the TASK-038 gap analysis, plus a sweep of the same
component families (requests, approvals, balance, work requests, payroll, policies, resolutions,
holidays, notifications, errors) for inconsistencies with the terms above.

| Where                                                                  | Before                                                    | After                                                                |
| ---------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| Status badges (requests, work requests, audit)                         | Cancelled (for every cancellation)                        | Withdrawn (never decided) / Cancelled (approved first)               |
| Balance card                                                           | Confirmed · Pending · days available                      | Balance · Waiting for approval · days available + "Available = …"    |
| Balance card (CTO)                                                     | CTO · From approved holiday work                          | CTO (time off in lieu) · Earned by approved weekend & holiday work   |
| Balance card (Unpaid, compact)                                         | N pending / N pending approval                            | N waiting for approval                                               |
| Leave form picker                                                      | CTO                                                       | CTO (time off in lieu)                                               |
| Leave form projection (TASK-061)                                       | Balance after this request                                | Available after this request                                         |
| Manager's approval warning                                             | …balance is now −2 days (HR override).                    | Approved. …balance is now −2 days — below zero, so HR will follow up. |
| Generic refused-change error (23001)                                   | Records are never deleted (retention policy).             | This record can't be changed or deleted.                             |
| Navigation, page title, Approvals heading                              | Holiday work / Holiday / rest day work                    | Weekend & holiday work                                               |
| Conflict, policy, error and notification texts                         | holiday / rest day work                                   | weekend & holiday work                                               |
| Work-request form hint                                                 | …extra leave days you can take later (CTO).               | Approved hours become CTO (time off in lieu): extra leave days…      |
| CTO-approved notification                                              | …of CTO added to your balance.                            | …of CTO (time off in lieu) added to your balance.                    |
| Policies table / history                                               | Accrual now · Scheduled: · Baseline                       | Current rate (days a month) · Next change: · Original rate           |
| Resolution card, banner, notifications, HR page                        | Negative balance resolution · converted to Unpaid · recovered from (your) accruals | You've used more leave than you had · counted as unpaid leave · taken from your future monthly leave |
| Payroll (HR)                                                           | Mark processed · Processed · Processed by … · Approved — awaiting payroll processing | Mark payroll done · Done in payroll · Done in payroll — recorded by … · Approved — not yet done in payroll |
| Work requests (employee)                                               | Awaiting payroll processing · Payroll processed           | Approved — HR/payroll will arrange your pay · Done in payroll        |
| Resolution card — recovery schedule (validation fix 1)                 | …still to be deducted from your monthly accruals.         | …still to be taken from your future monthly leave.                   |
| Propose dialog, HR (validation fix 2)                                  | Recover from accruals (days)                              | Take from future monthly leave (days)                                |
| Balance card and /balance header (validation fix 3)                    | No accrual policy · As of (the) last (monthly) accrual on … · No (monthly) accrual has run yet | No monthly rate set · Monthly leave last added on … · No monthly leave added yet |

## Filtering and paging (TASK-050)

| Term                              | Meaning                                                                  |
| --------------------------------- | ------------------------------------------------------------------------ |
| Apply filters / Clear filters     | Search with the chosen filters / remove them all.                        |
| Leave from / Leave to             | Leave that overlaps these dates (not the date it was submitted).         |
| Action                            | Audit event: Submitted, Approved, Rejected, Cancelled.                   |
| Older / Newest                    | The next older page (as many records as chosen) / back to the first page. |
| No older records                  | End of the list.                                                         |
| No matches for these filters      | Nothing fits the filters (not the same as having nothing yet).           |
| That page link is no longer valid | The page position didn't fit these filters; the newest records are shown. |
| Records per page / Show           | 5, 10, 20 or 100 per list (10 unless chosen); Show applies it.           |

## Date picker and form readiness (TASK-068, TASK-076)

| Term                                                            | Meaning                                                           |
| --------------------------------------------------------------- | ----------------------------------------------------------------- |
| Start: <date>. Choose an end date, or submit for one day.       | The first click is made; the next click on or after it ends it.   |
| Start: <date>. Choose an end date.                              | Only the start is typed: the end date is still needed.            |
| Latest end date: <date> (N days at most). To start later than … | The longest request from that start; later days are off for now.  |
| Getting the form ready…                                         | Screen-reader message while the form can't yet receive input.     |
