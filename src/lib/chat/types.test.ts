import { describe, it, expect } from 'vitest';
import { Message } from './types';

describe('chat types', () => {
  it('creates a message shape', () => {
    const msg: Message = { id:'1', room:'abc', userId:'u1', name:'User', message:'Hello', timestamp: new Date(), reactions:{} } as any;
    expect(msg.message).toBe('Hello');
    expect(typeof msg.timestamp.getTime()).toBe('number');
  });
});
