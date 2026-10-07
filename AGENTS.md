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

- Task data goes through `src/lib/tasks.ts`: signed-in users use the Cloud `tasks` table, guests use localStorage. This gives one hook for both modes.
- Brain-dump sorting runs in `src/lib/organize.functions.ts` (AI first, then the rule-based `src/lib/parser.ts` as fallback), so the demo still works without AI.
