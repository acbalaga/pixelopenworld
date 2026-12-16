import { describe, expect, it } from 'vitest';
import { PLACE_NAMES } from '../../src/content/chat/names';
import { validateShippedChat } from '../../src/content/chat/validate';
import { RUMORS } from '../../src/content/regions/whisperwood/chat/rumors';
import { DIALOGUES } from '../../src/content/regions/whisperwood/dialogue';
import { RUMORS as MAP_RUMORS } from '../../src/content/regions/whisperwood/mapRumors';
import { PACK } from '../../src/content/regions/whisperwood/pack';
import { findPlace, rumorList } from '../../src/content/registry';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { WHISPERWOOD_LANDMARKS } from '../../src/content/world/regions/whisperwood/spec';
import { objectiveText } from '../../src/sim/requestLog';

describe('Whisperwood chat (POW-M8-03C3)', () => {
  it('has rumors in its pack, about one in four wrong, and the shipped chat validates', () => {
    expect(PACK.chat.rumors).toBe(RUMORS);
    expect(RUMORS.length).toBeGreaterThanOrEqual(12);
    const wrong = RUMORS.filter((r) => !r.true).length / RUMORS.length;
    expect(wrong).toBeGreaterThan(0.15);
    expect(wrong).toBeLessThan(0.35);
    for (const r of RUMORS) {
      expect(rumorList()).toContain(r);
      expect(r.text, r.id).not.toMatch(/[—–]/);
    }
    for (const k of ['creature', 'recipe', 'place', 'tip'] as const)
      expect(
        RUMORS.some((r) => r.about === k),
        k,
      ).toBe(true);
    expect(validateShippedChat()).toEqual([]);
  });

  it('marks two landmarks Kestrel sees from the pine, each named for the map', () => {
    const at = new Map(WHISPERWOOD_LANDMARKS.map((l) => [l.id, { x: l.x, y: l.y }]));
    expect(MAP_RUMORS['rumor.ww_fog_ring']).toMatchObject(at.get('fog_ring')!);
    expect(MAP_RUMORS['rumor.ww_hollow_oak']).toMatchObject(at.get('hollow_oak')!);
    for (const r of Object.values(MAP_RUMORS)) {
      expect(r.region).toBe('whisperwood');
      expect(MAP_STRINGS.rumors[r.name as keyof typeof MAP_STRINGS.rumors], r.id).toBeTruthy();
    }
    const told = JSON.stringify(DIALOGUES['npc.kestrel']);
    for (const id of Object.keys(MAP_RUMORS)) expect(told).toContain(`"rumor":"${id}"`);
    // No other Whisperwood person tells a map rumor that does not exist.
    for (const d of Object.values(DIALOGUES))
      for (const m of JSON.stringify(d).matchAll(/"rumor":"([^"]+)"/g))
        expect(MAP_RUMORS[m[1]!], m[1]).toBeDefined();
  });

  it('names Whisperwood places for chat, each a real place, and the Root Walk in the request log', () => {
    for (const id of Object.keys(PLACE_NAMES).filter((k) =>
      /^(mossgate|barkhollow|glimmerpool|lodge|whisperwood)\./.test(k),
    ))
      expect(findPlace(id), id).toBeTruthy();
    expect(
      objectiveText({ kind: 'carry', item: 'item.lantern_oil', place: 'whisperwood.root_walk' }),
    ).toContain('the Root Walk');
  });
});
