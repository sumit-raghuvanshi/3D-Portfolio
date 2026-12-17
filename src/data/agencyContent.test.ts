import test from 'node:test';
import assert from 'node:assert/strict';
import { NAV_ITEMS, PANEL_CONTENT, validateInquiryForm } from './agencyContent.ts';

test('NAV_ITEMS maps cleanly to portfolio sections', () => {
  assert.deepEqual(
    NAV_ITEMS.map((item) => ({ label: item.label, href: item.href })),
    [
      { label: 'Projects', href: '#projects' },
      { label: 'Experience', href: '#experience' },
      { label: 'Skills', href: '#skills' },
      { label: 'About', href: '#about' },
    ]
  );

  for (const panel of Object.values(PANEL_CONTENT)) {
    assert.equal(panel.title.includes('Mainframe'), false);
    assert.equal(panel.summary.includes('Mainframe'), false);
  }
});

test('validateInquiryForm catches missing name, invalid email, and short message', () => {
  const errors = validateInquiryForm({
    name: ' ',
    email: 'invalid-email',
    message: 'hi',
  });
  assert.equal(typeof errors.name, 'string');
  assert.equal(typeof errors.email, 'string');
  assert.equal(typeof errors.message, 'string');
});

test('validateInquiryForm passes for valid inquiry input', () => {
  const errors = validateInquiryForm({
    name: 'Alex Mercer',
    email: 'alex@studio.co',
    message: 'Interested in collaborating on a product launch.',
  });
  assert.deepEqual(errors, {});
});
