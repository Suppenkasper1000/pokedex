import { fetchMove, fetchPokemonWithMoves } from '../api/pokeapi';
import { Move, PokemonWithMoves } from '../api/types';
import { capitalize } from '../utils/capitalize';
import { typeEffectiveness } from './typeChart';

export const LEVEL = 50;
const MAX_MOVES = 4;
const MOVE_CANDIDATES = 12;
const PREFERRED_VERSION_GROUPS = ['red-blue', 'yellow'];

export interface BattleMove {
  name: string;
  label: string;
  type: string;
  power: number;
  accuracy: number;
  maxPp: number;
  pp: number;
  physical: boolean;
  priority: number;
}

export interface Fighter {
  id: number;
  name: string;
  label: string;
  types: string[];
  maxHp: number;
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
  moves: BattleMove[];
}

export type Side = 'player' | 'foe';

export interface BattleEvent {
  text: string;
  /** Who is attacking in this step (for the lunge animation). */
  attacker?: Side;
  /** Who takes damage in this step, together with their new HP. */
  target?: Side;
  hp?: number;
  fainted?: Side;
}

/** A move every fighter can fall back on when it has no damaging move of its own. */
const FALLBACK_MOVE: BattleMove = {
  name: 'struggle',
  label: 'Struggle',
  type: 'normal',
  power: 50,
  accuracy: 100,
  maxPp: 99,
  pp: 99,
  physical: true,
  priority: 0,
};

function labelFor(name: string): string {
  return name.split('-').map(capitalize).join(' ');
}

function statValue(base: number): number {
  return Math.floor(((2 * base + 31) * LEVEL) / 100) + 5;
}

function hpValue(base: number): number {
  return Math.floor(((2 * base + 31) * LEVEL) / 100) + LEVEL + 10;
}

/** Level-up moves, preferring the original Kanto games, sorted by level (highest first). */
function candidateMoveNames(pokemon: PokemonWithMoves): string[] {
  const learned = (versionGroups: string[] | null) =>
    pokemon.moves
      .map((entry) => {
        const details = entry.version_group_details.filter(
          (d) =>
            d.move_learn_method.name === 'level-up' &&
            (versionGroups === null || versionGroups.includes(d.version_group.name)),
        );
        if (details.length === 0) return null;
        const level = Math.max(...details.map((d) => d.level_learned_at));
        return { name: entry.move.name, level };
      })
      .filter((m): m is { name: string; level: number } => m !== null && m.level <= LEVEL);

  let moves = learned(PREFERRED_VERSION_GROUPS);
  if (moves.length === 0) moves = learned(null);
  if (moves.length === 0) {
    moves = pokemon.moves.map((entry) => ({ name: entry.move.name, level: 0 }));
  }
  return moves.sort((a, b) => b.level - a.level).map((m) => m.name);
}

function toBattleMove(move: Move): BattleMove {
  const pp = move.pp ?? 10;
  return {
    name: move.name,
    label: labelFor(move.name),
    type: move.type.name,
    power: move.power ?? 0,
    accuracy: move.accuracy ?? 100,
    maxPp: pp,
    pp,
    physical: move.damage_class.name === 'physical',
    priority: move.priority,
  };
}

export async function loadFighter(id: number): Promise<Fighter> {
  const pokemon = await fetchPokemonWithMoves(id);
  const names = candidateMoveNames(pokemon).slice(0, MOVE_CANDIDATES);
  const results = await Promise.allSettled(names.map((name) => fetchMove(name)));
  const moves = results
    .filter((r): r is PromiseFulfilledResult<Move> => r.status === 'fulfilled')
    .map((r) => r.value)
    .filter((m) => m.damage_class.name !== 'status' && (m.power ?? 0) > 0)
    .slice(0, MAX_MOVES)
    .map(toBattleMove);

  const stat = (name: string) => pokemon.stats.find((s) => s.stat.name === name)?.base_stat ?? 50;
  const maxHp = hpValue(stat('hp'));

  return {
    id: pokemon.id,
    name: pokemon.name,
    label: capitalize(pokemon.name),
    types: pokemon.types.map((t) => t.type.name),
    maxHp,
    hp: maxHp,
    attack: statValue(stat('attack')),
    defense: statValue(stat('defense')),
    spAttack: statValue(stat('special-attack')),
    spDefense: statValue(stat('special-defense')),
    speed: statValue(stat('speed')),
    moves: moves.length > 0 ? moves : [{ ...FALLBACK_MOVE }],
  };
}

