import { describe, expect, it } from 'vitest';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { MessageRouter } from '../../src/ui/messages/router';

const B = UI_BALANCE.messages;
const router = (): MessageRouter => {
  const r = new MessageRouter();
  r.update(0, false);
  return r;
};
/** Runs the router for `ms` of wall time. */
const wait = (r: MessageRouter, from: number, ms: number): void => {
  for (let t = from; t <= from + ms; t += 50) r.update(t, false);
};

describe('the chat lane', () => {
  it('keeps an answer to the player in view while the crowd talks over it, then lets it go', () => {
    const r = router();
    r.post({ lane: 'chat', channel: 'local', from: 'Tobo', text: 'not bad, you?', toYou: true });
    for (let i = 0; i < 6; i++)
      r.post({ lane: 'chat', channel: 'world', from: 'Halla', text: `selling moss ${i}` });
    const lane = r.chatLane();
    expect(lane).toHaveLength(B.chatLines);
    expect(lane[0]!.text).toBe('not bad, you?');
    expect(lane[1]!.text).toBe('selling moss 5');
    wait(r, 50, B.chatShowMs * B.chatMentionFactor + 200);
    expect(r.chatLane().map((l) => l.text)).toEqual(['selling moss 4', 'selling moss 5']);
  });

  it('shows System announcements, and the System tab keeps them', () => {
    const r = router();
    r.post({ lane: 'chat', channel: 'system', text: 'A raid begins in 5 minutes.' });
    expect(r.chatLane().map((l) => l.text)).toEqual(['A raid begins in 5 minutes.']);
    expect(r.lines('system').map((l) => l.text)).toEqual(['A raid begins in 5 minutes.']);
    expect(r.channels()).toEqual(['system']);
  });
});

describe('the chat log', () => {
  it('counts a line said again straight away instead of repeating it', () => {
    const r = router();
    for (let i = 0; i < 3; i++) r.post({ lane: 'chat', from: 'Halla', text: 'selling moss' });
    r.post({ lane: 'chat', from: 'Tobo', text: 'selling moss' });
    expect(r.lines('world').map((l) => [l.from, l.count])).toEqual([
      ['Halla', 3],
      ['Tobo', 1],
    ]);
    // The System log counts too.
    for (let i = 0; i < 4; i++) r.post({ lane: 'notice', text: 'Too heavy to carry' });
    expect(r.lines('system').map((l) => [l.text, l.count])).toEqual([['Too heavy to carry', 4]]);
  });

  it('is bounded in every channel, and ids only rise', () => {
    const r = router();
    for (let i = 0; i < B.chatMax + 40; i++) r.post({ lane: 'chat', from: 'A', text: `n${i}` });
    r.post({ lane: 'chat', channel: 'guild', from: 'B', text: 'hello guild' });
    const world = r.lines('world');
    expect(world).toHaveLength(B.chatMax);
    expect(world[0]!.text).toBe('n40');
    for (let i = 1; i < world.length; i++) expect(world[i]!.id).toBeGreaterThan(world[i - 1]!.id);
    expect(r.lines('guild')).toHaveLength(1);
  });

  it('counts what waits in a tab: all of it where people talk to the player, only their own in public', () => {
    const r = router();
    r.post({ lane: 'chat', channel: 'world', from: 'A', text: 'noise' });
    r.post({ lane: 'chat', channel: 'world', from: 'A', text: 'well done, Wren', toYou: true });
    r.post({ lane: 'chat', channel: 'party', from: 'B', text: 'pull in 3' });
    r.post({ lane: 'chat', channel: 'party', from: 'B', text: 'brb' });
    r.post({ lane: 'chat', channel: 'whisper', text: 'Hey there', mine: true, to: 'C' });
    expect(['world', 'party', 'whisper'].map((c) => r.waitingIn(c as 'world'))).toEqual([1, 2, 0]);
    r.markRead('party');
    expect(r.waitingIn('party')).toBe(0);
    r.post({ lane: 'chat', channel: 'party', from: 'B', text: 'back' });
    expect(r.waitingIn('party')).toBe(1);
    expect(r.readTo('party')).toBeGreaterThan(0);
  });

  it("knows the player's own lines and who they were said to, and never counts them as unread", () => {
    const r = router();
    r.post({ lane: 'chat', channel: 'local', text: 'Hey there', mine: true, to: 'Tobo' });
    expect(r.unread).toBe(0);
    expect(r.lines('local')[0]).toMatchObject({ mine: true, to: 'Tobo', text: 'Hey there' });
  });
});
