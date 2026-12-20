import test from 'node:test';
import assert from 'node:assert/strict';
import { assembleWorkspaceHeader, assembleWorkspaceRails } from '../../scripts/lib/workspace-header.mjs';

test('assembles the standalone header source', () => {
  assert.equal(assembleWorkspaceHeader('<!-- WORKSPACE_HEADER -->', '<header></header>'), '<header></header>');
});
test('assembles both permanent workspace rails', () => {
  const rails = '<aside id="workspaceLeftRail"></aside><aside id="workspaceRightRail"></aside>';
  assert.equal(assembleWorkspaceRails('<!-- WORKSPACE_RAILS -->', rails), rails);
});
test('rejects invalid rail placeholders or incomplete markup', () => {
  const rails = '<aside id="workspaceLeftRail"></aside><aside id="workspaceRightRail"></aside>';
  assert.throws(() => assembleWorkspaceRails('<main></main>', rails), /exactly one/);
  assert.throws(() => assembleWorkspaceRails('<!-- WORKSPACE_RAILS --><!-- WORKSPACE_RAILS -->', rails), /exactly one/);
  assert.throws(() => assembleWorkspaceRails('<!-- WORKSPACE_RAILS -->', '<aside id="workspaceLeftRail"></aside>'), /both left and right/);
});
