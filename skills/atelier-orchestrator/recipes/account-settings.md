# Recipe: accounts, the profile menu and settings

## Sign-up and sign-in

- Sign up with an e-mail verified by a link. Password reset by a single-use
  link that expires.
- Sessions with CSRF protection; API keys stored hashed, shown once.
- Sign-in and sign-up pages share one shell. A signed-in reader who lands on
  them is redirected to the application, or to the validated destination
  that was asked for. No "you are already signed in" page: it is a nearly
  empty screen nobody needs.
- Rate limits on sign-in, sign-up and reset.

## The header

- One line at every width. Primary entries stay in the bar in priority
  order; what does not fit moves under "More". Design it with the longest
  language.
- On the right: the notification bell and the profile circle. Both load
  after the page, in slots whose size is reserved, so the header never
  shifts.
- The profile circle opens one menu: the account's name and plan, settings,
  the features of the plan that are not in the bar, sign out.
- A paying account has no pricing entry.

## Settings

One page with sections, each saved on its own, each with a designed saved
and error state. The API section and the AI credits are always built (the
public API, the MCP server and the assistant are mandatory). A section
whose optional feature the owner did not ask for (Team, Modules, Fields)
is not built:

| section | holds |
| --- | --- |
| Profile | name, e-mail (change by verification) |
| Language | interface language, a setting of the person, remembered across devices |
| Communication | language of e-mails, separate from the interface language |
| Notifications | what the account is told, in the app and by e-mail |
| Security | password, sessions; support accesses granted to the vendor, with reason and dates (`tenants-and-roles.md`) |
| Team | users (invite, roles, deactivate) and roles (permission matrix, custom roles), for the tenant's admin (`tenants-and-roles.md`) |
| Modules | the feature modules, switches with "always on" and "coming soon", bounded by the plan (`product-customisation.md`) |
| Fields | the custom fields catalogue and the templates' forms (`product-customisation.md`) |
| API | keys: create, name, revoke, last used; usage against the plan's quota; the MCP server address and how to connect an agent; the user's own AI provider key (`recipes/assistant.md`) |
| Plan | current plan and what it includes; AI credits remaining and used this month, buy a pack; no price for a paying account |
| Data | export, delete the account |

Short sections sit side by side from 1280 px. The page reads in natural
flow (see `house/ui-rules.md`).

## Notifications

- An in-app inbox of what the reader's plan can read: a new publication, a
  report that was sent, a quota nearly used.
- A notification never carries content the plan does not have.
- The bell shows a count, opens a panel inside the window on a phone, and
  marks as read without a reload.

## Tests

- Each section saves, survives a reload, and shows its error state.
- The interface language follows the account on another browser.
- A plan cannot read another plan's notifications; one account cannot read
  another's.
- Header at 1024 px in each language: the expected entries are in the bar,
  the rest under "More". The spec waits for the application's ready marker.
- Layout shift under 0.1 on phone for a free and a paying account.

## Defects that come back

- The bell's slot is a few pixels taller than the bell: layout shift on
  phone.
- Pricing still reachable for a paying account through a deep link.
- The copy menu or the notification panel leaving the window on a phone.
- A setting that changes a state without a confirmation, or a destructive
  one without a question.
