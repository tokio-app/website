# Pull Request

<!--
1. Give the PR a descriptive title in the Conventional Commits format, like the commits.

  Examples of good titles:
    - docs: explain an alert's cut
    - fix: keep the menu open on phones

  Examples of bad titles:
    - fix #12
    - update docs

2. Reference the related issue in the description.
3. Open it against `dev`, as a draft while you're still working on it.
-->

## Description

Summarize the change and the related issue. List any new dependencies.

Fixes # (issue)

## Type of Change

- [ ] Docs
- [ ] Bug fix
- [ ] New page or feature
- [ ] Tooling, workflows or dependencies

## Checklist

- [ ] The change is in every language: a docs page and its copies in `es/` and `pt/`, `en.json`, `es.json` and `pt.json`.
- [ ] Every address still works. A page that moved leaves a redirect in `astro.config.mjs`.
- [ ] I looked at the pages it changes, on a phone's width too.
- [ ] `yarn format:check` and `yarn build` pass.
- [ ] New dependencies, fonts and icon sets have permissive licenses (MIT, ISC, BSD, Apache-2.0). Ask before adding anything copyleft (GPL, AGPL, LGPL, MPL, CC BY-SA).

## Screenshots (if applicable)

## Additional Notes

Say if it has to wait for a Tokio release.
