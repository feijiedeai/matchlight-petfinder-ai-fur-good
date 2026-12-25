# Matchlight — a shelter match desk

A small open-source, browser-only digital fundraising **practice** prototype for PetFinder.my — AI Fur Good. It is independent of PetFinder.my and is not a payment service. All inputs are fictional and no money can be collected, transferred, or guaranteed. No sponsor or shelter agreement exists.

## Run the demo

Open `index.html` in a browser or serve this directory using `python -m http.server 8000`, then open the local address. No external dependencies, account, API calls, payment provider, remote data storage, build system, or tracking pixels are needed. All practice state stays in your browser's local storage.

Try **Start another batch → Empty drive**. Add RM72 to Transport; add a fictional RM40 sponsor restricted to Transport, then inspect the resulting RM112 total. Seal and reload to see the same local receipt. Use **Constructed fair-greedy case** to compare the small explanatory counterexample, including the 50% versus 100% minimum eligible claim. The comparison buttons and what-if preview do not alter the sealed original.

## Model and limits

The four runtime files implement an exact, integer max-flow allocation of pledge demand to sponsor caps and eligibility restrictions. A secondary maximin objective finds the highest feasible whole percentage of all eligible funds' individual attainable claims. The fair-greedy comparator sees the entire batch: narrowest eligible pools first, then each ringgit to the lowest currently covered fraction of the eligible claim; ties favor larger claims then smaller fund index. Original 1,000 synthetic drives and a separate 1,000 draws from the same generator found small paired improvements over that comparator, with zero medians. This is not a donation prediction model or a claim of real shelter impact. The larger 22.98-point claim is a comparison with one fixed-order unbalanced equally large allocation, not the fair-greedy effect.

The independent prototype has no real payment hooks, production identity controls or secure server-side ledger. A sponsor cap is merely a scenario input; a practice receipt is not a tax document. Actual deployment needs confirmed settled payment IDs, hard authorized sponsor caps, atomic idempotent server-side processing, opt-in data handling, anti-abuse safeguards and refunds/reconciliation. This is a non-commercial educational and technical demonstration only.

## License and attribution

Original source code: MIT (see LICENSE). Original text and embedded illustration: CC BY 4.0 (see ATTRIBUTION.md). Created with AI assistance and independently tested. No real donation or animal records or third-party assets are bundled. Attribution: Matchlight contributors, 2026.

Competition: Andy Koh, Addison Howard, Martyna Plomecka, *PetFinder.my — AI Fur Good*, Kaggle (2026): https://www.kaggle.com/competitions/petfinder-ai-fur-good .
