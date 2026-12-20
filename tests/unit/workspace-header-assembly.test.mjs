import test from 'node:test';
import assert from 'node:assert/strict';
import { assembleWorkspaceHeader } from '../../scripts/lib/workspace-header.mjs';

test('assembles the standalone header source into the page placeholder', () => {
    const result = assembleWorkspaceHeader('<main></main><!-- WORKSPACE_HEADER --><footer></footer>', '<header id="workspaceHeader">Header</header>');
    assert.equal(result, '<main></main><header id="workspaceHeader">Header</header><footer></footer>');
});

test('rejects a missing or duplicated placeholder', () => {
    assert.throws(() => assembleWorkspaceHeader('<main></main>', '<header></header>'), /exactly one/);
    assert.throws(() => assembleWorkspaceHeader('<!-- WORKSPACE_HEADER --><!-- WORKSPACE_HEADER -->', '<header></header>'), /exactly one/);
});

test('rejects an empty or incomplete header source', () => {
    assert.throws(() => assembleWorkspaceHeader('<!-- WORKSPACE_HEADER -->', ''), /empty or incomplete/);
    assert.throws(() => assembleWorkspaceHeader('<!-- WORKSPACE_HEADER -->', '<div>Not a header</div>'), /empty or incomplete/);
});
