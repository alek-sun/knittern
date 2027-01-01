# Contributing to Knittern

Bug reports, yarns, patterns, and fixes are welcome.

## Report a problem

[Open an issue](https://github.com/alek-sun/knittern/issues/new) and include:

- what you did, what you expected, and what happened
- the numbers you entered, if a calculation looks wrong
- your browser and its version

## Change the code

1. Start a local server and open the app, as described in the [developer docs](docs/development.md#run-it-locally).
2. Make the change. There is no build step.
3. Raise the `?v=` number of every changed file in `index.html`, so browsers do not serve an old copy.
4. Open the affected pages from `tests/` and check that each says `PASS`. Add a check for new behavior.
5. Open a pull request that says what changed and why.

Write interface texts in English and add the Russian translation to `i18n.js`. The [language test](tests/language.html) finds missing ones.

## Add a yarn

Add it to `yarns.js` only if a shop or maker page shows the needle size, the stitches, **and** the rows. Keep the source in the comment above the brand. See [The yarn list](docs/development.md#the-yarn-list).
