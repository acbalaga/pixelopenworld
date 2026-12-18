import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { SR_REQUEST_FLAGS, SR_REQUEST_SITES } from '../../src/content/pois/saltreachRequestSites';
import { SR_AUTHORED, SR_EVERY } from '../../src/content/regions/saltreach/requests/authored';
import { startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { meet, playRequest, rig } from '../support/requestPlay';

/** The rows of regions/03 section 10's request table. Row r20 waits for the buy orders (part C2c). */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`).filter((r) => r !== 'r20');

describe('Saltreach requests (POW-M8-06C2): every way of every one finishes it', () => {
  for (const a of SR_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        const night = way.steps.some(
          (s) => (s.kind === 'defeat' || s.kind === 'gather') && s.phases?.includes('night'),
        );
        const dawn = way.steps.some((s) => s.kind === 'gather' && s.phases?.includes('dawn'));
        playRequest(rig(a.giver, night || dawn), a, way.id);
      });
    }
  }
});

describe('Saltreach requests: the table', () => {
  it('is the rows of regions/03 section 10 (all but r20), one request each, all Saltreach Renown', () => {
    expect(SR_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(SR_EVERY.map((a) => a.key)).size).toBe(SR_EVERY.length);
    for (const a of SR_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('saltreach');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = SR_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of SR_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.dagny', 'npc.perrin', 'npc.sprat', 'npc.iona'])
      expect(
        SR_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of SR_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(SR_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of SR_EVERY.filter((x) => x.giver === npc)) {
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
        expect(
          d.entries.some((e) => e.node === `${a.key}_report`),
          a.key,
        ).toBe(true);
      }
      for (const [id, n] of Object.entries(d.nodes))
        if (/^work\d*$/.test(id))
          expect(
            n.choices!.filter((c) => c.text.endsWith('_remind')).length,
            npc,
          ).toBeLessThanOrEqual(3);
    }
  });

  it('raises Saltreach Renown, not Dawnmeadow', () => {
    const a = SR_AUTHORED.find((x) => x.key === 'sr_pitch')!;
    const r = rig(a.giver);
    playRequest(r, a, 'pitch');
    expect(renownIn(r.s, r.me, 'saltreach')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Port Brine knows the player', () => {
    const a = SR_AUTHORED.find((x) => x.key === 'sr_cliff_visitor')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Saltreach request sites', () => {
  it('are placed in the region spec and are fixtures', () => {
    for (const site of SR_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        SALTREACH.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('set the flag the shanty request waits on, at dusk, with the skill it asks for', () => {
    expect(FIXTURES['fixture.sr_req_pier_song']!.secret).toMatchObject({
      flag: SR_REQUEST_FLAGS.pierSong,
      phases: ['dusk'],
      need: { skill: 'skill.performance' },
    });
  });
});
