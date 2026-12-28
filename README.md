# TFTG Roster

Monthly shift roster for the TFTG stores (Ascomo, Florida, Porac, Resettle, Caloocan).

Open the site, type each person's requested day offs, and it builds the schedule:

- Florida and Porac: 1–2 openers and 2 closers. Ascomo and Resettle: 1 opener and 1 closer. Caloocan: 1 opener, 1–2 closers, plus a weekly mid-shift rotation. A Straight (S) shift counts as both an opener and a closer.
- Closing-only days: on Sundays Ascomo has 1–2 closers and Florida 2–3 closers, with no Opening or Straight. Ascomo's extra person tops Florida up to 2. Set per store in Setup › Stores › Closing only on.
- A Straight always comes with an opener: a 3-person day is S-O-C or O-C-C, never S-C-C, and extra people open (up to the store's most openers) before they close.
- Straight is capped per person: at most 2 a week and 6 a month (both set in Setup), and it takes turns so it is shared fairly. When everyone at a store has used theirs, the store gets 1 closer that day (marked yellow); someone working alone still gets Straight, and if that goes over the limit the day is marked red.
- Ascomo's extra staff close at Florida; if Ascomo has nobody, Jun or Jonas covers from Resettle.
- Holidays run like a normal day: each store keeps its usual opener and closers, and Straight is only given as usual. Anyone extra gets the holiday off, and regular and special holidays take turns separately so those days off are shared evenly. Holiday Straights also take turns: nobody gets Straight on two holidays in a row (if it can't be avoided, the day is marked red), and holiday Straights, openings and days off go to whoever has had the fewest so far this year, carried over from earlier months.
- Swap shifts: on the Schedule page, tap "Swap two people's shifts", then two people working at the same store on the same day. Only those two shifts change; the rest of the month stays the same. Swaps are listed with an Undo button.
- "Absent today" marks a sudden absence: only that day is re-planned, and the Schedule page lists who must change shift.

- Lock a month once it is sent out: later changes only re-plan the day that was changed.
- 2026 and 2027 holidays are built in (Proclamations 1006 and 1427). Eid'l Fitr and Eid'l Adha are announced separately, so add them in Setup.
- "Picture" on the Schedule page makes an image of one store or all stores to send to staff.

## Where the data is saved

The same `index.html` works in two places:

- **In Claude** (published as a private page): saves to the page's own online store, so every browser and phone where the owner is signed in shows the same roster. Nothing to set up.
- **On GitHub Pages**: saves in that one browser. To share it, move the roster with Setup > Move or back up your roster, or connect the "TFTG Roster Data" Google Sheet with `apps-script/Code.gs`.

A copy is always kept on the device, so changes made offline are sent later.
