import assert from 'node:assert/strict';
import test from 'node:test';
import { getRoutePathname, parseRouteFromPathname } from './navigation.ts';

test('parseRouteFromPathname maps /projects, /selected-work, /experience, /skills, /about, and root paths cleanly', () => {
  assert.equal(parseRouteFromPathname('/projects'), 'projects');
  assert.equal(parseRouteFromPathname('/projects/'), 'projects');
  assert.equal(parseRouteFromPathname('/selected-work'), 'projects');
  assert.equal(parseRouteFromPathname('/experience'), 'experience');
  assert.equal(parseRouteFromPathname('/experience/'), 'experience');
  assert.equal(parseRouteFromPathname('/archive'), 'experience');
  assert.equal(parseRouteFromPathname('/skills'), 'skills');
  assert.equal(parseRouteFromPathname('/skills/'), 'skills');
  assert.equal(parseRouteFromPathname('/about'), 'about');
  assert.equal(parseRouteFromPathname('/about/'), 'about');
  assert.equal(parseRouteFromPathname('/'), 'home');
  assert.equal(parseRouteFromPathname(''), 'home');
  assert.equal(parseRouteFromPathname('/unknown'), 'home');
});

test('getRoutePathname returns canonical route URLs', () => {
  assert.equal(getRoutePathname('home'), '/');
  assert.equal(getRoutePathname('projects'), '/projects');
  assert.equal(getRoutePathname('experience'), '/experience');
  assert.equal(getRoutePathname('skills'), '/skills');
  assert.equal(getRoutePathname('about'), '/about');
});