/** Pick a move for the computer: mostly the one that hurts most, sometimes a random one. */
export function chooseFoeMove(foe: Fighter, player: Fighter): number {
  const usable = foe.moves.map((m, i) => ({ m, i })).filter(({ m }) => m.pp > 0);
  if (usable.length === 0) return -1;
  if (Math.random() < 0.3) return usable[Math.floor(Math.random() * usable.length)].i;
  const score = (m: BattleMove) =>
    m.power *
    (m.accuracy / 100) *
    typeEffectiveness(m.type, player.types) *
    (foe.types.includes(m.type) ? 1.5 : 1);
  return usable.reduce((best, cur) => (score(cur.m) > score(best.m) ? cur : best)).i;
}

export function displayName(fighter: Fighter, side: Side): string {
  return side === 'player' ? fighter.label : `Foe ${fighter.label}`;
}

function attack(attacker: Fighter, defender: Fighter, move: BattleMove, side: Side): BattleEvent[] {
  const events: BattleEvent[] = [];
  const target: Side = side === 'player' ? 'foe' : 'player';
  const who = displayName(attacker, side);
  const whom = displayName(defender, target);
  events.push({ text: `${who} used ${move.label}!`, attacker: side });

  if (Math.random() * 100 >= move.accuracy) {
    events.push({ text: `${who}'s attack missed!` });
    return events;
  }

  const effectiveness = typeEffectiveness(move.type, defender.types);
  if (effectiveness === 0) {
    events.push({ text: `It doesn't affect ${whom}…` });
    return events;
  }

  const atk = move.physical ? attacker.attack : attacker.spAttack;
  const def = move.physical ? defender.defense : defender.spDefense;
  const critical = Math.random() < 1 / 16;
  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  const random = 0.85 + Math.random() * 0.15;
  const base = Math.floor((((2 * LEVEL) / 5 + 2) * move.power * atk) / def / 50) + 2;
  const damage = Math.max(
    1,
    Math.floor(base * (critical ? 1.5 : 1) * stab * effectiveness * random),
  );

  defender.hp = Math.max(0, defender.hp - damage);
  events.push({ text: `${whom} lost ${damage} HP.`, target, hp: defender.hp });
  if (critical) events.push({ text: 'A critical hit!' });
  if (effectiveness > 1) events.push({ text: "It's super effective!" });
  if (effectiveness < 1) events.push({ text: "It's not very effective…" });
  if (defender.hp === 0) {
    events.push({ text: `${whom} fainted!`, fainted: target });
  }
  return events;
}

/**
 * Resolve one round. Mutates both fighters (HP, PP) and returns the events to show.
 * playerMove is an index into player.moves, or -1 for the fallback move.
 */
export function playRound(player: Fighter, foe: Fighter, playerMove: number): BattleEvent[] {
  const pMove = playerMove >= 0 ? player.moves[playerMove] : FALLBACK_MOVE;
  const foeIndex = chooseFoeMove(foe, player);
  const fMove = foeIndex >= 0 ? foe.moves[foeIndex] : FALLBACK_MOVE;
  if (playerMove >= 0) pMove.pp -= 1;
  if (foeIndex >= 0) fMove.pp -= 1;

  const playerFirst =
    pMove.priority !== fMove.priority
      ? pMove.priority > fMove.priority
      : player.speed !== foe.speed
        ? player.speed > foe.speed
        : Math.random() < 0.5;

  const order: [Fighter, Fighter, BattleMove, Side][] = playerFirst
    ? [
        [player, foe, pMove, 'player'],
        [foe, player, fMove, 'foe'],
      ]
    : [
        [foe, player, fMove, 'foe'],
        [player, foe, pMove, 'player'],
      ];

  const events: BattleEvent[] = [];
  for (const [att, def, move, side] of order) {
    if (att.hp === 0) break;
    events.push(...attack(att, def, move, side));
    if (def.hp === 0) break;
  }
  return events;
}

export function hasUsableMoves(fighter: Fighter): boolean {
  return fighter.moves.some((m) => m.pp > 0);
}
