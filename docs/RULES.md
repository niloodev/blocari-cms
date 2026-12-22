# Rules

1. Identifiers, commits and docs in English. UI text, error messages, JSDoc and comments in Brazilian Portuguese. Agent replies in Brazilian Portuguese.
2. JSDoc on exported functions with non-obvious behavior. Inline comments only for a reason the code cannot show.
3. No em dash in generated text.
4. No `any` and no `@ts-ignore`. Where Puck forces a cast, say why.
5. Named exports. Import through the `@/` alias and the unit's `index`.
6. HeroUI only through `@/shared/libs/heroui`.
7. Formatting belongs to Prettier (4 spaces, single quotes, no semicolons). Do not hand-format.
8. Transient styled-components props start with `$`.
9. Navigation inside the editor uses `useEditorRouter`, never `useRouter`.
10. Secrets only in `.env`. Never log tokens, passwords, page content or image data.
11. A new env var goes in `.env.example` and `docs/DEPLOY.md` in the same commit.
12. Effects that listen or schedule clean up after themselves.
