# QA: 02-why-every-app-lends  (2026-12-28, before Gate 3)
Verdict: PASS (0 blocking, 3 minor left)

The independent review first said FAIL (2 blocking, 15 minor). The fixes below were then checked by the maker on stills and on the rendered preview; the reviewer did not look a second time. `npm run qa` passes with 1 minor.

## Blocking (fixed)
- s18: the three-part card cut off "Lender ka". Smaller text, all three parts show.
- s23: the meter reached ₹2,360 about a second before it was spoken. It now lands on "Total do hazaar teen sau saath".

## Minor (fixed)
- s42: the 2.5% to 3.5% clause was readable 6 s early; it stays blurred until it is spoken.
- s51: "jiska kam, woh sasta" shows only near the line itself.
- s02: "EMI: poore ₹1,00,000 pe". s17: "RBI ka rule: aam taur pe". s27-s30: "Time" for "Samay". s60: "Ab yeh dekho".
- s48: source tag added (RBI, para 29(1)).
- s49-s53: the empty Trap Score badge keeps Loop 6 open until the score.
- s55: website and lender note come in earlier. s41: wider shot, the bag is visible. s09-s10: Nikhil's hand is off Rahul.
- s27: the KFS page arrived blank for too long; it now comes later. s44: card no longer touches the "App" tag.

## Left as is
- No open loop from 5:44 to 6:29 (it follows the approved script).
- The fix section has the same shape as video 1 (checklist, then a message to send). Rooms, people and shots differ.
- s12 shows "Google" inside the quoted clause, as in the approved script.

## Checked
- Every ₹ figure, % and date matches script.md and a PASS row in claims.md; clauses match facts.json word for word.
- 10 of 11 number reveals within 0.5 s of the voice on first review; the 11th (s23) is fixed.
- Camera under 1.3 m/s, no card over a face, no logos, no investment advice, old figures labelled with their year.
