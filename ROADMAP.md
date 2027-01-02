# Isle of Ru: weekly update plan

Eight weekly updates from 23 October 2026. Each has one new mini-game for after the daily practice, a batch of content, and small fixes. Everything due up to the date ships when Richard says "do the weekly update", after tests pass.

| Update | Friday | Mini-game | Also in this update |
| --- | --- | --- | --- |
| 1 | 30 Oct (live 24 Oct; 1.1 hotfix (hide and seek board) built 24 Oct) | Hide and seek: Millie or a baby dragon hides each day, number clues. Halloween-themed | "Are you sure?" on every ember purchase; extra-practice cap 30 to 90; real hen names (Skullcrusher, Hookfang, Channel, Floppsie) and a fourth hen; check other screens for unreadable buttons; autumn and Halloween items |
| 2 | 6 Nov | Treasure map digging: grid clues | Daily play allowance (25 min) and pass-the-iPad screen; two-key family chest; hide and seek flag tap fix; dad jokes rewrite (31 jokes); music variation step 1; Drop 2 maths begins (first batch) with spaced repetition for each new question type |
| 3 | 14 Nov (split agreed 14 Nov; built 14 Nov, version 2.1.0) | Fishing at the jetty | Dragon fishing trips; weekly shared build framework with the lighthouse as week 1; more Drop 2 maths (batch 2); small uses for the text-only items (tower, fountain, statue, campfire, dragon torch, banner); Viking helmets for Millie and the hens |
| 3b | 21 Nov (built 21 Nov, version 2.2.0; the 20 Nov slot was missed) | (none) | Gift swaps; calm check-up mode and weekly parents' summary (Grown-ups, This week tab); shared build longship repairs (project 2, starts 23 Nov). |
| 4 | 28 Nov (built 27 Nov, version 2.4.0) | Garden and farm: daily honey from the flower garden, daily milk from the cows (array and equal-groups puzzles) | Story Chapter 2 (Grimble, hoofprints, feather heap, photo board, pillow-in-a-hat cliffhanger). Chapters 1 and 2 lengthened to about 900 to 1,000 words each (scene pages around each puzzle, one extra puzzle spot per chapter; a finished chapter replays in full from the book); every later chapter should be written to the same length. Hen spot moved so all four hens can be reached; coop retested on the Village Green. Re-scoped 27 Nov: story cast appearing in scenes on every island (requested 27 Nov, scheduled with the island residents), the Drop 2 island and the number-door puzzle move to Update 6; Story Chapter 3 waits for the number-door. Floppsie roaming not chosen. |
| 4b | 28 Nov (standalone, version 2.4.1) | (none) | Snowcap Isle residents: Daddy (tea and hidden biscuits), Uncle Andy (Crumpet photos) and Crumpet (innocent, with a red bow), each with an intro, 6 rotating chat lines, a tip and a three-problem quest. New file source/src/cast.js, built to add more islands: set `isle` on a cast entry. |
| 4c | 28 Nov (mini update, version 2.4.2) | (none) | Fixed: the Snowcap ice crystals were boxed in by three pines and could not be tapped; the pines are removed (no other tree moves). |
| 5a | Wed 2 Dec (mini update, before Update 5) | (none) | Stretch strand begins (see "Stretch strand" below): the start routine, the number line tool, Park it, negatives rungs N1 to N3, and the optional end-of-session Dragon's puzzle. Update 5 stays on Fri 4 Dec. |
| 5 | Fri 4 Dec | Builder's Yard (requested 24 Nov by Ruan): earn materials, design your own buildings, boats and forts, share them with your brother or sister | Story Chapter 3 if it fits (see the story section) |
| 6 | REPLACED 6 Dec by the Assessment Path (see "Trial Hall" below). Original contents moved to after 9 Jan | Dragon races | Drop 2 finished; eggs and new dragon species; orders board and two-good storehouse (resource management step 1, now sharing the materials stock from the Builder's Yard); first island residents |
| 7 | Fri 18 Dec | Island shopkeeper | Drop 3 begins; time strand starts (rungs 1 and 2) |
| 8 | 26 Dec | Build-a-den challenge (now built on the Builder's Yard) | Drop 3 maths (more word problems) |
| 9 | 2 Jan | Sibling riddles | Drop 3 finished; New Year content |

## Part 4b: The Mist Map (v2.13.0, built Fri 18 Dec, waiting for Go)
- A map of all 29 question types in four regions (Number Hills, Word Woods, Cipher Cove, Shape Shore). Each type is a patch of mist that clears with tries (1, 4, 9, 16), never with right answers, and shows no scores. Tap a patch for its name and a line from the dragon.
- Reached from the Map sheet, the Trial Hall intro and the Trial Hall finish screen. The finish screen says which patches lifted that day.
- Trial Hall intro no longer says 8 questions for a timed player.

## Part 4a: Non-Verbal Reasoning (v2.12.0, built Fri 18 Dec, waiting for Go)
- Wednesday's Trial Hall is Verbal and Non-Verbal Reasoning: questions alternate verbal, picture, verbal, picture. Saturday's mixed sitting includes the picture questions too.
- Seven original families, all drawn by code: odd one out (shape and fill), what comes next (turning arrow, counting dots, fill pattern), missing square in a 3 by 3 grid, turn or flip a shape (quarter turn either way, mirror), counting cubes in a stack, fold and cut paper, hidden pattern.
- 7,280 generated questions pass independent checks (one right answer, no duplicate pictures, answers re-derived from the rules).
- Still to do for the Quest style: which set of 3D blocks builds a shape, and rotation of 3D shapes, if time allows after parts 4b to 4d.

## Timed sessions (v2.11.0, built Fri 18 Dec, waiting for Go)
- Ruan only (Grown-ups can switch it on for anyone): the daily practice and the Trial Hall each run the usual set, then bonus questions until a hidden clock reaches today's target. The clock only counts real working time (a tap in the last minute, screen showing) and never appears on screen.
- Target starts at 5 minutes and grows 5% for every day he finishes a timed session, up to 10 minutes (reaches 10 on the 15th day). Settings and a Reset button are in Grown-ups, Progress.
- Bonus questions are weakest-first review items in batches of three plus an easy closing question; when time is up part-way through a batch he skips to the easy one. Saturday's mixed sitting stays at a fixed length.
- Build lantern relight is now 10 stretch questions (6 right) for 10 more minutes, instead of 3 questions for 5.
- Non-Verbal Reasoning picture questions: see v2.12.0 below.
- Drop 4 is now four separate releases: 4a Non-Verbal Reasoning, 4b fog map, 4c see-through roofs, 4d furniture.

## Rules
- Calm: no timers, no losing, wrong answers never cost embers.
- Mini-games start only after the daily practice is done.
- Original art only.
- About 500 embers of new things to buy per update; always something cheap (20 to 40), something for a week (100 to 150) and a big goal (250 to 300).

## Dragon fishing trips (Update 3)
A trained dragon is sent from the jetty and comes back the next real day with 3 to 8 fish. The children count them and answer a question or two to sell them (2 or 3 embers each). A forgotten day costs nothing. Skill costs about 100 embers and 4 practice days.

## Play allowance, pass-the-iPad and sibling co-operation (Update 2, 6 Nov; gift swaps Update 3)
Problem: the children fight over whose turn it is on the shared iPad.
- Design rules for anything co-operative: reward showing up, never accuracy; never show a comparison or who held things up; nothing is ever lost or reset if a sibling is ill or away. Ruan freezes under pressure, so no visible countdown and no pressure from a sibling depending on him.
- Daily play allowance per child, set by a grown-up in Settings (default 25 minutes, agreed 31 Oct). Counts active play only. A quiet moon or sun arc, no numbers. The dragon yawns about 3 minutes before the end. The current puzzle always finishes first. Soft ending (Richard, 31 Oct): no sudden lock or "time's up". Over the last 5 minutes the island slowly turns to sunset: the light warms and dims, lanterns light, the music softens and slows, the dragon yawns around 3 minutes out and curls up at the end. Final message: "[dragon name] is getting sleepy now, time for bed. See you again tomorrow!" The current puzzle always finishes first, and daily practice is never cut off mid-session. Reopening later the same day shows the dragon fast asleep. Text boxes stay fully readable through the sunset. Grown-up code can add time.
- Pass-the-iPad screen when a child's time ends: "Time for [name]'s turn", with a switch button. Remember who went first today and swap each day.
- Two-key family chest: each child's finished practice turns one key, shown on the pass-the-iPad screen. If one child does not play, the chest still opens at bedtime with a small base reward. Both playing adds a bonus (embers/gems). Rewards effort only.
- Gift swaps (moved to Update 3 on 31 Oct, with the shared build, so the sibling save access is built and tested once): each child can leave one free gift a day (a decoration or a treat) with a one-line message for the other's dragon. Needs the game to write to the other child's save slot; test carefully that neither save is damaged.
- STATUS 6 Nov: Update 2 built and tested, waiting for Richard's Go. Chest note: the family record is a small shared record on the device, so no save reads another save. First Drop 2 batch = four skills (adding tens, taking away tens, tens-and-ones plus ones, tens-and-ones take away ones) with a new Blocks tool and the usual spaced repetition. Treasure map = 5x5 dig game from the games board on the Village Green after practice.
- Scope decided 31 Oct: Update 2 = allowance, pass-the-iPad, chest, flag fix, music step 1, treasure map, first Drop 2 maths with spaced repetition. Moved to Update 3: gift swaps, weekly shared build, check-up mode and parents' summary (Update 4 if Update 3 is heavy). The chest needs read access to the other child's save to know they finished.

## Weekly shared build (framework built in Update 3, 14 Nov; runs to the end of February 2027)
STATUS 14 Nov: framework and project 1 (lighthouse) built. How it works as built: each child's finished practice adds 5 bricks once per day; the lighthouse needs 40 bricks (4 stages, shown on the east coast of the home island; the plot appears at once, the finished building lights up at night). It finishes when full, not on Sunday, and the finishing child gets 30 embers at once while the other child gets 30 the next time their game opens. Progress lives in the shared family record (not in either save). The lighthouse has a daily use: turn the lamp for 2 embers. Because the lighthouse started on release day (14 Nov) instead of 16 Nov, later projects should be added one at a time as their art is made: the project list is data-driven (PROJECTS in allow.js). Project 2 (longship repairs) is built in Update 3b (2.2.0): it appears on the beach in the south-east of the home island, starts 23 Nov (once the lighthouse is finished), 40 pieces in 4 stages, daily use: a short sail for 2 embers.
The two children build one island project together each week. Every day's practice adds bricks from each child. A single progress bar shows the total, never who added more. The finished project unlocks on Sunday as a shared item, then the next project starts. Missed days cost nothing, and a late build can still finish the following week. Rewards effort, not accuracy.
Planned content, 15 weekly projects so it runs without new work until the end of February:
1. Lighthouse (w/c 16 Nov)
2. Longship repairs (23 Nov)
3. Windmill (30 Nov)
4. Midwinter market stall (7 Dec)
5. Yule feast hall (14 Dec)
6. Christmas lights and tree (21 Dec)
7. New Year bonfire (28 Dec)
8. Snow slide (4 Jan)
9. Observatory (11 Jan)
10. Dragon treehouse (18 Jan)
11. Stone bridge (25 Jan)
12. Orchard and beehives (1 Feb)
13. Fishing pier (8 Feb)
14. Great hall (15 Feb)
15. Dragon festival stage (22 Feb)
Each project has 3 to 4 visible stages as it fills, original art for every stage, and a shared reward. Check that the Update 3 workload (fishing, trips, Drop 2 maths) is realistic alongside this; the build framework can ship in Update 3 with the first 3 projects and the rest follow in later updates.

## Maths plan: Drops 2 and 3 (moved here from the original 12-week plan on 1 Nov, so this file is the single source)
A week means 7 practice days, not calendar days, so a missed day never makes anyone miss content. Weeks 1 to 4 (practice days 0 to 27, Drop 1) are built: add and subtract to 20, make ten, fact families, doubles and halves. The update dates above say when content is built; the children reach it by practice days, so content is built ahead of them. Moving on assumes about 70% of a skill is steady; if a child goes slower, a week just takes longer. Fluency and engagement, not an exam syllabus.

| Week (practice days) | Skill focus | Example | Villager (on practice day) and quest maths |
| --- | --- | --- | --- |
| 5 (28-34) | Add and take away multiples of ten; 2-digit plus a ones digit | 30 + 20, 34 + 5 | Bjorn the diver (28): tens and ones. Solveig the shepherd (31): counting in tens |
| 6 (35-41) | 2-digit plus 2-digit without regrouping; counting in 2s, 5s, 10s | 23 + 14; 5, 10, 15 | Ivar the smith's apprentice (35): doubling. Dagny the beekeeper (38): times 5 |
| 7 (42-48) | Times tables 2, 5, 10, then 3 and 4, using arrays | 3 x 4 as three rows of four | Gunnar the postman (42): two-step routes. Estrid the potter (45): arrays |
| 8 (49-55) | Mixed times tables; sharing as division | 12 / 3 = 4 | Halvard the sailor (49): length in centimetres. Runa the weaver (52): number patterns |
| 9 (56-62) | Halves, quarters, thirds of shapes and numbers | Half of 14, a quarter of 8 | Torben the miller (56): times 4, sharing sacks. Liv the healer (59): halves and quarters |
| 10 (63-69) | Word problems: two-step, money, length, weight | 3 bags of 4 gems, then 5 lost | Knut the lighthouse keeper (63): time, o'clock and half past. Maren the singer (66): times 3 |
| 11 (70-76) | 2-digit plus a ones digit across ten; rounding to the nearest ten; number patterns | 47 + 8; 63 is nearest to 60 | Eirik the shipwright (70): plank lengths, adding sides. Sunniva the gardener (73): fractions of a garden |
| 12 (77-83) | Review and fluency check, spaced out | A mix of all earlier skills | Oskar the stargazer (77): number patterns to 100. Thora the storyteller (80): mixed word problems, opens the festival |

Islands, dragons, skills and shop items for Drops 2 and 3 are still in the frozen Claude Docs copy of the old plan until we move them here.

### What the time strand needs from Drops 2 and 3
Each rung opens only when the child has reached the practice day AND the listed skills are secure.

| Time rung | Needs first | Where it is in the plan | Earliest practice day |
| --- | --- | --- | --- |
| 1 My day | Nothing new | Any time | Any time |
| 2 Hour hand, o'clock | Reading and counting to 12 | Already known from Drop 1 | Any time |
| 3 Half past, quarter past and to | Halves and quarters | Week 9 | about 60. Knut's quest (day 63) already covers o'clock and half past |
| 4 Five-minute reading | Counting in 5s, 5 times table | Weeks 6 and 7 | about 49 |
| 5 To the minute, am and pm, 24-hour | 2-digit numbers, tens and ones | Week 5 | about 56 |
| 6 How long (timeline) | Counting on in jumps across ten, and across the hour | Weeks 5, 6 and 11, plus a gap (see below) | about 77 |
| 7 Adding and subtracting times | Counting on in tens and ones | Weeks 5, 6 and 11 | about 84 |
| 8 Speed, distance, time | Times tables 2, 3, 4, 5, 10; sharing as division; two-step problems | Weeks 7, 8 and 10 | about 84 |

Gaps found: these need adding to the plan, because nothing in Drops 2 and 3 covers them.
- Pairs that make 60 (for example 35 to 60 is 25), in fives and tens. Needed for "bridge to the next hour". Add to week 11, or earlier.
- A number-line "hop" tool for adding and subtracting in tens then ones. Introduce it in weeks 5 and 6 for ordinary sums so it is already familiar when the clock timeline uses the same tool.
- Short, calm practice with days, months and ordering events (rung 1), lightly across weeks 5 and 6.
- Kilometres and units for speed (rung 8), introduced after centimetres in week 8 and money and length in week 10.
- Decision 1 Nov: keep the rungs in teaching order. Rung 4 (five-minute reading) could open earlier than rung 3 (about day 49 against day 60) but waits for rung 3.
- The plan after week 12 (about practice day 84, mid-January if played daily) is empty. Time rungs 4 to 8 become Drop 4, alongside fluency review. Richard is happy for the roadmap to run to March and beyond as long as it helps. Drop 4 to be planned from real progress data once the children reach week 10.

## Time strand: reading and using time (requested 1 Nov; starts Update 6, 4 Dec, continues into January)
Covers digital time, analogue clock reading, adding and subtracting times, and speed, distance and time. Built as a slow ladder from concrete to abstract for a child who finds abstract maths hard. Each rung opens only when the one before is secure (same secure-item rule as the number facts), so each child moves at their own pace, and the 7-year-old can stay on the early rungs.
1. My day: times of day and the order of events (morning, afternoon, night; before and after; days of the week; hours in a day). No clock reading yet.
2. The one-handed clock: hour hand only, o'clock, matched to digital (3:00). A clock tower on the Village Green that the children can set by dragging the hand.
3. Half past, quarter past and quarter to. Links to the fraction work (half, quarter).
4. The minute hand: counting round the clock in fives, then reading five-minute times, analogue to digital. Needs the 5 times table secure first.
5. Reading to the minute; am and pm; the 24-hour digital clock.
6. How long: counting on along a timeline in whole hours, then half hours, then minutes, using "bridge to the next hour" (the same idea as the make-ten bridge).
7. Adding and subtracting times: start time plus how long, end time minus start; draggable timeline; no converting between hours and minutes by calculation until the timeline is secure.
8. Speed, distance and time: concrete dragon flights ("Ember flies 10 km each hour"), first as repeated groups, then distance for whole hours, then "how long will it take". Only after the multiplication facts are secure.
Design rules for the strand:
- Same colours and shapes on every clock throughout (short hour hand, long minute hand), analogue and digital always shown side by side at first, never digital alone.
- A set-the-clock tool the children can use at any time, like the other helper tools. Never timed, so answers are never rushed.
- Use time inside the game, not just in questions: dragon fishing trips return at set times, shop opening times, the sunset ending, the clock tower.
- Roughly one rung every two weeks, so about 16 weeks from 4 Dec (to late March 2027). Spaced repetition for every new question type, as for the rest of the maths.
- Question formats: read the clock and pick the time; set the hands by dragging; match analogue and digital; timeline word problems.
- Dependencies on Drops 2 and 3 are mapped in the table in the maths plan section above, with the gaps found.

## Dad jokes rewrite (Update 2, agreed 1 Nov)
Many of the 27 jokes did not make sense to the children. Replace with these 31, the 6 that worked plus 25 new. The fire-ithmetic joke was dropped because the children do not know the word arithmetic. More jokes to be added every few updates. The seen-list resets once, which is harmless.
Kept: six afraid of seven (seven ate nine); the sad maths book (too many problems); the dragon's ladder to school (high school); dragons and hide and seek (smoke signals); Millie on the computer (keeping an eye on the mouse).
New, dragons and Vikings: why did the dragon eat a candle (a light snack); what music do dragons like (heavy metal); what time is it when a dragon sits on your fence (time to get a new fence); why are dragons bad at fishing (they keep cooking the bait); how do Vikings send secret messages (by Norse code); why do dragons never feel the cold (they carry their own central heating); why did the dragon get full marks in every test (it was on fire).
New, maths and time: what did zero say to eight (nice belt); why did the student wear glasses in maths (it improves di-vision); what did the calculator say (you can count on me); why was the clock hungry (it went back four seconds); why did the clock get told off (it kept tocking); what do you call a hen who counts her eggs (a mathema-chicken).
New, bakery, farm and bees: why did the baker work so hard (he kneaded the dough); a bee that cannot make up its mind (a maybe); why did the hen join the band (she had the drumsticks); why do eggs not tell jokes (they would crack each other up).
New, fish and snow: a fish with no eyes (a fsh); why are fish clever (they live in schools); a fish in a bow tie (sofishticated); a snowman in summer (a puddle); what do snowmen eat for breakfast (snowflakes).
New, Millie: breakfast (mice Krispies); favourite colour (purr-ple); a pile of kittens (a meow-ntain); favourite subject (hiss-tory).

## Island residents (NPCs on every island; requested 1 Nov)
Today the other islands have no villagers (the game clears them on arrival), so each island needs a small amount of new setup. Plan: one or two residents per island, tied to the island's theme, each with an intro, chat lines and a short quest whose maths matches the skills secure when the island opens. Examples: a penguin keeper on Snowcap Isle, a crab fisher on Sunstone Cove, a smith's lizard on Cinder Peak. Characters are cheap to draw with the existing look generator. Add one island's residents per update so no week gets heavy: Snowcap Isle in Update 4, then one more island per update. Each new island from Drop 2 and 3 (Mossy Hollow, Crystal Reef, Stormcrest, Aurora Isle) gets its resident when it is built.

### Family cast (requested 8 Nov)
Four recurring comedy characters who turn up on different islands over several updates, so each island visit can hold a small surprise. Write them with running gags that build up and never mean or scary for the children (the fears are played for laughs, never frightening). Use first names or nicknames only in the game, since the site is public.
| Character | Traits | Gag ideas |
|---|---|---|
| Daddy | Obsessed with tea. Steals and hides biscuits. Pretends to be serious but is really a comedy character. Irrationally scared of cows. | Hidden biscuits to find on the Village Green, with a "who hid it" clue. Tries to look serious while a biscuit crumb gives him away. Runs off if a cow appears. |
| Mummy | Struggles to open round door handles. Irrationally scared of deer. Obsessed with tiramisu and cheese. | Stuck at a round-handled door until the child "helps" (a shape puzzle). Hides from a deer in the grove. Orders of tiramisu and cheese for the bakery and the orders board. |
| Uncle Andy | Kind. Owns Crumpet and is obsessed with how cute Crumpet is. Irrationally scared of geese. Often conned into Crumpet's schemes. | Shows endless Crumpet photos. Flaps off if geese turn up. Gives Crumpet alibis without realising. |
| Crumpet | Small fluffy dog. Everyone thinks he is cute but he is a criminal mastermind. Cons Uncle Andy into covering for him and joining in. | A detective mini-game: Crumpet "borrows" something from the island and the child works out who did it from clues (counting, comparing, simple logic). The villagers always blame the wrong person. |
Rules: each character appears on at most one island per update to keep the weekly workload small; the first two (Daddy and Crumpet and Uncle Andy together) arrive in Update 4 with Snowcap Isle; Mummy arrives in Update 5. Each gets a short quest tied to the maths secure at that point, a chat line pool of about 6 lines that rotates, and a drawing in the existing look generator.
Decided 8 Nov: cows, deer and geese appear as animals on the islands, and the characters run away from them (cows for Daddy, deer for Mummy, geese for Uncle Andy). Millie reacts to Crumpet. Plan the animals as wandering ambient creatures that appear on one island each, ahead of the character who fears them, so the gag works the first time. Keep the reactions funny and never frightening.

## Resource management with simple maths (requested 1 Nov; long term)
Goal: bring word-style problems into a practical setting. Rules: nothing ever runs out, spoils or blocks the fun; wrong answers cost nothing; the daily part is short enough to sit inside the 25-minute allowance; quantities shown as pictures and counters, not paragraphs of text (reading is a second hurdle for Ruan); a "show me" button lays out the counters, and a hint comes after a couple of tries so the answer is not found by guessing.
Step 1, Update 6 (12 Dec, moved back a week by the Builder's Yard): an orders board at the market. Each day it shows 3 orders as pictures with counters (for example 4 fish and 3 eggs). Check the storehouse, work out "have 9, need 14, how many more?", collect the rest, hand in for embers. A two-good storehouse (fish and eggs), using add and subtract to 20 only.
Later steps, matched to the maths plan:
- Dragon pantry: "Ember eats 2 fish a day, we have 12, how many days?" (division; Drop 2). The dragon never goes hungry.
- Bakery recipes that scale: doubling and times tables (Drop 2). The bakery already takes orders.
- Garden rows: arrays and equal groups (Drop 2), with the Update 4 garden.
- Dragon trips: "10 fish a trip, 25 fish, how many trips?" (division with remainder). Trip times and distances feed the time strand, rung 8.
- Feast planning: "12 guests, 3 per table; half want fish" (sharing and fractions; Drop 3).
Shared family storehouse (idea, to test small first): both children gather into one storehouse; the weekly shared build's materials come from completed orders; gift swaps can pass goods as well as decorations. Risk: ties several features together, so ship a small version first.

## Every item and building has a use (requested 7 Nov)
Rule: nothing the children buy or build should be text-only. Each item gets one calm interaction, with a payout of at most once a day per item, so tapping the same thing over and over cannot farm embers. Audit on 7 Nov: working already = school house, forge, stables, clothes shop, bakery, coop, dock and longship. Text only today = lookout tower, fountain, windmill, dragon statue, flower garden, campfire, dragon torch (the iron torch), banner, pines. Dress-up only = Halloween items, Millie and hen outfits (these get a small reaction).
| Item | Planned use | When |
|---|---|---|
| Lookout tower | Climb up, see the open islands, count the boats | Update 3 |
| Fountain | Toss in an ember and wish; a small daily surprise | Update 3 |
| Dragon statue | The dragon copies the pose and says its streak out loud | Update 3 |
| Campfire | Story time: a short Nordic tale or a joke | Update 3 |
| Dragon torch | Tap to light it; glows more as the sunset arrives | Update 3 |
| Banner | Choose its colours and emblem | Update 3 |
| Jetty | Fishing (see the fishing section) | Update 3 |
| Flower garden | Water it, then collect honey for the honey buns | Update 4 (garden and farm) |
| Windmill | Grind grain into flour for the bakery (resource management step 1) | Update 5 |
| Lighthouse (new building) | Light the beacon to guide boats in; opens the time strand with Knut the keeper | Update 6 (4 Dec) with the weekly shared build lighthouse |
Note: there is no lighthouse in the game yet. The only lighthouse on the plan is the weekly shared build for the week of 16 Nov, so check how it fits with the Update 6 time strand when we get there.

## Viking helmets for Millie and the hens (requested 7 Nov, Update 3)
Two new shop items beside the existing Millie and hen outfits: a mini Viking helmet for Millie and mini Viking helmets for the hens (horned, decided 7 Nov). Same wearing system as the collar, hat and bows, same price band (about 35 to 45 embers). Small reaction when worn, for example Millie looking very serious.

## Stretch strand: the maths teacher's request (30 Nov, Ruan only)
Ruan's maths teacher says he is making progress in basic arithmetic and wants him to focus on three more advanced areas. These are exactly her words, so nothing is dropped:
1. Adding, subtracting and multiplying with negative numbers, using a number line for addition and subtraction with negative numbers.
2. BIDMAS (order of operations).
3. Fractions on a number line, and adding and subtracting fractions.
Extra from her sample sheet (not in her list; ask her): 3-digit by 2-digit multiplication (541 x 23 = 12,443).

### What we learned (30 Nov)
- The Xs on the sheet were for questions he LEFT BLANK. When the class went through the answers he gave the correct ones (for example 5 x -8 = -40, (-5)^2 = 25, -6 x -14 = 84, (-14)^2 = 196).
- He told his dad that when a question does not make sense straight away he is completely stumped and does not know where to start, but afterwards he sees that he knows how to do it. So the gap is STARTING (freezing, recognition versus recall), not the maths.
- So the design teaches a start routine he can carry to a school paper, and the helper fades away so it never becomes a crutch.

### Rules
- Optional and separate from the daily practice. Never timed, never gated by scores, unlimited tries, no penalty for a wrong answer or for asking for help.
- Ruan only for now. Merryn's save is untouched.
- Content follows the school's order, not ours. A Grown-ups setting "This week at school" (negatives, BIDMAS, fractions) leans the stretch questions toward the current topic.
- Use the teacher's own notation and number line method. Ask her for them before building the rungs.

### The start routine (every stretch question)
Three prompts, always the same words: "Read it. Name the type. Do one small step."
- Name the type: he taps what type of question it is (negatives, order of operations, fractions). That is recognition, which he is good at, and naming the type usually shows the first step.
- Show me the first step: free, counts as an attempt, then "same again with new numbers" so he does one himself straight away.
- Park it: moves a stuck question to the end of the set so it never blocks the rest. Skipping and returning is a real exam skill.
- Fade the support: full prompts at first, then a small tab, then only on request. Grown-ups sees how often it was used; Ruan never does.
- Spot the dragon's mistake: the dragon gets some answers wrong and Ruan corrects them, so the error is not his.
- Printable one-page starter card per topic (the three prompts, a number line to sketch, the order-of-operations steps) for his maths book. Same wording as the game.

### Rungs (each opens only when the previous one is steady; nothing is gated on scores)
| Rung | Skill | Example (some from the teacher's sheet) |
| --- | --- | --- |
| N1 | Number line -20 to 20: read, place, order | Which is colder, -3 or -8? |
| N2 | Add and subtract positives across zero on the number line | 5 - 8 = -3 |
| N3 | Subtract a negative, add a negative, on the number line | 5 - (-8) = 13 |
| N4 | Multiply with negatives (patterns first), squares of negatives | 5 x -8 = -40; (-5)^2 = 25; -6 x -14 = 84; (-14)^2 = 196 |
| N5 | Mixed negatives, longer sums | (-8) - 9 + 20 = 3 |
| B1 | Two-step sums, times before adding | 3 + 4 x 2 = 11 |
| B2 | Brackets first | (3 + 4) x 2 = 14 |
| B3 | BIDMAS with negatives | (-8) + 10 x 7 - 9 = 53 |
| B4 | Powers and division in the order | 2 + 3^2 = 11 |
| F1 | Halves, quarters, thirds (already planned, week 9) | Half of 14 |
| F2 | Fractions on a number line from 0 to 1 and beyond (plank bridge) | Where is 3/4? |
| F3 | Equivalent fractions with fraction strips | 1/2 = 2/4 |
| F4 | Add and subtract fractions with the same bottom number, on the line | 2/5 + 1/5 = 3/5 |
| F5 | Add and subtract fractions with different bottom numbers (halves and quarters) | 1/2 + 1/4 = 3/4 |
| M1 | Grid method, 2-digit by 1-digit | 34 x 6 |
| M2 | Grid method, 3-digit by 2-digit | 541 x 23 = 12,443 |
Themes: negatives as Snowcap temperatures below zero; fractions as a plank bridge and sharing food; BIDMAS as the dragon's checklist. B1 needs times tables 2 to 5 and 10 secure (week 7).

STATUS 30 Nov: 5a built (version 2.5.0, not yet released). New file source/src/stretch.js: number line from -24 to 24 with tap-to-hop and arcs; start routine (Read it. Name the type. Do one small step.) with full, small-tab and on-request support levels (0 to 5 questions, 6 to 15, 16 and over); Show me the first step; Same again, new numbers; Park it; N1 (read the line, which is colder), N2 (take away past zero, add from below zero) and N3 (take away or add a negative); a rung joins after 6 tries on the one before, never on score; up to 3 embers a day for trying; Dragon's puzzle card on the end-of-practice screen (skips make it appear less often); Stretch questions button at the school house after practice; Grown-ups: Stretch maths box on Progress with an on/off switch (on by default for a player named Ruan). Test files t106 to t108.

### Plan (dates move with progress; every release still waits for Richard's "Go")
| Date | Ships | What Ruan sees |
| --- | --- | --- |
| Wed 2 Dec | Mini update 5a | Start routine, number line tool, Park it, negatives N1 to N3, the optional Dragon's puzzle |
| Fri 4 Dec | Update 5 | Builder's Yard |
| Wed 9 Dec | Mini update 6a | N4, N5, BIDMAS B1 to B3, "This week at school" setting |
| Fri 11 Dec | Update 6 | Dragon races and the rest of Update 6 |
| Wed 16 Dec | Mini update 7a | Fractions F2 to F5 |
| Fri 18 Dec | Update 7 | Shopkeeper, time strand begins |
| Late Dec to early Jan | Remaining pieces | M1, M2, B4 and starter cards for the other topics |
- Dates say when a rung exists. Ruan meets each rung only when the one before it is steady.
- The number line tool is the biggest piece, so 5a is the likeliest to slip, by a day or two.
- The negatives starter card (PDF) can be made before 5a ships, if wanted.
- The number line is built once and reused by the time strand (rung 6, the "hop" tool) and the fractions work.

### Dragon's puzzle (optional end-of-session question, from 5a, Ruan only)
- After the daily practice is counted, the dragon offers: "A puzzle from the dragon. Want to try one?"
- One question, always skippable with no comment. It never affects streaks, play time or the daily practice count.
- Trying earns a small ember bonus whether or not he is right, and using "Show me the first step" earns it too.
- It draws from the "This week at school" topic first, then mixes older topics back in.
- If he skips several days in a row it appears less often. It never nags.
- Merryn does not get it.
- Questions for the teacher: the order she is teaching over the next term; her number line method and notation; whether he may circle unsure questions and return to them; whether writing a first step earns partial credit; whether she wants 3-digit multiplication too.

## Open items
- Real hen names: given, to be added in Update 1.
- Refunds or undo for accidental purchases: backlog.
- Hide and seek flags: tap area is too small, took many taps around the base of the flag to register. Fix in Update 2 (bigger hit area, ideally the whole flag and cloth). Check other small tap targets on the Village Green at the same time.
- Music: the same tune loops (confirmed by Richard). The game has one built-in piece (D Dorian, A and B sections), so a shuffle alone would not help. Step 1, in Update 2: make the existing piece vary each time round (alternating section order, different keys, small melody variations, changing instruments, a rest bar now and then), so no two passes sound the same. Step 2, later (placed when planning, likely Updates 3 to 5): new tunes, with different moods for the home island, the Village Green, the other isles and the practice screen. Keep it calm and quiet during practice.


## Update 3b status (21 Nov, version 2.2.0)
- Gift swaps built without writing into the other child's save: gifts pass through the shared family record and are claimed when the other child's game opens. One free gift a day (fish snack, honey bun or shiny shell, 3 embers each) with a kind one-line message picked from a short list; the giver gets 1 ember. Left from the family chest (appears once two players have practised).
- Check-up mode: started by a grown-up from Grown-ups > This week. About 8 mixed questions from facts already practised, no embers, no streak, never changes the practice boxes; the child sees only a thank-you.
- Parents' summary: Grown-ups > This week lists every player on the device: days practised in the last 7, what they are working on, facts secure, calm-start time, how hard moments went, and the latest check-up with any weak skills.
- Draw fix (2.1.1): one bad picture can no longer hide the character and objects.

## The story: "Crumpet and the Case of the Missing Warm Stones" (requested 22 Nov)
Agreed 22 Nov: ten chapters of cosy caper (Part 1), ending on a cliffhanger that opens an epic Nordic quest (Part 2). Exciting, a cliffhanger at the end of every chapter, child friendly, in the spirit of Cressida Cowell's dragon and wizard books (funny narrator, footnotes, wild Viking names, an underdog hero, dragons with attitude, friendship over fighting). Everything is original: no characters, places or lines from her books.

### Rules (so the story never adds pressure)
- A chapter opens after about every 4 practised days (tune after seeing the real pace), never faster than one a day. Wrong answers, slow answers and missed days never block or undo it.
- Each child reads their own copy and has a saved Clue Book. Clues either child finds are pinned to a shared Case Board in the family record, as with the builds and gifts. Three chapters (3, 6, 9) have a shared finale that needs a clue from each child.
- Maths in a quest comes from skills that child already has secure (a little stretch at most), with the counting blocks always available, unlimited tries, and hints that never cost anything. No timers, no "failed" screen.
- Reading: short pages (about 60 words), large text, and an optional read-aloud button using the iPad's built-in voice (to test on Safari first).
- Gentle peril only. Nobody is hurt, the villain can be won round, the fears of Daddy, Mummy and Uncle Andy stay funny.
- Each chapter = opening page (the narrator) + 2 or 3 quest steps using things already in the game (dig, hide and seek, fishing, shared builds, the islands) + a clue puzzle + a cliffhanger page.

### Voice and cast
- **Narrator: Old Knut the Unreliable**, who tells the tale from his Book of Tall Tales, keeps correcting himself in footnotes ("*There were NOT forty geese. There were four. Possibly five.*") and breaks off at the exciting bit.
- **The child** is the island's new Detective, with their dragon as sidekick. Knut's Rules of Detecting appear as short lists ("Rule 1: Never trust a dog wearing a tiny hat").
- **Existing cast**: Crumpet (prime suspect, criminal mastermind), Uncle Andy (gives alibis without noticing), Daddy (tea, biscuits, scared of cows), Mummy (tiramisu, cheese, scared of deer, round door handles), Millie, the four hens.
- **New**: Grimble the gull, a gossiping witness who gets every detail slightly wrong but always the last one right; Vorgrim the Frostwyrm, asleep under Snowcap Isle (seen only at the end of Part 1).
- Calling card at every crime: a tiny paw print, a bite-sized bow, and a warm, humming orange stone swapped in for what was taken.

### Part 1: ten chapters (the caper)
Secret behind it all: the "crimes" are Crumpet quietly collecting the six pieces of the **Ember Crown**, which were hidden around the islands long ago. He is not stealing for himself. He is keeping them safe from the Frostwyrm waking, and he needs kind Uncle Andy (and a boat) to do it.
| Ch | Title (working) | What happens | Quest uses | Cliffhanger |
|---|---|---|---|---|
| 1 | The Biscuit Tin Is Empty | Daddy's secret biscuit stash has vanished. Crumb trail, paw prints, a warm orange stone in the sand. | Hide-and-seek style clues, digging | The trail ends at the jetty, where a boat is missing and the lighthouse lamp has switched itself on, pointing at the sea. |
| 2 | Suspect Number One | Everyone blames cows, deer or geese. Uncle Andy swears Crumpet was in bed all night. Grimble the gull saw "a small furry thing in a hat". | Counting clues, comparing quantities | Uncle Andy's alibi photo shows Crumpet in bed, but the bed is a pillow wearing a tiny hat. |
| 3 | The Cheese Cellar Job (shared finale) | Mummy's tiramisu and cheese go next. One child finds the trail, the other the lock. Together they open the cellar. | Number-door puzzle, both children's clues | The cellar is empty except for a note: "Thank you for the cheese. Do not follow me." Signed with a paw print. |
| 4 | Following Footprints | The paw prints lead across the island to a place no one has looked before. | Digging, mapping, simple routes | A tunnel under the lighthouse, and from inside it, the sound of a very small dog humming a sea shanty. |
| 5 | The Secret Lair | Crumpet's lair: maps, a tiny desk, shelves of labelled stones. He is gone, but his plan is on the table. | Sorting and patterns | The map shows six stones. Four are crossed out. Two have a snowflake beside them. |
| 6 | The Longship Sails (shared finale) | The mended longship (shared build) is needed to chase him. Uncle Andy is "only coming to carry the picnic". | Longship build, fishing, number line voyage | Halfway across, fog rolls in and a lantern ahead goes out, one light at a time. |
| 7 | Snowcap Mystery | Snowcap Isle's penguin keeper has seen "a dog in a scarf". The stones are warm because something under the mountain is cold. | Island resident quest, counting in steps | Footprints in the snow stop at a door nobody built. |
| 8 | Crumpet Confesses (nearly) | Cornered at last. Crumpet makes his case: he is not the thief, he is the guard. Uncle Andy faints from the cuteness of it. | Logic clues, who-said-what | Crumpet whispers "It is already waking" and the ground hums. |
| 9 | Five Stones and a Problem (shared finale) | The children bring their clues together to find the sixth stone, hidden in plain sight in Daddy's tea caddy. | Both children's clues, a gentle two-step puzzle | Six stones join into a crown-shaped key and the sea turns white. |
| 10 | The Mountain Opens One Eye | The crown-key hums and Snowcap's mountain cracks. A huge, sleepy, icy-blue eye looks out. | A short celebration quest and a feast | The eye blinks, a voice booms "WHO HAS WOKEN ME?", and the book closes on the narrator's line: "To be continued. Probably. Knut needs a lie-down." |

### Part 2: the epic quest (outline only, to write after Part 1)
"The Ember Crown": Vorgrim the Frostwyrm is not a monster, only the loneliest dragon in the world, and the crown is what keeps the long winter away. The children, Crumpet (now a reluctant ally and still a mastermind) and Uncle Andy travel through the four other islands to learn the crown's three rules and win back its lost warmth. Plan: about 12 chapters, one island trial per two chapters (Sunstone Cove, Cinder Peak, the Village Green, Snowcap), each trial tied to the maths that island teaches. It ends with a feast on the home island. Villain won over by friendship, not defeated.

### Delivery plan and effort (decide at the next weekly update)
- Framework (Story book screen, Clue Book, Case Board, chapter unlock rule, read-aloud test): one update.
- Writing and quests: about 2 or 3 chapters per update. Chapters 1 to 3 first, so the first shared finale (ch 3) lands early.
- Update 4 (28 Nov) is already heavy (garden and farm, Snowcap Isle, residents). Options for the story's start: (a) framework plus chapters 1 and 2 in Update 4 and push garden and farm back a week; (b) keep Update 4 as is and start the story in Update 5. Richard to choose.

## Story status (22 Nov, version 2.3.0, special update)
- Built: the Story button (bottom right of the island, pulses until first opened), Old Knut's Book of Tall Tales, the Clue Book, and Chapter 1 "The Biscuit Tin Is Empty" (opens straight away). Chapter 1 is a trail of four spots on the home island (empty tin, crumb trail, paw prints, warm stone), each marked by a bouncing "!" when it is next. Three small clue puzzles (add, subtract, number pattern) pitched by how much the child has practised, multiple choice with counters, unlimited tries, no penalty. Finishing gives 4 clues in the Clue Book and 6 embers, then the cliffhanger.
- Story progress is saved per child (own save slot). Chapter 2 opens after 4 more practised days once it is written; not yet built.
- Not yet built: shared Case Board (first needed for chapter 3), read-aloud button, chapters 2 onwards.
- Update 4 (28 Nov) keeps its scope (garden and farm, Snowcap Isle, residents) and adds Chapter 2.


## Builder's Yard (requested by Ruan 24 Nov; Update 5, 5 Dec)
Ruan's idea: earn building materials such as wood and bricks, then design and build your own buildings, boats and forts (and walls). Merryn gets the same feature, and the two should be able to see and share what they make. Agreed 24 Nov: design-first (not collecting), both children, sharing, Update 5.

STATUS (3 Dec): BUILT as v2.6.0, waiting for Richard's Go. Decision: the yard is its own island on the Map ("Builder's Yard"), not part of the home island, because the home island has no flat 6x4 clear area and a build there could block paths. CHANGED 3 Dec (Richard): materials are BOUGHT WITH EMBERS at the crate so building rewards maths practice (bundles: 4 planks 2 embers, 2 stone 2, 3 straw 2, 2 rope 2, 2 cloth 2; stock cap 60; small free starter stock; no free daily delivery). Rope/straw/cloth are not tied to hens or the garden yet. 12 starter pieces, drag-paint, undo (30 strokes), "Put everything back" with confirm, name chips, "Show my build to the family", Gallery board with 4 stickers and "Build this too" (builds as much as materials allow). Test pages are pinned to 15 Nov because the December Christmas message blocks the older tests.

### Materials
- DECISION 3 Dec: bought with embers (this replaces the earlier earned-not-bought idea). Original idea, for reference: earned by playing, so building never competes with feeding the dragon: planks (wood piles / chopping), stone and clay bricks (digging), straw and rope (hens and the garden once it arrives), cloth for sails (a small daily gift). A daily cap per material so nothing runs away. Practised-day bonus; no timers, no penalty for missed days.
- One shared "materials stock" per child, also used by the orders board and storehouse in Update 6 so the two systems are one economy.

### The build area
- A fenced Builder's Yard on the home island (own tile area), away from paths, quest spots and Millie's hiding places. Nothing in the yard can block the way anywhere.
- "Build" button opens a build screen: a grid of the yard, a piece tray, tap to place, tap to remove (with undo, and nothing deleted without a clear "Put it back in your stock"). Pieces snap to tiles.
- Starter kit (about 12 pieces): wooden wall, stone wall, gate, door, window, floor, roof, tower top, fence, mast, sail, hull. Enough to make a house, a fort with towers and a gate, or a small boat. More pieces arrive in later updates.
- A piece costs materials; pulling it down returns everything. Saved per child.

### Sharing
- "Show my build": publishes a small snapshot (just piece types and positions, a few KB) to the shared family record, with a name the child types or picks from a list (to keep it simple on a touchscreen). The other child sees it in a Gallery (browse Ruan's Fort, Merryn's Castle), and can visit it as a view-only picture on their island's gallery board.
- "Build this too": copies a shared design into their own yard if they have the materials. They can change it freely; the original stays untouched.
- Nobody can edit the other's build. Kind reactions only (a small set of stickers), no comments.

### Maths (optional, never a gate)
- Piece costs are small numbers with counters. A quick "Do I have enough?" check (have 9 planks, a wall needs 4, how many walls?) with the counting blocks always available. The yard also feeds the Build-a-den challenge later.

### Risks and decisions
- Touch accuracy: big tap targets, generous snapping, undo and a confirm on mass-clear.
- Storage: designs capped at a size limit per child; snapshot sizes kept tiny.
- Build effort: roughly one full update; keep the starter kit small and do not add more pieces until it has been played.
- Chapter 3 of the story (shared finale, needs the Case Board) also lands in this window; to decide next Friday whether it goes in Update 5 or a small mid-week update.

## New characters: Murphy and Nanna (requested 3 Dec)
Murphy: a brown greyhound, Ruan and Merryn's best friend, lives with Nanna. Steals dog treats, blames a cat that "breaks in" to frame him, and Ruan and Merryn back him up. Loves sausages the children sneak to him. Sometimes does horrendous farts, shown as green gas clouds around him, with some kind of interaction.
Nanna: their grandmother, lives with Murphy. Very kind, gives treats, thinks the children are wonderful so believes their cover stories for Murphy. Knits and makes marmalade. Makes huge amounts of marmalade and sells it to everyone like illicit goods ("psst, jar of the good stuff?").

STATUS (3 Dec): BUILT as v2.6.1, waiting for Richard's Go. Chosen: mini update the same day; fart clouds are fanned away by tapping Murphy ('Fan the cloud away'), and the dragon reacts, then Nanna blames the cat. Both live on the Village Green beside a marmalade suitcase (Nanna's cottage is not built; the suitcase stands in for it). Quests: three problems each, 10 embers (Nanna also gives 2 honey buns, Murphy 2 fish).

Plan (same pattern as the Snowcap cast in cast.js: each character has an island, a spot, a "!" marker, a short chat and one maths puzzle, and finishes cleanly):
- Nanna: puzzles built on jars, boxes and knitting rows (equal groups, arrays, adding and subtracting). Marmalade pitch in a whispering, shifty voice. Gives a small treat (embers) for finishing her puzzle. Later: marmalade as a good for the orders board (Update 6).
- Murphy: a treat-count puzzle ("there were 12 treats, 5 are missing, how many did the cat take?") with the cat alibi as the story. Sausage sneaking is a gentle puzzle, not a timed or scored one.
- Fart clouds: sprite of a green cloud that drifts around Murphy now and then, with a small sound. Interaction options are in the open questions below.
- Where they live: Nanna's cottage with Murphy on an island of their own or on the Village Green (to decide when built; the cast code needs a free spot with clear paths, checked by the reachability script).
- Rules: calm, no timers, no penalty. The story chapters never depend on them.

Possible later: a cottage for Nanna, marmalade as a good on the orders board (Update 6), Murphy joining the hide and seek.

## Story scenes played out on the islands (requested 3 Dec)
Richard's idea: once a chapter has been read, its characters act the scene out on the island itself, at the spots where the puzzles happened. They walk to their places and the child watches or joins in. Aim: give the children something to DO with the story. Not wanted: an "Act it out" button or a separate stage screen.
Plan:
- Chapters 1 and 2 first (written and tested). Chapter 3 is written with its scene from the start, after the number-door.
- A finished chapter's spots become "scene spots": the characters (Daddy, Uncle Andy, Crumpet, Millie, Grimble and so on, sprites we already have) walk between the puzzle spots in order, and stop to speak a line at each.
- Joining in must be an action, never just watching (options to settle with Richard: take a part, carry or fetch, tap-to-cue, a replay of the puzzle).
- Calm rules: no timers, no failure, the child can walk away at any moment and the scene pauses.
- Cost: a short script per chapter (who walks where, who says what), plus a small walker engine shared by all chapters.
- DECIDED 3 Dec: join-in actions alternate chapter by chapter between "fetch and carry" (a character asks for a story prop, the child finds it on the island and brings it over) and "replay the puzzle" (the character re-asks the original problem for fresh embers). Chapter 1 = fetch and carry, chapter 2 = replay the puzzle, chapter 3 = fetch and carry, and so on. Take-a-part and watch-only are not wanted.
- DECIDED 3 Dec: build as a mini update next week, working name 5c, about Mon 7 Dec, so it lands before mini update 6a (Wed 9 Dec) and Update 6 (Fri 11 Dec). Chapters 1 and 2 only.
- STATUS (3 Dec): BUILT early as v2.6.2, waiting for Richard's Go. A gold star appears where each finished chapter began. Tap it to start the scene. Characters walk between the puzzle spots; the child follows and taps the one with the bouncing ! to continue. Chapter 1 (fetch and carry): Daddy asks for his tin lid, Uncle Andy for his sock; Crumpet runs the trail to the stone. 6 embers. Chapter 2 (replay the puzzle): Grimble, Daddy at the cows, Uncle Andy at the feathers and photo board each re-ask the clue's problem with fresh numbers; Crumpet slips away. 8 embers. Embers pay once a day per scene. Leaving the island ends a scene. Scripts live in scene.js (SCENES): chapter 3 needs its own script.

## Trial Hall: preparing Ruan for the Abingdon / Quest assessment on 9 Jan 2027 (requested and agreed 6 Dec, Ruan only)
Why: Ruan sits the Quest computer-based assessment on Sat 9 Jan 2027. Quest is 105 min with six sections: English 30 (fixed), Verbal Reasoning 10 (adaptive), Maths 20 (adaptive), Non-Verbal Reasoning 10 (adaptive), Puzzles and Problem Solving 15 (fixed), Creative Comprehension 20 (fixed); largely multiple choice, no typing. Aim: familiarity with every question style and calm confidence, not drilling or scores. The likely risk is freezing in an unfamiliar format, not missing content.

DECISIONS 6 Dec (Richard): ship twice a week; allowance raised to 35 minutes for Ruan; ideas 1 to 5 in; Nordic "Trial Hall"; Update 6 contents move to after 9 Jan; building (Builder's Yard) opens only after the daily practice AND the daily Trial Hall.

### How it works
- A second session after the arithmetic practice is counted. About 12 minutes, 8 questions, one section a day. Ruan only (Merryn keeps practice only).
- A–E buttons plus Next, Back and a flag, laid out like the real screen. Multi-select ("choose two", "choose all"). All questions original; the sample booklets only inform the styles.
- Rhythm: Mon Maths, Tue English, Wed Verbal and Non-Verbal (five each), Thu Puzzles, Fri Creative Comprehension, Sat mixed mini-sitting, Sun off. Sunday counts as done for the building gate.
- Embers for finishing, not for correct answers. Never shows scores to Ruan. Grown-ups tab gets a weekly readiness report (accuracy, parked questions, long first pauses).
- Reuses the Stretch routine ("Read it. Name the type. Do one small step.") and Park it.

### Ideas built
1. "Hard means you're winning": the dragon says so from day one; the early sessions include a few deliberately hard questions.
2. Name the type first: tap "What kind is this?" before answering.
3. Distractor detective: after a wrong answer, show why that option tempts.
4. Creative Comprehension sources set on the island (map with grid references, Nanna's marmalade price list, Grimble's diary).
5. Fog-clearing map: each question type is a patch of fog that clears with practice.
Not now: Ruan sets a trap question (idea 6), laptop rehearsal (idea 7, Richard to do by hand with the free taster).

### Pressure ladder
Wk 1 (7-13 Dec) none, hints on. Wk 2 (14-20) optional quiet count-up clock. Wk 3 (21-27, Christmas) none, about 3 sessions. Wk 4 (28 Dec-3 Jan) section-length sittings with a gentle clock, the free Abingdon taster with Richard. Wk 5 (4-9 Jan) two half-mocks, then very light 7 and 8 Jan.

### Feedback from Ruan and Merryn, Sat 12 Dec (decisions with Richard)
- Dragon skills not saving (Merryn): not reproduced from the code (training progress is saved at the end of each full daily practice, one practice day per tick; Fire 3 days, Digging 4, Swift wings 5). Drop 3 adds a Grown-ups "Save check" per player (storage working, last saved, each dragon skill with days done) so Richard can send a screenshot. Waiting for which skills, where she saw them and what was missing.
- Build-time lantern (Ruan only for now, agreed): practice plus Trial Hall earn 10 minutes of building. A lantern burns down while he builds (editor and Yard). A short extra practice relights it for 5 more minutes. Never removes access to the rest of the game, never loses a build, numbers adjustable in Grown-ups, per-player switch so Merryn can be added later. Drop 3 (Wed 16 Dec).
- Rotating pieces (doors, walls, windows, gates, fences, roofs, furniture face front, back, left or right): Drop 3.
- Roofs you can see through (roof fades to a see-through outline when the character is under or behind it, plus a "lift the roof" button in the editor): Drop 4 (Sat 19 Dec).
- More things to buy for inside buildings (furniture, rugs, lamps, beds, Norse items such as a hearth, bench and weapon rack): Drop 4, a first set of about 12, more later.
- Brawl mode for Merryn: a gentle Dragon Ball game (two dragons, a ball, a goal, maths questions to power each kick; no fighting). After 9 Jan unless Richard moves it sooner.

### Builder's Update (standalone, requested by Richard Sat 12 Dec; v2.9.0, built the same day, waits for Go; extended the same day to include every idea from the first plan)
Aim: make building as engaging as possible so Ruan willingly repeats practice, by putting what the research says matters (autonomy, competence, other people, maths inside the building itself) into the building mode. The research notes are in the chat of 12 Dec; the key findings: freedom first with goals layered on top (Minecraft, Dragon Quest Builders), consequences and sharing (Space Engineers), the feel of placing a piece (LEGO, Townscaper), maths built into the core mechanic works better than maths as a toll, and avoid random rewards, streak-loss penalties and score counters on building.
Built today:
1. Town island ("Your Town"): a new island on the Map where finished buildings stand. A building is first built in the Yard plot (inside), then "Raised" and placed in the town like Age of Empires: a small outside picture follows the finger (or arrows), green where it fits and red where it does not, tap Place. The outside picture is made from his own build (walls, roof, door), so there is no second set of art.
2. Many buildings: after placing, the Yard plot is empty and he can start another. Up to 12 buildings. His current build stays in the plot until he places it.
3. Walk in, like Pokemon: walk to a building in the town and tap it to go inside. The inside is his own plan with him walking in it. Walk back onto the door to go out. A sign inside lets him change that building, show it to the family, or take it down (all materials come back).
4. Sizes: hut (8x6, quick, fits one sitting), house (12x8) and great hall (24x12, the current plot). Chosen when starting a build. A building needs a door before it can be placed.
5. The feel of placing: a click sound for every piece, a small settle animation, undo kept, a pop and dust when a building is placed, house-warming the first time he walks in. Name your build by typing or the old name chips.
6. Builder rank from the number of buildings placed (Apprentice, Builder, Mason, Master builder, Town planner, Jarl's builder) and a Town Book listing every building with its date ("your yard over time").
7. Surveyor questions: after placing, two optional questions from his own building (area of the floor, the fence all the way round, planks for his windows, total pieces, free tiles on the plot). A "Show me how" button gives the working first, there is no penalty, and no embers (the maths is the building, not a toll). Counts are kept for the Grown-ups report later.
8. Lights at the door at night.
9. Land that grows with practice: the town starts as a meadow (6 buildings), grows to the wide meadow (9) after 5 practice days and the whole island (12) after 12. Misty land shows what is still to come. This is the practice-earns-capability link.
10. What a building is for: Home, Dragon stable (2 days), Workshop (5), Farm store (8), Little school (12). Each puts a prop inside and shows in its name outside. Practice days open the later ones.
11. Who lives there: Ember, Daddy, Uncle Andy, Nanna, Crumpet or Murphy can move into a building. They stand inside, tell you something when tapped, and wait by the door outside.
12. Merryn (or anyone) visits: the Town Book has a Visit a town button. Visitors walk inside read-only, and leave a sticker. The owner sees who gave which sticker.
13. Challenges the children set each other (8 kinds, such as 3 windows, a boat, 60 pieces, storm-proof). Any building in the other child's town can complete one, and both see the result.
14. Storm test: wind blows through gaps and shows the wet floor squares in blue with a small subtraction (floor squares minus wet). Fix and test again for a storm-proof badge.
15. Real LEGO challenge each week: twelve prompts in rotation with maths built in (count, area, compare), a We built it button and a count of weeks done.
16. Grown-up sticker: in Grown-ups, Progress, leave a sticker and a short note on any building. The note is read out the next time the child walks in.
Still later: more purposes with real effects (a stable that lets the dragon fly from it), a second plot, techniques such as arches and two storeys, blueprint sharing.
To ask Ruan: the best thing he has built, what annoys him about building, what he wishes he could build, what he would build for Merryn or Nanna, and whether he wants more buildings or one perfect one.

### Drops (twice a week; each waits for Richard's Go)
- Drop 1 (v2.7.0): SHIPPED Sun 6 Dec (Richard's Go). Trial Hall engine and room, Maths, building gate, allowance 35, Ideas 1 to 3. Ten maths families, 12,000 answer keys independently checked.
- Drop 2 (v2.8.0): BUILT 11 Dec, waiting for Richard's Go. Verbal Reasoning on Wednesdays (compound words, same meaning, opposite meaning, odd one out, who is it, secret code; 12,000 questions checked) and in the Saturday mixed sitting; Builder's Yard polish (neighbour-joined walls, roofs, hulls, sails, towers, floors; plot 24x12 on a bigger island, saved builds stay valid); mini update 6a (stretch rungs N4 multiplying with negatives and squares, N5 longer negative sums, B1 times before adding, B2 brackets, B3 BIDMAS with negatives; "This week at school" setting in Grown-ups, also leans the Trial Hall Maths day); two-step door (three lamps in the Today pill, Yard sign glows), daily commission and tomorrow teaser after the Trial Hall (also shown in the Build screen), Norse pieces earned per section (rune stone from Maths, shield wall from Verbal; dragon prow and mead hall roof wait for English and Puzzles).
- Builder's Update (standalone, v2.9.0): BUILT Sat 12 Dec, waiting for Richard's Go (see its section above).
- Drop 3 (v2.10.0), SHIPPED Tue 15 Dec; v2.10.1 readability fix (cream boxes had pale text in dark mode: passages, Stretch banners, Materials/Yard messages, piece tray) built, waiting for Go: Trial Hall English day (word meanings, punctuation, choose the right word, types of word multi-select, finding evidence "choose two", reading closely; 6 original passages); mini update 7a fractions rungs F2 to F5 in Stretch (fractions on a line, equal fractions, adding and taking away, different bottoms; week topic "Fractions"); Grown-ups Save check (storage working, last saved, stored copy vs game, dragon skill days); build-time lantern (Ruan only by default, 10 min, relight with 3 stretch questions, max 4 relights, Grown-ups settings); rotating pieces (Turn tool, Faces button, carried to the town and shares).
- Drop 4, Sat 19 Dec: Non-Verbal Reasoning, fog map.
- Drop 5, Wed 23 Dec: Puzzles and Problem Solving. BUILT Fri 18 Dec as v2.16.0 (early), waiting for Go.
- Drop 6, Mon 28 Dec: Creative Comprehension (tabbed sources, island sources), mock-sitting mode.
- 29 Dec to 9 Jan: fixes only.

### Building gate
- Builder's Yard already needs the Map, which needs the practice. New: the Yard also needs today's Trial Hall when one is scheduled (Sunday and any day before Drop 1 is live do not need it). Merryn: practice only. A dragon line explains it kindly; the Grown-ups code can still override (exploreAny).

### Moved to after 9 Jan
Dragon races, orders board and storehouse, island residents on every island, Drop 2 island, number-door, Story Chapter 3, shopkeeper and time strand, build-a-den challenge, sibling riddles: dates reset after 9 Jan. Mini updates 6a (negatives N4/N5, BIDMAS B1 to B3, "This week at school" setting) and 7a (fractions F2 to F5) are KEPT (Richard 6 Dec: his teacher asked for them); they ship alongside the Trial Hall drops, and the Trial Hall Maths day reuses the same question families.

### Open
Whether the adaptive sections allow going back (ask info@questassessments.com). Test device (iPad or laptop) to ask the school. Richard to try the free taster at app.questassessments.com/public/taster/abingdon-school and send screenshots of VR, NVR, Puzzles and Creative Comprehension items.

### Builder's Yard polish (requested by Ruan 6 Dec)
- Pieces look joined up when seen from outside: today every piece is its own tile with a 2 px margin, trapezoid roofs, one bowl per hull piece and a post on every fence tile, so a house looks like separate squares. Plan: draw by neighbours (walls run edge to edge and lose their side bevels, roofs form one ridge, hulls form one long boat, fences share rails, stone courses line up, floors seamless). Saved builds keep working (coordinates unchanged).
- Bigger build area for Ruan: plot is 16x8 at the moment; origin stays top-left so saved builds and gallery copies stay valid. DECIDED 6 Dec: plot becomes 24x12 (from 16x8; origin top-left so saved builds stay valid; island grows to fit; editor scrolls on the iPad). Ships Sat 12 Dec with Drop 2 (Verbal Reasoning).

### What the Quest walkthrough PDF and taster front page showed (6 Dec; third-party files are NOT stored in this public repo)
- Taster front page lists four practice parts only: Maths, Non-Verbal Reasoning, Verbal Reasoning, Puzzles and Problem Solving (no English or Creative Comprehension practice there). The saved page holds no questions; screenshots or a screen recording of each practice are still needed.
- Screen: Quest logo, test name, countdown timer top right (shown as time left) with a settings cog, question text at top, answer buttons labelled A to E in a row, green when selected, Next bottom right. "Click the answer(s)" confirms multi-select.
- Adaptive tests (Maths example "Question 3/15", VR and NVR per Abingdon): question number and a progress bar at the top, no Back button, harder after correct answers and easier after wrong ones, last question button says Finish.
- Non-adaptive tests (English example "Question 1/40"): Back button, a question-number grid to jump to any question, comprehension passage on the left with a "scroll down" label, answers on the right.
- CORRECTION: some questions are free response with a typed answer box ("Write here"), e.g. Maths question 15/15 (shade parallelograms to make 5/8, answer typed). The earlier "no typing" reading was wrong. Trial Hall needs a typed-answer format (numbers and short words).
- Pace if the samples are typical: English 40 questions in 30 min (about 45 s each), Maths 15 in 20 min (about 80 s each).
- English passage sample is a classic text (R M Ballantyne, Under the Waves): include older-style prose in the English passages.
- Vocabulary list (500 words for the 11+, A to Y) will seed English and Verbal Reasoning questions (words only; definitions and sentences written by us). Reading lists are generic Year 3 to 6 lists; Magnus Chase, Mythologica, The Hobbit, How to Be a Viking and Paper Dragons suit Ruan's interests.

### What the live Abingdon 11+ taster showed (6 Dec, walked through in the built-in browser; question types only, no Quest text or images stored)
- 11+ familiarisation test = four parts of 3 questions each: Maths, Non-Verbal Reasoning, Verbal Reasoning, Puzzles and Problem Solving. No timer shown in the taster. A note says the real paper cannot be retaken.
- Maths (adaptive layout, progress bar, Next only): improper fractions with typeset fractions; reading an angle off a protractor picture; a word problem with a trap (individual items vs pairs).
- Non-Verbal Reasoning (adaptive layout, picture option cards, needs scrolling): paper folded and cut then unfolded; which set of 3D blocks builds a shape; which option contains a given shape.
- Verbal Reasoning (adaptive layout, 6 options A to F, choose two): join one word from each bracket to make a new word; two words closest in meaning, one from each group; "which statement must also be true" from three given statements (logical deduction).
- Puzzles and Problem Solving (fixed layout, question left and an interactive area right, "Question n/3" selector with Back and Next at the bottom): drag digits into a column subtraction; drag path tiles to link shapes to their vertex counts without crossing; drag four pictures into frames to try every arrangement under rules, then count the ways.
- CHANGE: 3D blocks and hidden-shape questions are in Non-Verbal Reasoning, so they are back in scope (earlier "skip" reversed). Puzzles needs drag and drop plus a try-it workspace. Drop 4 (NVR) and Drop 5 (Puzzles) grow accordingly.

### Review answers (6 Dec, Richard)
- Baseline: Ruan has Atom Learning through his school; Richard will have him do a Quest-style baseline there and upload the result. A screenshot of the Grown-ups "This week" tab from the iPad is also coming.
- Teacher has sent nothing new (order of teaching, notation, 3-digit multiplication still unanswered).
- Time: 35 minutes a day is a reliable minimum (matches the new allowance).
- Access arrangements and going-back rules: in discussion with Abingdon.
- Device: the school only says "most exams will be computer based".
- Plan: Drop 1 engine and layouts do not depend on the baseline, so they are built first; Maths topic weighting and the coverage map wait for the baseline and the screenshot. Stretch questions to fold into the Trial Hall Maths day (to confirm with Richard when the baseline is in).

### Making building motivate the daily practice and Trial Hall (agreed 6 Dec, Richard)
Aim: building is what Ruan loves most, so make the path to it clear and make building itself worth coming back for, without it ever becoming a punishment or a toll.
1. Two-step door and daily commission (Drop 1 or Drop 2). On the home island, two lights (practice, Trial Hall); the Yard sign glows when both are on, so Ruan sees what opens building. Fixed contract: do both, then build until the sunset. After the Trial Hall the dragon shows a short daily commission brief (for example Murphy's cat-proof kennel, Nanna's marmalade stall, a Viking longhouse) and a teaser for tomorrow's brief. Norse pieces are earned by finishing each subject's day (rune stones, dragon-head prow, shield wall, mead hall roof); these are pieces, not materials, so the ember shop is unchanged.
2. Characters react to builds, plus a sticker from Richard (Wed 16 Dec or Sat 19 Dec). Murphy sleeps in the kennel, Nanna sells marmalade from the stall, Crumpet sits on the roof (reuses the Yard reaction hooks). Grown-ups side lets Richard leave a sticker or short note on Ruan's build. A watch-it-grow replay (one picture a day) is an optional extra.
3. Yule pieces and the Midwinter Feast (before 28 Dec; feast on Fri 8 Jan). Yule pieces (yule log, lanterns, fir trees, snow roof) from 12 Dec to 8 Jan, one earned per week of sessions completed. On Fri 8 Jan the whole island feasts in Ruan's build (Nanna, Murphy, Daddy, Andy, Crumpet), the evening before the assessment.
Safeguards: a Trial Hall session counts only when each question is answered; many answers under 2 seconds trigger a gentle slow replay of those questions and show in the Grown-ups report (Ruan sees no penalty); access is never removed as a punishment (it is "not yet", and it opens every day); embers stay the way to buy materials.
Walk-in mode (go inside the build) was moved earlier on 12 Dec and is part of the Builder's Update.
To ask Ruan: what he would most like to build, and what is missing from the Yard.

- Part 4b addendum (Fri 18 Dec, Richard's feedback): in weekday Trial Hall sittings a wrong answer shows "Not this time" plus "How it works", then the same kind of question comes again with new numbers (up to three tries in all, "You used the method" when the repeat is right). Repeats add to the sitting length so they do not eat the planned questions. Saturday's mixed mock still hides answers until the end by design.

## Part 4c: See-through roofs (v2.14.0, built Fri 18 Dec, waiting for Go)
- Roof and mead-hall-roof pieces that touch fade together as one roof (to about 28%) whenever Ruan, his dragon or another player is standing where the roof would hide them. They fade back when he steps out. Works in the yard, in Your Town rooms and when walking inside a building.
- Editor: "Lift the roof" button hides roof pieces on the plan so you can see and edit inside. Nothing is deleted; the roof comes back on "Put the roof back" or when you pick the roof tool.
- Next: 4d (about 12 furniture items).
- 4c addendum (Fri 18 Dec): Merryn parity. Players with no Trial Hall (Merryn) now have the four Norse pieces (rune stone, shield wall, dragon prow, mead hall roof) from the start, and everyone sees "Today's commission" in the editor. Ruan still earns the pieces through the Trial Hall. The build lantern stays Ruan-only.

## Part 4d: Furniture (v2.15.0, built Fri 18 Dec, waiting for Go)
- Twelve new pieces in the Builder's Yard tray under "Inside: rugs and furniture", for both children: Rug, Bed, Table, Stool, Bench, Chest, Bookshelf, Hearth (stone, glowing fire), Standing lamp (glows), Barrel, Weapon rack, Banner.
- Each piece stands on its own bit of floor so rooms have no holes. Rugs join up into one big rug and walk-over; everything else blocks walking and can be turned (front, right, back, left).
- Counted as floor squares by the storm test (and rain still flows past a bed). The surveyor's "other pieces" counts them. A bed can no longer stop a resident or use-prop from appearing in a room.
- Later: more furniture (second set), and the Quest-style 3D block shapes if time allows.

## Drop 5: Puzzles and Problem Solving (v2.16.0, built Fri 18 Dec, waiting for Go)
- Thursday's Trial Hall is now its own Puzzles and Problem Solving sitting (it used a Maths stand-in before). Finishing it earns the Mead hall roof. Puzzles also join Saturday's mixed sitting.
- Eight original question types, 4 levels each (4,800 generated and independently checked): Fill the column sum (tiles into a missing-digit addition or subtraction), Magic square, Who stands where (clue puzzle with exactly one answer), Join the pairs (corners of shapes, corners/edges of solids), Count the line-ups (a try-it area where he saves line-ups that follow the rule, then chooses the count), Balance scales, Ways to pay (coins), Count the shapes (squares, rectangles).
- Interaction: tap a tile then a box, or drag with a finger or mouse; tap a filled box to take the tile back; Clear all. Check only turns on once every box is filled. Right or wrong feedback and the worked solution, then the same kind again with new numbers (same as the other days).
- Mist Map has a fifth region, Puzzle Peaks (8 patches, 37 in all).
- v2.17.0 (built, waiting for Go): the three items that were left over are now built.
  - Draw the paths (Puzzle Peaks): a grid with pictures (flat shapes, then solids) and numbers. Draw a path from each picture to the number that matches its corners, edges or faces. Paths cannot cross or touch. Drag a finger or tap square by square; tap a path to rub it out. Every puzzle is checked solvable when it is made.
  - Pictures in frames (Puzzle Peaks): 3 or 4 pictures, rules in words, a try-it workspace. The computer saves each new valid line-up, says which rule a wrong one breaks, says if it is a repeat, and keeps count. The total is never shown; the child types it.
  - Build the solid (pieces) and Turn the solid (Shape Shore): 3D cube shapes. Which set of pieces fits together to make this shape (pieces can be turned), and which picture is the same solid turned round (mirror images are wrong). Wrong sets are checked by exact search not to fit.
  - Mist Map now has 41 patches (Shape Shore 9, Puzzle Peaks 10) and a taller layout.
  - Tests: t157 (generators with independent checks), t158 (on-screen: drag, tap, count, dark mode, portrait).
- v2.17.1 (mini update, built, waiting for Go) from Merryn's roof test: roofs in rows now join into one sheet (no gaps between rows); roofs are walked under in the town and inside rooms, and the door now lets you in when the inside is roofed; while the roof is lifted its squares show as dashed squares, and a rug or furniture cannot silently replace a hidden roof square (a message explains). Known limit: a square holds one piece, so furniture under a roof needs a real roof layer (not built; offered).
  - Test: t159.
- v2.18.0 (pushed Sat 19 Dec): multi-storey buildings and a real roof layer, from Merryn's roof test.
  - Tabs above the plan: Ground floor, Floor 2, Floor 3, Roof. Each floor is its own plan; the floor below shows faintly underneath. A piece on an upper floor needs a wall or floor on the floor below; a piece cannot be taken down while something stands on it.
  - Stairs piece (3 planks): walk onto it to go up; the square above becomes the top of the stairs and is kept clear. Walking onto it again goes back down. If there is nowhere to step upstairs, the game offers to go back down.
  - Roof layer: roof pieces only go on the Roof tab, over or right next to a floor or wall. Rooms can be furnished and roofed at once. Older roofs in a build move into the roof layer automatically.
  - From outside each floor stands one storey higher and the roof sits on top. Inside, an upper floor shows only the squares you can stand on, with dark open air elsewhere. Storm test: a square under a roof or an upper floor stays dry.
  - Sharing, gallery copy, take-down and "Put everything back" all handle every floor and the roof. The "Lift the roof" button is gone (no longer needed).
  - Not built: upper floors and roof are not shown on the plot in the Yard island itself (they show in the editor and the town); gallery pictures show the ground floor only.
  - Tests: t160 (floors, rules, stairs both ways, exterior), t161 (older roofs migrate and can be entered); t150 retired.

## v2.19.0: Merryn's Daily Quests: Map, Word and Science (pushed Sun 20 Dec)
- A short daily quest for Merryn on the Mist Map style: 6 questions, about 10 minutes, once a day, no timer. Wrong answer: the answer is explained, then the same kind comes again with new items (up to three tries). Reward: 3 embers. Done once a day after practice; Ruan's Trial Hall is untouched.
- Rotation: Mon and Thu Map Quest (UK Year 2/3 geography), Tue and Fri Word Quest (English vocabulary), Wed and Sat Science Quest (Year 2/3 science), Sunday she chooses. Levels start easy and rise as she does well.
- 20 patches on her own mist map: The Map Isles (8: capitals, the four countries, hills and rivers, seas, continents, oceans, hot and cold places, maps and compass), Word Wharf (4: same meaning, opposites, what does it mean, which word fits), Discovery Dunes (8: plants, animals and us, habitats and food chains, materials, forces and magnets, light and shadows, electricity and sound, Earth and space).
- Gated by player name (Merryn); a Grown-ups switch (Progress tab) turns it on or off for any player. Reached from the school house door and the practice finish screen.
- Tests: t162 (every question family: one right answer, no repeats, explanations; geography checked against independent fact tables and the compass picture), t163 (full session, landscape, portrait, dark), t164 (the weekly rotation and Sunday choice).
- Later ideas: tap a patch to practise that type (Ruan too), English spelling, grammar and short reading, more places and weather.

## v2.20.0: A new story chapter every day, as an island trail (built Wed 23 Dec, waiting for Go)
- Starts Sat 26 Dec. Chapters 3 to 10 (the rest of Part 1, the caper) are written and built as island trails, like chapters 1 and 2: walk to the bouncing ! markers, talk to Daddy, Andy and Crumpet, read the clues, solve a puzzle at each puzzle spot. One chapter opens per practised day, for Ruan and for Merryn (each on their own save).
- New props and cast on Ru and Snowcap Isle: rinds, hatch, shelf, rock, fern, desk, stones, map board, planks, basket, flag, penguin, ice door, caddy, table, ring, eye; Daddy, Andy and Crumpet stand at their spots. Chapters 7, 8, 9 (part) and 10 happen on Snowcap Isle, so the Map takes the child there ("Open the Map and fly there" hint). Snowcap must be open for the child (3 practised days).
- Rewards: ch3 8, ch4 6, ch5 6, ch6 8, ch7 6, ch8 6, ch9 8, ch10 10 embers (58 in all).
- Ruan gets harder puzzles (times tables, two-step sums, growing patterns, logic); Merryn the gentler ones. Same story for both. Shared finales dropped: neither child waits for the other.
- Part 2 (the Ember Crown quest) to write for a second drop by about 2 Jan.
- Not built: acted-out scenes for chapters 3 to 10; read-aloud button. Not tested on a real iPad.
- Tests: t165 (6000 generated puzzles checked against independent sums), t166 (26 Dec start gate), t167 (spot geometry, every chapter played along its trail incl. zone travel, Ruan and Merryn).

## v2.20.1: Uncle Andy has a beard (built Sat 26 Dec, waiting for Go)
- Uncle Andy now has a brown beard on Snowcap Isle and in the story trails (one sprite, cast.js). Cosmetic only; checked by screenshot.

## v2.21.0: five more Non-Verbal Reasoning types, after the school's NVR booklet (built Sat 26 Dec, waiting for Go)
- Richard shared photos of Ruan's school booklet (sections: detective method, sequences, rotations and reflections, relationships and odd ones out, matrices and missing parts, spatial reasoning, then 12 practice questions). Booklet pages are NOT stored in this repo; only the question types are noted here.
- Fit with the real test: Abingdon's Quest NVR is 10 minutes, adaptive (published on the Quest/Abingdon page); the live taster (6 Dec) showed fold-and-punch, 3D block sets and hidden shapes. Not confirmed for the real paper: analogies, codes, two-rule sequences. Standard 11+ NVR types (series, odd one out, matrices, rotation and reflection, nets) are likely to appear in an adaptive test, especially in its early, easier questions.
- Already covered before this drop: odd one out (shape, fill), what comes next (turn, count, fill), 3 by 3 missing square, turn or flip, counting cubes, fold and cut, hidden pattern, build the solid, turn the solid.
- New families (all drawn by code, five options A to E):
  - Analogies (A is to B as C is to ?): shading, size, turn, count, and shading plus size together.
  - What comes next, two rules: count AND shading together; a dot travelling round the corners; two sequences woven together (every second picture).
  - Odd one out by a property: curved against straight sides; odd against even number of sides.
  - Missing square, adding up (and taking away) circle counts across rows.
  - Cube nets: which of five flat shapes folds to a cube. Wrong shapes are real hexominoes that fail to fold (a block of four, five in a row, and so on); the explanation says why.
- The booklet's method (look, name, find, check; number, position, direction, appearance) is used in the hint wording for the new families.
- Mist Map: Shape Shore now has 14 patches (46 in all for Ruan), laid out in five columns.
- Checks: t170 (900 questions per new family, each answer re-derived independently; nets checked by a separate 3D folding method; all 11 cube nets appear and no wrong shape is ever a net). t145 (all picture questions, 14,560) and t148/t149/t156 still pass.
- Not done: codes, jigsaw "missing piece" edge matching, overlay and combine pictures, views of a solid. Add if wanted.

## v2.22.0: four more Non-Verbal Reasoning types, after the school's second booklet (built Sat 26 Dec, waiting for Go)
- Richard shared a second set of booklet photos (Matching 2D and 3D shapes, Matching features, Applying changes). Pages are NOT stored in this repo; only the question types are noted.
- New families (drawn by code, five options A to E):
  - Opposite face on a net: a labelled cube net (all 11 shapes, turned and flipped at random); which face ends up opposite the named one. Wrong answers explain "that face touches it".
  - Which cube can be made from this net: six symbols on the net, five cubes shown corner-on (three faces visible). Wrong cubes show opposite faces together, show a face the net does not have beside the other two, or have the right three faces in the wrong order. Symbols look the same when turned, so only the order matters.
  - Belongs to the group: three pictures share two things (shape, shading or number of small circles) while the third thing changes; pick the picture that keeps both.
  - Analogies, two changes at once: count plus shading, turn plus background, or corner plus shading.
- Not built (judged too hard to draw clearly or unlikely): finding features common to a group of free-form drawings with distractors, the "draw the missing pattern on the net" tasks (free drawing, not a choice), hexagonal and octagonal nets, and cubes with patterns that have a direction (arrows, half-shapes).
- Mist Map: 50 patches for Ruan (Shape Shore now 18). Shape Shore widened to six columns by three rows; Cipher Cove narrowed.
- Checks: t171 (600 questions per new family; cube nets and views re-derived with a separate rotation-matrix fold over all 24 cube orientations; answers re-derived for the rest). t172 (on-screen play and screenshots). t145 (18,720 picture questions), t148 (50 patches), t149, t156 and t170 still pass.

## v2.23.0: measuring progress and adjusting practice (built Sat 26 Dec, waiting for Go)
- Why: Richard asked how to know whether practice is effective and how to correct it. Agreed design: a closed loop (measure, adjust, review weekly), not just a dashboard.
- Found while building: the old per-type totals counted the "same kind again" repeats after a wrong answer as ordinary answers, so they were not first-try figures. The new history counts fresh questions and repeats apart. Old totals in Progress are relabelled; they are not seeded into the new history (they cannot be separated).
- Daily history (S.trial.daily, 70 days): per type fresh tries, right, time, level, repeats; per day slow answers (over 2 min), parked, sittings begun and finished; accuracy by kind of sitting (clock, fixed length, Saturday mock, quests). Most common wrong-answer reasons per type (S.trial.miss).
- Error queue (S.trial.queue): a missed type returns after 1 day, then 3 days, and leaves after two right answers in a row. Done inside the normal sittings (review slots at questions 3, 6 and 9 by default, Grown-ups can set 0 to 4), so no extra time. If nothing is due, a slot goes to the weakest type. The child sees only "This kind came up a few days ago."
- Weakness weighting: in each sitting the type pick is weighted (needs help x3, building x2, new x1.4, strong x0.6). Smart practice can be switched off in Grown-ups > Metrics.
- Verdicts need 8 first tries: strong = 80%+ with an 80% interval above 62%; needs help = under 60% with the interval below 78%; otherwise building. Trend compares the last 7 days with the 7 before (accuracy and level).
- Metrics tab (Grown-ups): summary tiles, needs-help and going-well lists, a map of all types coloured by verdict with tap-for-detail (accuracy range, level, time, repeat success, 14-day bars, common slips, the first step to teach), pace and calm table, accuracy by kind of sitting, checkpoints (calm check-ups plus paper scores added by hand), and the weekly review.
- Weekly review: auto-generated signals with agreed actions (low accuracy, slow but accurate, clock vs untimed gap, unfinished or parked sittings, slow answers, weak repeats, flat three days, strengths), a box for the one change, saved reviews with a before/after result after 7 days, and a dot on the Metrics tab when a review is due (no review for 7 days, or none yet 3 days after measuring starts).
- Test date is a Grown-ups setting (default 9 Jan 2027). Everything stays adult-side.
- Checks: t175 (verdict thresholds, trends, repeats counted apart, queue timing and review placement, weighting at 36% vs 10% by chance), t176 (page with seeded data, tile detail, review save, paper scores, settings, Merryn). t149, t156, t148, t158, t170, t171, t172, t119, t108 still pass.
- Not done: not tested on a real iPad; maths daily practice (the older number-facts engine) is not covered by this page; the metrics start counting from the day this version is installed.

## v2.23.1 (26 Dec): "Where is the kitchen?" fix
- Bug: Daddy and Uncle Andy are drawn from the family-cast sprites, which were only made on demand (Snowcap visits, scenes). On the home isle the story trail never made them, so chapters 3, 6 and 9 started with no Daddy/Andy on screen. Fixed: storySpots() now makes the cast sprites first.
- Wording: chapter 3 said "by the kitchen" (there is no kitchen); now "on the path outside the school house". Chapter 4 "kitchen door" is now "garden gate" / "garden table".
- New: "Take me to the next clue" button on the village screen; walks to the current clue (avoids gate pop-ups); on another isle it says to fly there via the Map.
- Tests: t178 (button reaches every clue), t182 (screenshots every trail spot).

## v2.24.0 (28 Dec): fixed-length sets replace the hidden clock
- Ruan's daily practice and Trial Hall (not the Saturday mock) now run a set number of questions: 10 on Tue 29 Dec, one more each day, up to 20 (reached 8 Jan). Date-based, so it keeps climbing even on a missed day. Progress bar only, no "Question n of N" text.
- No extra questions after a wrong answer: the "same kind again" repeats (Trial Hall) and the "come back to it later" repeat and extra easy question (daily practice) are off for these sets. Wrong answers still feed the error queue and the weekly review in Metrics.
- The hidden clock, bonus batches and 5-to-10-minute climb are gone. Grown-ups, Progress: "Set number of questions" box (Off / On / Ruan only; first-day number 10; top 20).
- Test t183 replaces t143. The old time-based decision of 18 Dec is superseded.
- No question counts anywhere the child sees (Trial Hall start screen, header, home card, Merryn's quest intro): progress bars only. The end-of-sitting summary still shows how many he did. Grown-ups pages still give the numbers. Test t185.

## v2.25.0 (30 Dec): Auntie Crissie
- New character: Auntie Crissie (black hair, Uncle Andy's partner), a dragon-biology scientist, Crumpet fur-carer and Enola Holmes-style detective hunting the master criminal Tepmurc ("Crumpet" backwards). Running joke: she never works it out, and Uncle Andy always steers her away at the key moment.
- NPC on Ru (beside the stream) and on Snowcap Isle (beside Uncle Andy): own talk lines, tip and a three-problem quest (subtraction, groups, doubling), 12 embers, once a day. When a story spot shows her, the ordinary NPC steps aside (no doubles).
- Story: cameo spots with a puzzle and a clue each in Chapter 8 (footprints on the ledge, Andy "steers her away to a snowman"), Chapter 9 (the fluffy hair on the tea caddy) and Chapter 10 (a late guest at the feast, cake slices). Chapters 1 to 7 untouched.
- Tests: t186 (screenshots), t187 (talk and quest), t167 and t178 (story walk) pass.

## v2.26.0 (2 Jan 2027): Drop 6 — Creative Comprehension and mock sitting
- Friday's Trial Hall is now Creative Comprehension: questions with tabbed sources (tap a tab to switch between, say, a price list and an order). Four families: Nanna's stall (prices, totals, change, offers), Grimble's treasure map (grid references, clue walks, which landmark is in a square), the diary and tide table (crossing windows, hours out), and authored two-source sets (poster and note, log and weather warning, leaflet and notes, museum card and visitor guide). "Let us look back" shows all sources at once. New Mist Map region: Source Springs (54 patches in all).
- Mock sitting (Grown-ups, Trial Hall box): a 30-question rehearsal in real-test order: English 6, Verbal Reasoning 4, Maths 6, Non-Verbal Reasoning 4, Puzzles 4, Creative Comprehension 6. Started by a grown-up. No answers or hints until the end, a calm break screen before each section, no parking, no "name the type" chips. Optional 45-minute countdown display (off by default, never enforced). Results kept per section in Grown-ups. Not counted as the day's Trial Hall and awards no embers.
- Grown-ups text updated: fixed-length sets add no extra questions.
- Tests: t190 (3,600 generated CC questions checked independently), t191 (Friday UI and tabs), t192 (full mock sitting), t148/t176 (54 patches).
