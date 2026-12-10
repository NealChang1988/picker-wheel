import { message } from "./messages.js";

export function sizesFor(people, teams) {
  const base = Math.floor(people / teams);
  const extra = people % teams;
  return Array.from({ length: teams }, (_, index) => base + (index < extra ? 1 : 0));
}

export function planTeams(peopleCount, { mode = "teams", teams = 2, perTeam = 3, locale = "en" } = {}) {
  const people = peopleCount;
  if (mode === "per") {
    if (perTeam < 2 || perTeam > people) {
      return { error: message(locale, people === 1 ? "teamsCountOne" : "teamsCount", { count: perTeam, total: people }) };
    }
    const teamCount = Math.ceil(people / perTeam);
    return { sizes: sizesFor(people, teamCount), teams: teamCount };
  }
  if (teams > people) {
    return { error: message(locale, people === 1 ? "teamsCountOne" : "teamsCount", { count: teams, total: people }) };
  }
  if (teams < 2) return { error: message(locale, "teamsCount", { count: teams, total: people }) };
  return { sizes: sizesFor(people, teams), teams };
}

export function assignTeams(names, sizes, rng) {
  const shuffled = rng.shuffle(names);
  const teams = [];
  let cursor = 0;
  for (const size of sizes) {
    teams.push(shuffled.slice(cursor, cursor + size));
    cursor += size;
  }
  return teams;
}

export function pairTogether(names, sizes, rng, first = 0, second = 1) {
  const teams = assignTeams(names, sizes, rng);
  return teams.some((team) => team.includes(names[first]) && team.includes(names[second]));
}
