import { DEFAULT_ANSWERS } from "../core/decision-ball.js";
import { US_STATES } from "../core/states.js";

export const ROUND46_TOOLS = new Set(["rps", "bracket", "decision", "date", "state", "pair", "draft", "seat"]);

export const STORAGE_NOTE = "Your settings are saved on this device.";
export const PRIVATE_NOTE = "This browser is not saving settings. Use download or copy to keep a result.";

export const ROUND46 = {
  rps: {
    intro: "Play Rock Paper Scissors against the computer, or pass one device to a second player.",
    limit: "Match length is Single round, Best of 3, Best of 5, or Unlimited. The page keeps the last 10 rounds.",
    exampleNames: "Player 1 vs Computer, Best of 3",
    party: "Use this when a group needs a quick starter for a board game, a chore, or who picks the movie. One person can play the computer while everyone watches the score, or two people can share a phone. In two-player mode the first choice stays hidden until the second player has chosen, so the hand-off stays fair. Keep the match short with Best of 3 when people are waiting, or switch to Unlimited when you want a running tally during a longer hangout. The last 10 rounds stay on screen so a disputed throw can be checked without arguing from memory.",
    read: "Each round shows both choices and whether the round was a Player 1 round, a Computer round, or a tie. The score counts only decided rounds. A Best of 3 ends when one side has 2 decided rounds. Ties stay on the history list and the match continues. New match clears the score and the history so the next group starts at 0–0.",
    rules: [
      ["Throw", "Beats", "Loses to"],
      ["Rock", "Scissors", "Paper"],
      ["Paper", "Rock", "Scissors"],
      ["Scissors", "Paper", "Rock"],
    ],
    rulesNote: "The computer picks Rock, Paper, or Scissors with equal chance, 1/3 each. A tie is not a decided round and does not move the score. First to 1 decided round takes a Single round. First to 2 takes Best of 3. First to 3 takes Best of 5. Unlimited never ends on its own.",
    example: {
      before: "Player 1 vs Computer, Best of 3.\nRound 1: Rock vs Scissors\nRound 2: Paper vs Paper\nRound 3: Paper vs Rock",
      after: "Round 1: Player 1 takes it, score 1–0.\nRound 2: Tie, score still 1–0.\nRound 3: Player 1 takes it, score 2–0. Match over.",
    },
    mistakes: "If the second player can see the first choice, switch to 2-player mode so the first throw is hidden during the hand-off. If a Best of 3 seems stuck at 1–0, look for ties: they do not count. If the history looks short, remember that only the last 10 rounds stay visible. New match is the reset; it does not change the match length you already picked. If buttons look idle after a finished match, press New match before the next group plays.",
    how: [
      "Choose 1 player vs Computer or 2 players, then set the match length.",
      "Press Rock, Paper, or Scissors. In 2-player mode, hand the device over after Player 1 chooses.",
      "Read the score, then press New match when the group wants a fresh start.",
    ],
    extra: [
      "A short match is easier to host when the three throw buttons stay large and the score stays next to them. On a phone the buttons sit above the score so a thumb can reach Rock, Paper, or Scissors without covering the result. On a wide screen the controls stay on the left and the score stays on the right. That split keeps the current round readable while someone else is still choosing.",
      "The computer does not watch earlier throws and does not try to counter a pattern. Each computer throw is an independent pick among the three choices. That is why a player can see two Rocks in a row from the computer without the page being stuck. The same independence applies in 2-player mode: the page only compares the two hidden choices after both people have pressed a button.",
      "Hosts sometimes want a single deciding throw and sometimes want a longer set. Single round ends after one decided round. Best of 3 and Best of 5 keep going through ties until one side reaches the needed count. Unlimited is for a table that wants a running score with no automatic stop. Changing the match length starts a clean score so an old Best of 3 cannot leak into a new Unlimited session.",
      "The example on this page is a finished Best of 3 so a first-time visitor can see how a tie is recorded. Round 1 is Rock against Scissors, so Player 1 leads 1–0. Round 2 is Paper against Paper, a tie, and the score stays 1–0. Round 3 is Paper against Rock, so Player 1 reaches 2–0 and the match ends. Load example restores that finished sample. Clear and start over empties the score and waits for the next throw.",
      "If you are projecting the page, keep 2-player mode off unless the device can be turned away between throws. The hidden-choice step exists so the second player cannot copy the first throw. After both throws are in, both names appear together with the round result. That reveal is the only moment the first throw becomes public.",
    ],
    faq: [
      ["Do ties count toward a match?", "No, ties don't count and play continues."],
      ["How many rounds stay on the page?", "The last 10 rounds stay visible. Older rounds drop off the list."],
      ["What does Best of 3 mean here?", "The first player to take 2 decided rounds takes the match. Ties do not add to that count."],
    ],
    prose: {
      partyTitle: "Party and group draw use",
      readTitle: "How to read the result",
      rulesTitle: "Rules and chances",
      mistakesTitle: "Common mistakes and troubleshooting",
    },
  },
  bracket: {
    intro: "Build a single-elimination bracket from a list of names, then tap each match as it finishes.",
    limit: "2 to 64 entrants, one per line, up to 60 characters each. Third-place match starts off.",
    party: "A class tournament, a lunchtime game ladder, or a family board-game night all need a clear path to one remaining name. Paste the roster, choose Random or Manual seed order, then Generate bracket. People with a bye move straight into Round 2, and the page lists those names so nobody thinks they were skipped. As matches finish, tap the advancing name. Undo puts back the last recorded result if someone tapped the wrong side. When a later round already has a result, changing an earlier match warns you which later results will be cleared.",
    read: "Round 1 shows every opening match. A bye line names the person who advances without playing. Later rounds stay as TBD until both sides are known. The champion line fills when the last match has a recorded name. If Third-place match is on, that extra match appears after the semifinal losers are known. Download PDF, Download PNG, and Print all use the bracket currently on screen.",
    rulesNote: "The bracket grows to the smallest power of 2 that can hold every entrant. Byes equal that size minus the number of entrants. Byes are placed so a bye never faces another bye. Without a third-place match, a field of N people needs N − 1 matches to crown a champion. Duplicate names stay as separate entrants and get a numbered suffix.",
    example: {
      before: "Alex\nBlair\nCasey\nDevon\nEmery\nFinley\nSeeding: Manual seed order\nThird-place match: off",
      after: "8-slot bracket, 2 byes, 2 Round-1 matches.\nAlex and Blair advance directly to Round 2.\nCasey vs Finley, Devon vs Emery.\n5 matches to crown a champion.",
    },
    mistakes: "If Generate bracket stays blocked, count the lines: fewer than 2 or more than 64 will not run. A blank line is skipped, not treated as a person. If two people share a name, look for the numbered suffix so you tap the correct entrant. If a later round suddenly says TBD, an earlier result was changed and the later result was cleared on purpose. Undo only reverts the last recorded tap. Print uses the browser print dialog; Download PDF and Download PNG save files made in this browser.",
    how: [
      "Paste one entrant per line, choose Random or Manual seed order, then press Generate bracket.",
      "Tap the advancing name in each finished match. Use Undo if the last tap was wrong.",
      "Press Download PDF, Download PNG, or Print to take the bracket with you.",
    ],
    extra: [
      "A printed bracket is useful when the games happen away from the phone. Download PDF writes a text bracket that opens in a reader. Download PNG writes a picture of the same rounds. Print opens the browser print view with the bracket still readable. All three files are made in the browser. Names are not placed into a share URL unless you later choose a result link and accept the warning that on-screen names would be included.",
      "Manual seed order treats the first line as seed 1, the second line as seed 2, and so on. Random seed order shuffles the same names before those seed numbers are applied. Either way, the bracket size is the next power of 2. Two names make a 2-slot final. Three names make a 4-slot bracket with one bye. Six names make an 8-slot bracket with two byes. The bye lines are listed so a host can announce who waits for Round 2.",
      "Tapping a name records that person as the advancing side and fills the next match. If the next match already had a recorded name, the page names the later matches that will be cleared and waits for confirmation. That warning matters in a live room: changing a quarterfinal after a semifinal was tapped would otherwise leave a stale name in the final. Undo walks back one recorded tap, including a tap that cleared later rounds.",
      "The 6-name example uses Alex, Blair, Casey, Devon, Emery, and Finley in manual order. Seeds 1 and 2, Alex and Blair, receive the byes and appear in Round 2. Round 1 is Casey against Finley and Devon against Emery. The champion needs five recorded matches when the third-place match stays off. Load example restores that roster and those settings. Clear and start over empties the list and the bracket.",
      "Duplicate names are kept because two cousins can share a first name. The second Alex becomes Alex (2) so a tap still points at one entrant. A 65th line is rejected. A 61-character name is rejected. Those limits keep the printed bracket readable and keep each tap target large enough on a phone.",
    ],
    faq: [
      ["What happens if the number of players is not 4, 8, or 16?", "The page automatically adds byes and lists who advances directly."],
      ["How many matches does a 6-person bracket need?", "Five matches crown a champion when the third-place match is off. Two people receive byes."],
      ["Can I change a result after later rounds are filled?", "Yes. The page warns which later results will be cleared, then updates the bracket."],
    ],
  },
  decision: {
    intro: "Ask an optional question, then reveal a random answer from a yes, maybe, and no set.",
    limit: "The question can be 140 characters. Custom mode holds 2 to 20 answers. History keeps the last 10 answers.",
    party: "When a group is stuck between two plans, one person can type the question and press Reveal answer while everyone reads the square window. The question is only a prompt for the people in the room. It does not steer the draw. Yes / Maybe / No uses 20 original answers. Yes / No only uses two answers with equal chance. Custom lets a host write a short list for a classroom or a party prompt. Clear history empties the last-10 list without changing the answer set.",
    read: "The deep-green disc is a flattened circle with a square window in the center. After Reveal answer, the window shows one line from the active set. The history lists the latest answers, newest at the bottom, up to 10. An empty question still produces an answer. Switching modes changes which list is used on the next reveal.",
    rulesNote: "In the default mode there are 20 answers: 10 affirmative, 5 think-again, and 5 negative. Each available answer has the same chance. Yes / No only is 50% Yes and 50% No. Custom mode uses only the lines you type, still with equal chance. The wording of the question never changes those chances.",
    example: {
      before: "Question: Should we try the new cafe?\nMode: Yes / No only",
      after: "The window shows Yes or No.\nHistory grows by 1.\nAn empty question still works the same way.",
    },
    mistakes: "If Reveal answer does nothing, check Custom mode: it needs 2 to 20 lines. A question longer than 140 characters is blocked until you shorten it. History that seems to skip an answer is only keeping the last 10. Clear history does not change the mode. If you expected the question text to force a yes, remember that every available answer is equally likely.",
    how: [
      "Optionally type a question, then choose Yes / Maybe / No, Yes / No only, or Custom.",
      "Press Reveal answer and read the square window.",
      "Press Clear history when the group wants a blank list, or Copy result to keep the line.",
    ],
    extra: [
      "The disc on this page is an original drawing for Pick and Wheel. It is a deep-green flattened circle with a square window, not a toy replica. The window stays blank until Reveal answer is pressed, then it shows one full answer line. Long custom answers wrap inside the square so a phone screen does not spill sideways.",
      "Yes / Maybe / No is the default because some questions are not ready for a hard yes or no. The 10 affirmative lines include Go for it and Yes, with a plan. The 5 think-again lines include Ask again after a break. The 5 negative lines include Choose another option. Each of those 20 lines has the same chance. Yes / No only drops the middle group and uses the two words Yes and No.",
      "Custom mode is for a host who wants a short original list, such as three restaurants or four chore names. The list needs at least 2 lines and at most 20. Each line can be 60 characters. The question box can stay empty. A classroom can skip the question and still use the disc as a prompt picker.",
      "The sample on first load uses the question Should we try the new cafe? in Yes / No only. The window shows Yes or No, and the history count increases by 1. Load example restores that question and mode. Clear and start over empties the question, restores the default 20-answer mode, and clears the window. Clear history only empties the last-10 list.",
      "Because every available answer is equally likely, asking the same question twice can return two different lines. That is expected. The history helps a group see what already appeared without claiming that a later answer is a correction of an earlier one. If the group wants a firm two-way split, switch to Yes / No only before the next reveal.",
    ],
    faq: [
      ["Does the wording of my question change the answer?", "No, every available answer has equal probability."],
      ["Does an empty question still work?", "Yes. The question is optional and does not affect the draw."],
      ["How many answers does the default mode use?", "Twenty original answers: 10 affirmative, 5 think-again, and 5 negative."],
    ],
    more: "The page is meant for a spoken question in a room, not for a hidden profile. Nothing typed here is sent to analytics. The reveal event records only that a reveal happened, plus the tool page and the English site language. History stays in the open page until Clear history or a reload. Settings such as the answer mode can stay on the device, and Reset defaults puts the 20-answer mode back. If private browsing blocks storage, the note beside the tool tells you to copy or download the line you want to keep.",
    answers: DEFAULT_ANSWERS,
  },
  date: {
    intro: "Pick one or more calendar dates between a start date and an end date, including both ends.",
    limit: "Dates use MM/DD/YYYY. You can exclude up to 100 days and draw up to 30 dates at once.",
    party: "A teacher can draw a presentation day, a club can pick a meeting Saturday, and a household can choose a deep-clean date without arguing over the calendar. Set the start and end, leave every weekday on or use Weekdays or Weekends, then Draw dates. Leap days stay in the pool when they fall inside the range. Calendar-day math counts whole dates, so a daylight-saving change does not drop or double a day. The U.S. Naval Observatory notes on time scales are a useful public reference for why a calendar day is counted as a date, not as a 23-hour or 25-hour clock span: https://aa.usno.navy.mil/.",
    read: "The result lists each drawn date as MM/DD/YYYY. If Sort by date is off, the list stays in draw order. If it is on, the same dates appear from earliest to latest. The candidate count above the result tells you how many dates remain after weekday filters and exclusions. An error stays on the page when the end is before the start, when no dates remain, or when you ask for more unique dates than the pool holds.",
    rulesNote: "Both the start date and the end date are included. February 2028 has 29 days, including 02/29/2028. Weekdays are Sunday through Saturday checkboxes. Allow duplicates starts off, so a draw of 3 from a pool of 29 returns 3 distinct dates. Draw count starts at 1 and cannot exceed 30.",
    example: {
      before: "Start 02/01/2028, end 02/29/2028, every weekday on, no exclusions.\nDraw 3, Allow duplicates off.",
      after: "29 candidate dates, including 02/29/2028.\n3 distinct dates from that pool.",
    },
    mistakes: "Typing 2028-02-01 will not parse; use 02/01/2028. If Weekends is on and the range is only Monday to Friday, the candidate count drops to 0 and the page shows an error. Excluding a date outside the range does not change the pool. Asking for 10 unique dates from 4 remaining candidates stops with both numbers named. Sort by date never adds or removes a date; it only reorders the draw.",
    how: [
      "Enter the start and end dates, then keep the weekdays you want or press Weekdays or Weekends.",
      "Set how many dates to draw, then press Draw dates.",
      "Press Copy result or Print if the group needs the list on paper or in a chat.",
    ],
    extra: [
      "The default range is 02/01/2028 through 02/29/2028 because that February is a leap month and makes the inclusive endpoints easy to check. With every weekday selected, the pool holds 29 dates. A draw of 3 with Allow duplicates off returns 3 distinct labels. Load example restores that range and those settings, then shows a sample draw. Clear and start over returns the same defaults and waits for Draw dates.",
      "Weekdays and Weekends are shortcuts, not separate calendars. Weekdays checks Monday through Friday and clears Saturday and Sunday. Weekends does the opposite. You can still tick a single day, such as only Tuesday, when a club meets once a week. The candidate count updates from those boxes so a host can see the pool before drawing.",
      "Excluded dates are typed as MM/DD/YYYY, one per line, up to 100. A holiday, a travel day, or a blackout date can sit in that box. An excluded date that falls outside the start-end range is ignored. An excluded date inside the range is removed even if its weekday is still checked. If exclusions and weekday filters remove every day, the page says that no dates are left.",
      "Allow duplicates starts off because most draws want different days. Turn it on when the same date may be assigned to more than one task. Sort by date starts off so the first drawn date stays first. Turn it on when the list will be read as a calendar. Neither switch changes which dates were eligible.",
      "Date math on this page counts calendar stamps in UTC so a local daylight-saving jump cannot skip 02/29/2028 or count 03/01 twice. The public U.S. Naval Observatory site is a clear reference for calendar dates and time scales. The page itself only needs the civil date the user typed, written in U.S. month/day/year order.",
    ],
    faq: [
      ["Are the start and end dates included?", "Yes, both endpoints are included."],
      ["Does February 2028 include the 29th?", "Yes. 02/01/2028 through 02/29/2028 is 29 candidate dates when every weekday stays on."],
      ["What if I exclude every remaining day?", "The page shows that no dates are left and does not invent a date."],
    ],
    more: "A random date is a calendar pick, not a reminder service. The page does not add the date to a calendar app and does not send the range to a server. Hosts who need a printed slip can use Print after the draw. Hosts who need the same range tomorrow can leave the settings on the device. Reset defaults restores 02/01/2028 through 02/29/2028, every weekday, a draw of 1 in the live tool after a reset, and the two switches off. The first-load example uses a draw of 3 so the Before and After sample can show three distinct leap-month dates, including a possible 02/29/2028.",
  },
  state: {
    intro: "Draw one or more U.S. states, with region filters and an optional Washington, D.C. checkbox.",
    limit: "The default pool is the 50 states. Draw again avoids repeats until the current round is empty.",
    party: "A geography review, a travel-theme party, or a classroom warm-up can draw a state and ask the group to name the capital or a neighboring state. Leave all four Census regions on, or keep only Northeast, Midwest, South, or West. Uncheck a state to keep it out of the pool. Draw again continues the round without repeating a state until the pool is empty, then the page asks you to start a new round. The Census Bureau region map is the public source for the four regions used here: https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf.",
    read: "Each result shows the state name, the 2-letter abbreviation, and the Census region. A draw of 2 from Maine, Vermont, and New Hampshire returns 2 distinct names, and each of those three has a 1/3 chance on the first draw. Territories are not in the list. Washington, D.C. appears only when Include Washington, D.C. is checked.",
    rulesNote: "The 50 states are grouped by the four Census regions. Include Washington, D.C. starts off. Draw count starts at 1. Repeats stay off unless you turn Allow repeats on. When no-repeat mode empties the remaining pool, start a new round before drawing again.",
    example: {
      before: "Keep only Maine, Vermont, and New Hampshire.\nDraw 2, repeats off.",
      after: "2 distinct states from those 3.\nEach of the 3 has a 1/3 chance on the first draw.",
    },
    mistakes: "If the result list is empty, check that at least one region is on and that you have not excluded every remaining state. D.C. will not appear until the checkbox is on. Asking for more unique states than the remaining pool stops with a note to start a new round. Territories such as Puerto Rico are outside this 50-state list on purpose.",
    how: [
      "Leave all 50 states on, or filter by region and uncheck any state you want to skip.",
      "Set how many to draw, then press Draw states.",
      "Press Draw again for the next unused state, or start a new round when the pool is empty.",
    ],
    extra: [
      "The table below lists every default state with its abbreviation and Census region. Northeast holds Connecticut, Maine, Massachusetts, New Hampshire, Rhode Island, Vermont, New Jersey, New York, and Pennsylvania. Midwest holds Illinois, Indiana, Michigan, Ohio, Wisconsin, Iowa, Kansas, Minnesota, Missouri, Nebraska, North Dakota, and South Dakota. South holds Delaware, Florida, Georgia, Maryland, North Carolina, South Carolina, Virginia, West Virginia, Alabama, Kentucky, Mississippi, Tennessee, Arkansas, Louisiana, Oklahoma, and Texas. West holds Arizona, Colorado, Idaho, Montana, Nevada, New Mexico, Utah, Wyoming, Alaska, California, Hawaii, Oregon, and Washington.",
      "Region filters can be combined. A host can keep South and West, or keep only Midwest. Unchecking a single state is useful when that state was already used in an earlier activity. The remaining count is shown before the draw so a request for 5 unique states cannot silently shrink to 3.",
      "The sample keeps Maine, Vermont, and New Hampshire and draws 2. The result is 2 distinct names from that trio, and the first draw gives each of the three a 1/3 chance. Load example restores those three states. Clear and start over returns the full 50-state pool with D.C. left off.",
      "Draw again is the control for a round of unique states. After Maine appears, Maine stays out until the round ends or Allow repeats is turned on. When the last remaining state has been drawn, the page asks you to start a new round. That prompt prevents a silent repeat that would look like a no-repeat draw.",
      "Washington, D.C. is listed with the South region when the checkbox is on, matching the Census region grouping used for the surrounding states. It is not a 51st state on this page. Territories stay out of the list so a 50-state classroom activity does not suddenly include a territory the lesson did not cover.",
    ],
    faq: [
      ["Is Washington, D.C. included?", "By default only the 50 states are included; check the box to include D.C."],
      ["Are territories included?", "No. The default list is the 50 states only."],
      ["What does Draw again do?", "It draws from the states still unused in the current round, unless you allow repeats."],
    ],
    more: "Each drawn state is shown with its full name so a printed list does not depend on abbreviations alone. The abbreviation and region sit beside the name for a quick check. A geography game can ask for the region after the name appears. A travel game can keep only West and draw three states for a weekend plan. Because the default pool is 50, a no-repeat round can last a long time before the new-round prompt appears. Reset defaults restores all 50 states, all four regions, D.C. off, a draw of 1, and repeats off. The Census PDF linked above is the public map for those four regions.",
    table: US_STATES,
  },
  pair: {
    intro: "Split a name list into random pairs for a class activity, a rehearsal, or a party game.",
    limit: "2 to 100 names, one per line, up to 60 characters each. You can lock up to 10 pairs.",
    party: "Pair work goes faster when the list is already split. Paste the roster, decide what to do with an odd leftover, and press Generate pairs. The default leftover rule makes one group of 3 so nobody is left watching. Leave one person solo is there when a trio would not fit the activity. Lock a pair when two people must stay together, such as a new student and a helper. If one name is locked into two pairs, the page flags the conflict instead of guessing.",
    read: "Each pair is two names. A trio is three names. A solo line appears only when you chose to leave one person out of a pair. Remix pairs draws a new grouping with the same list and locks. Duplicate names stay in the list and receive a numbered suffix so two people named Sam remain distinct.",
    rulesNote: "An even list becomes pairs only. An odd list becomes pairs plus one trio by default, or pairs plus one solo if you choose that option. Locks are applied first. The remaining names are shuffled into pairs. Copy and Print use the grouping on screen.",
    example: {
      before: "Ana\nBen\nCleo\nDan\nEva\nFinn\nGus\nOdd count: Make one group of 3",
      after: "2 pairs + 1 trio = 7 people, none missing.",
    },
    mistakes: "A list of 1 name cannot form a pair. A lock that uses a name missing from the roster is rejected. Two lock lines that share a person are flagged. If you expected every group to be a pair with 7 people, switch to Leave one person solo or keep the default trio. Remix pairs does not edit the name list.",
    how: [
      "Paste one name per line and choose Make one group of 3 or Leave one person solo.",
      "Add optional lock lines, then press Generate pairs.",
      "Press Remix pairs for a new grouping, or Copy result and Print to share it.",
    ],
    extra: [
      "The 7-name sample uses Ana, Ben, Cleo, Dan, Eva, Finn, and Gus. With the default leftover rule, the page forms 2 pairs and 1 trio, and all 7 people appear once. Load example restores that list. Clear and start over empties the names and the locks. Generate pairs makes the first grouping. Remix pairs keeps the same names and locks, then draws again.",
      "Locks are typed one pair per line, such as Ana + Ben. A lock is useful when two people already share materials or when a new student should sit with a helper. The page applies locks first, then shuffles everyone else. If Ana is locked with Ben on one line and with Cleo on another, both lines are flagged. The draw does not run until the conflict is fixed.",
      "Leave one person solo is the other leftover rule. With 7 names it makes 3 pairs and 1 solo line. That layout fits an activity that cannot absorb a trio. The default remains Make one group of 3 because most group tasks would rather keep everyone working.",
      "Copy result places the grouping in a message with the tool URL at the end. Print uses the browser print view. Names stay on the device. A share link is not filled with the roster unless you later ask for a result link and accept the warning that on-screen names would be included.",
      "A list can hold 100 names. Past that, the page asks you to remove lines. A 61-character name is rejected so a pair line stays readable on a phone. Blank lines are skipped. Two identical names stay as two people, and the second receives a numbered suffix.",
    ],
    faq: [
      ["What happens with an odd number of people?", "By default one trio is formed, or you can choose to leave one person solo."],
      ["How many pairs can I lock?", "Up to 10. A person cannot be locked into two pairs."],
      ["Do duplicate names get merged?", "No. Duplicates stay as separate people and receive a numbered suffix."],
    ],
    more: "Pairing is a one-time shuffle of the current list, not a seating chart and not a team split into large groups. If the activity needs tables of four, Random Team Generator is the closer tool. If the activity needs numbered chairs, Random Seat Generator is the closer tool. This page stays focused on two-person work, with a trio only when the leftover person would otherwise stand alone. Remix pairs is the fast control when the first grouping puts two people together who already worked together yesterday. Locks still hold on a remix, so a required pair does not get broken by accident. Reset defaults restores the 7-name sample, the trio leftover rule, and an empty lock list.",
  },
  draft: {
    intro: "Draw a random draft order, then read every round as a snake or a straight line.",
    limit: "2 to 40 participants, one per line, up to 60 characters. Rounds run from 1 to 20 and start at 3.",
    party: "A fantasy-style draft, a classroom job chart, or a board-game pick order all need a first name and a clear reverse on the way back. Paste the participants, set the round count, and choose Snake or Linear. Lock a person into a slot when the group already agreed on that seat. Draw order asks before it replaces a table that is already on screen. The overall pick numbers run through every round, so pick 8 is easy to find in a 4-person, 3-round snake.",
    read: "The first line is the drawn order. Each round lists names in the order they pick. Snake reverses that order on even rounds. Linear repeats the same order every round. With 4 players A, B, C, D and 3 snake rounds, A picks at 1, 8, and 9. The total pick count is the number of people times the number of rounds.",
    rulesNote: "Snake reverses direction each round. Linear keeps the same order every round. Locked slots must be unique. A second Draw order asks for confirmation before it overwrites the current table. Copy and Print use the table on screen.",
    example: {
      before: "A\nB\nC\nD\nRounds: 3\nOrder: Snake",
      after: "Round 1: A B C D\nRound 2: D C B A\nRound 3: A B C D\n12 picks. A picks at 1, 8, and 9.",
    },
    mistakes: "Two people locked into the same slot will block the draw. A rounds value of 0 or 21 is rejected. If the table did not change, look for the confirmation prompt and accept it. Linear order will look like a repeated first round; that is the setting, not a failed reverse. Duplicate names receive a numbered suffix so locks stay attached to the right person.",
    how: [
      "Paste one participant per line, set Rounds, and choose Snake or Linear.",
      "Lock any agreed slots, then press Draw order and confirm if a table is already showing.",
      "Read the round table and overall pick numbers, then Copy result or Print.",
    ],
    extra: [
      "The sample uses A, B, C, and D with 3 snake rounds and no locks. After a fixed example order of A B C D, Round 1 is A B C D, Round 2 is D C B A, and Round 3 is A B C D. That is 12 picks. A picks at 1, 8, and 9. Load example restores those four names and the snake setting. A live Draw order shuffles the names unless a slot is locked.",
      "Linear order is the setting for a chart that should repeat. Round 2 would then be A B C D again, and A would pick at 1, 5, and 9. The page labels the style above the table so a printed copy still says Snake or Linear. Changing the style after a draw asks you to draw again rather than silently rewriting the old table.",
      "Locks use slot numbers from 1 to the number of participants. If A is locked into slot 1, the other three names shuffle through the remaining slots. If two people claim slot 1, the page names both and does not draw. An empty lock box means that person stays in the shuffle.",
      "A second Draw order asks for confirmation because a live draft may already be reading the first table aloud. Cancel leaves the current table in place. Confirm replaces it. Copy result and Print use whichever table is currently shown.",
      "The participant limit is 40 so the round table stays usable on a phone. Rounds can go to 20 for a long chart, which is 800 picks with 40 people. The page still lists overall pick numbers so a late round does not become a guessing game. Names longer than 60 characters are rejected.",
    ],
    faq: [
      ["What is the difference between snake and linear order?", "Snake reverses direction each round; linear keeps the same order every round."],
      ["How many picks are in a 4-person, 3-round draft?", "12 picks. In snake order, the first name picks at 1, 8, and 9."],
      ["Can I keep someone in a chosen slot?", "Yes. Lock that draft slot before you draw, and do not lock two people into the same slot."],
    ],
    more: "The overall pick number is the running count across rounds. In the 4-person snake sample, pick 5 is D, pick 8 is A, and pick 9 is A again at the start of Round 3. Reading those numbers aloud keeps a live draft honest when two people think they pick next. The table caption names the style and the round count so a screenshot still explains itself. Reset defaults restores 3 rounds, Snake, and an empty lock list. The first-load example uses A, B, C, and D so the pick numbers 1, 8, and 9 can be checked against the After sample.",
  },
  seat: {
    intro: "Assign people to numbered seats, with optional pins, disabled seats, and a rows view.",
    limit: "2 to 100 names, up to 60 characters each. Seat count can go up to 120 and starts equal to the name count.",
    party: "A classroom chart, a recital row, or a dinner table can use numbered seats without writing slips of paper. Paste the names, set the seat count if you have spare chairs, and choose Numbered list or Rows. Pin a person who needs a specific seat, and disable a broken chair so nobody is placed there. Assign seats fills every person into an available seat. Shuffle again draws a new chart. Empty usable seats are labeled Open.",
    read: "Each line shows a seat number and a name, Open, or Disabled. With 8 people, 9 seats, and Seat 5 disabled, 8 seats remain and all 8 people sit. With 8 people and 9 open seats, one seat stays Open. Rows view groups 4 seats on each row. Starting seat number lets a room that begins at 11 keep its real numbers.",
    rulesNote: "Seat count starts equal to the number of names and cannot exceed 120. A pin on a disabled seat is rejected. More people than available seats is rejected. Pins stay fixed while everyone else is shuffled.",
    example: {
      before: "8 names, 9 seats, starting seat 1.\nDisable Seat 5.",
      after: "8 available seats, all 8 people seated.\nIf all 9 seats stay open, 1 seat is labeled Open.",
    },
    mistakes: "If Assign seats stops, compare the name count with the available seats after disabled chairs are removed. A pin that points at a disabled seat is a conflict, not a silent skip. Seat count lower than the name count cannot seat everyone. Shuffle again keeps pins and disabled seats; it only redraws the unpinned people.",
    how: [
      "Paste one name per line and set the seat count and starting seat number.",
      "Pin anyone who must keep a seat, disable any unused chair, then press Assign seats.",
      "Switch to Rows if you want 4 seats per row, then Copy result or Print the chart.",
    ],
    extra: [
      "The sample uses 8 names and 9 seats, then disables Seat 5. Eight seats remain, and all 8 people receive a seat. If Seat 5 stays enabled, one of the 9 seats is labeled Open. Load example restores the 8 names, 9 seats, and the disabled Seat 5. Clear and start over returns to a blank list. Assign seats makes the first chart. Shuffle again keeps pins and disabled seats, then redraws everyone else.",
      "Pins are typed as a name and a seat number. A pinned person stays in that seat on every shuffle. Two people cannot share a pin. A pin on a disabled seat is a conflict and stops the chart. A pin outside the numbered range also stops the chart. Those checks happen before any random placement.",
      "Rows view puts 4 seats on each row, which matches a common classroom block. Numbered list is the default because it prints cleanly as a single column. Starting seat number lets a room that labels chairs 11 through 20 keep those numbers instead of rewriting them as 1 through 10.",
      "Disabled is not the same as Open. Disabled means the chair is out of use. Open means the chair is usable and nobody was placed there. A printed chart that mixes those two labels would send someone to a broken seat, so the page keeps the words distinct.",
      "Copy result and Print use the chart on screen. Names stay in this browser. The seat count can rise to 120 when a hall has spare chairs, but it cannot fall below the number of people after disabled seats are removed. A 101st name is rejected. A 61-character name is rejected.",
    ],
    faq: [
      ["Can I keep someone in a specific seat?", "Yes, pin their seat first and randomize everyone else."],
      ["What does Open mean?", "Open is a usable seat that nobody was assigned to."],
      ["What if I have more people than seats?", "The page stops and names both counts so you can add seats or shorten the list."],
    ],
    more: "A seat chart is easier to post when every chair has a number and every person has one line. The numbered list is the print default. Rows view is the on-screen default for a teacher who thinks in blocks of four. Switching layout does not reshuffle. Only Assign seats or Shuffle again changes who sits where. Reset defaults restores a seat count that matches the name count, starting seat 1, Numbered list, no pins, and no disabled seats. The first-load example keeps 9 seats and Seat 5 disabled so the After sample can show 8 available seats and 8 seated people. A host who starts seats at 11 can still pin a person to seat 14, and the chart will keep that real room number on every line.",
  },
};

export function round46Copy(tool) {
  return ROUND46[tool];
}

export function wordCount(tool) {
  const page = ROUND46[tool];
  const text = [page.intro, page.limit, page.party, page.read, page.rulesNote, page.example.before, page.example.after, page.mistakes, page.more, ...(page.extra || []), ...page.how, ...page.faq.flat()].join(" ");
  return text.trim().split(/\s+/).length;
}
