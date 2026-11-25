/* ===== 2027 race-by-race results — THE ONLY FILE TO EDIT AFTER A RACE =====
   The tracker page adds everything up from this list by itself.

   Add one block per race day, newest at the bottom. Finishes are a number,
   or "DNF" (started, didn't finish) or "DNS" (didn't start). Leave out a
   start or finish we don't know — never guess one.

   Camden only posts points standings at the end of the season, so there
   are no points here. When the final standings come out, fill in
   `finalPoints` at the bottom.

   Example race day:
   {
       date: "2027-04-11",            // year-month-day
       track: "Camden Speedway",
       note: "Opening day.",          // optional, one short line
       results: [
           { kart: "14",  cls: "Box Stock", heatStart: 2, heat: 1, featStart: 1, feat: 1 },
           { kart: "10X", cls: "RWYB",      heatStart: 4, heat: "DNF", featStart: 8, feat: 4, note: "Chain came off in the heat." },
           { kart: "3",   cls: "Clone",     heatStart: 3, heat: 2, featStart: 2, feat: 2 },
           { kart: "3",   cls: "RWYB",      feat: "DNS" }
       ]
   },
*/
window.RACES_2027 = [

];

/* Filled in at season's end from the track's official standings, e.g.
   { "14|Box Stock": { place: 1, points: 300 }, "3|RWYB": { place: 2 } }
   (key = kart number | class, the same as in the results above)   */
window.FINAL_POINTS_2027 = {};
