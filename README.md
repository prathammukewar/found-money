# Found Money

MissingMoney.com says 1 in 7 people have unclaimed property sitting with a state. The official searches are free, but they're spread across 51 state sites and a dozen federal agencies, and most people have never heard of them. Found Money puts them in one checklist.

Pick every state you've lived, worked or banked in, answer a few yes/no questions, and you get a receipt-style list of the official places to search: your states, MissingMoney, IRS refunds, failed banks and credit unions, old 401(k)s and pensions, savings bonds, FTC and CFPB refunds, and more. Tick things off, log what you find, and share your total.

Live: https://prathammukewar.github.io/found-money/

A link can start the list with a state already picked: `https://prathammukewar.github.io/found-money/#ohio`, or several with commas (`#new-york,pa`).

## What it doesn't do

It never searches anything for you, never asks for a Social Security number, and never sends what you type anywhere. States, names, checkmarks and amounts stay in your browser's localStorage. The share card shows a dollar total and a count, nothing else.

## Sources

Every link and number lives in `js/data.js` with the page it was checked against and the month it was checked (September 2026). State sites were cross-checked against [NAUPA's directory](https://unclaimed.org/search/) and [MissingMoney's state map](https://missingmoney.com/app/state-index). Federal sources were checked on the agencies' own pages, with [USA.gov's unclaimed money page](https://www.usa.gov/unclaimed-money) as the starting list.

A few sites block automated checks (MissingMoney, NAIC, Indiana, sec.gov, the National Registry of Unclaimed Retirement Benefits). Those were confirmed in a browser or through the official pages that link to them, and each one says so in its `note`.

## Corrections welcome

Links move. If one breaks, or a state changes its site, [open an issue](https://github.com/prathammukewar/found-money/issues/new) with the state or agency and the new official URL.

## Run it locally

No build step and no dependencies.

```sh
python3 -m http.server
```

Then open http://localhost:8000. Tests:

```sh
node test/test.mjs
```

## License

MIT. See [LICENSE](LICENSE).
