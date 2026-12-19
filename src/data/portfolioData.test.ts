import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ABOUT_MEADOW_NAV_LINKS,
  ABOUT_MEADOW_SCENE,
  ABOUT_WORK_PILLARS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  filterProjectsByCategory,
  getAllSkills,
  PORTFOLIO_PROFILE,
  PORTFOLIO_PROJECTS,
  PROJECT_CATEGORIES,
  SKILL_GROUPS,
} from './portfolioData.ts';

test('filterProjectsByCategory returns all projects for All category', () => {
  const result = filterProjectsByCategory(PORTFOLIO_PROJECTS, 'All');
  assert.equal(result.length, PORTFOLIO_PROJECTS.length);
  assert.equal(result.length, 5);
});

test('filterProjectsByCategory filters accurately per domain', () => {
  const aiData = filterProjectsByCategory(PORTFOLIO_PROJECTS, 'AI & Data');
  assert.deepEqual(
    aiData.map((p) => p.id),
    ['praman-rag', 'sentinellake', 'neural-network-visualizer']
  );

  const fullStack = filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Full-Stack');
  assert.deepEqual(
    fullStack.map((p) => p.id),
    ['sangeet']
  );

  const cloudNoc = filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Cloud & NOC');
  assert.deepEqual(
    cloudNoc.map((p) => p.id),
    ['noc-pulse-sentinel']
  );
});

test('portfolio profile and resume records preserve verified details and links', () => {
  assert.equal(PORTFOLIO_PROFILE.name, 'Sumit Raghuvanshi');
  assert.equal(PORTFOLIO_PROFILE.email, '36sraghuvanshi@gmail.com');
  assert.ok(PORTFOLIO_PROFILE.links.github.startsWith('https://github.com/'));
  assert.ok(PORTFOLIO_PROFILE.links.linkedin.startsWith('https://www.linkedin.com/'));
  assert.equal(PORTFOLIO_PROFILE.links.leetcode, 'https://leetcode.com/u/Sumit_Raghuvanshi/');
  assert.ok(PORTFOLIO_PROFILE.links.resumePdf.endsWith('.pdf'));
  assert.equal(EXPERIENCE_ITEMS.length, 3);
  assert.equal(EDUCATION_ITEMS.length, 2);
  assert.ok(PROJECT_CATEGORIES.includes('All'));

  for (const project of PORTFOLIO_PROJECTS) {
    assert.ok(project.links.length >= 1, `Project ${project.id} must have links`);
    for (const link of project.links) {
      assert.match(link.url, /^https:\/\//);
    }
  }
});

test('about meadow closing page exposes scenic assets and work pillars without highlights', () => {
  assert.match(ABOUT_MEADOW_SCENE.plateUrl, /^https:\/\/d2ol7oe51mr4n9\.cloudfront\.net\//);
  assert.match(ABOUT_MEADOW_SCENE.videoUrl, /^https:\/\/d2ol7oe51mr4n9\.cloudfront\.net\/.*\.mp4$/);
  assert.equal(ABOUT_MEADOW_SCENE.headlineLines.length, 2);
  assert.deepEqual(
    ABOUT_MEADOW_NAV_LINKS.map((l) => l.label),
    ['GitHub', 'LinkedIn', 'LeetCode']
  );
  assert.equal(ABOUT_WORK_PILLARS.length, 3);
});

test('getAllSkills returns all skills across every SKILL_GROUPS domain without duplicates', () => {
  const skills = getAllSkills();
  const totalExpected = SKILL_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  assert.equal(skills.length, totalExpected);
  assert.ok(skills.includes('Java'));
  assert.ok(skills.includes('Docker'));
  assert.ok(skills.includes('PySpark'));
  assert.ok(skills.includes('Blender'));
});

