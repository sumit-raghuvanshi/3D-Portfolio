import test from 'node:test';
import assert from 'node:assert/strict';
import { getTypewriterState } from './useTypewriter';

test('getTypewriterState slices text progressively and marks done at length', () => {
  const phrase = 'Glad you stopped in.';
  assert.deepEqual(getTypewriterState(phrase, 0), { displayed: '', done: false });
  assert.deepEqual(getTypewriterState(phrase, 4), { displayed: 'Glad', done: false });
  assert.deepEqual(getTypewriterState(phrase, phrase.length), {
    displayed: phrase,
    done: true,
  });
  assert.deepEqual(getTypewriterState(phrase, phrase.length + 10), {
    displayed: phrase,
    done: true,
  });
});

test('getTypewriterState clamps negative counts to empty string', () => {
  assert.deepEqual(getTypewriterState('Hello', -5), {
    displayed: '',
    done: false,
  });
});
