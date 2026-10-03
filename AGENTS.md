<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the first Memories nucleus inside each person's detail page; memories are private, person-owned CRUD records with photos in the private `memory-photos` bucket, avoiding a standalone feed until that product phase is requested.
- Treat `profiles.plan` plus database entitlement functions as the plan source of truth; UI checks only improve guidance because direct writes remain database-enforced.
- Store Premium card photos as private `card-photos` objects plus ordered `card_photos` rows; shared views receive only short-lived signed URLs from the server.
