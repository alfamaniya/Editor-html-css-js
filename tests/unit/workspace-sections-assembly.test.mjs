import test from 'node:test';
import assert from 'node:assert/strict';
import { assembleWorkspaceSections } from '../../scripts/lib/workspace-header.mjs';

const sections = {
    headerMarkup: '<header id="workspaceHeader"></header>',
    leftMenuMarkup: '<aside id="workspaceLeftRail"></aside>',
    rightMenuMarkup: '<aside id="workspaceRightRail"></aside>',
    mainMarkup: '<main id="workspaceMain"></main>',
    footerMarkup: '<footer id="workspaceFooter" hidden></footer>'
};
const shell = '<!-- WORKSPACE_HEADER --><!-- WORKSPACE_LEFT_MENU --><!-- WORKSPACE_RIGHT_MENU --><!-- WORKSPACE_MAIN --><!-- WORKSPACE_FOOTER -->';

test('assembles all five independent workspace sections in document order', () => {
    assert.equal(assembleWorkspaceSections(shell, sections), Object.values(sections).join(''));
});

test('rejects a missing or duplicated section placeholder', () => {
    assert.throws(() => assembleWorkspaceSections(shell.replace('<!-- WORKSPACE_MAIN -->', ''), sections), /main workspace placeholder/);
    assert.throws(() => assembleWorkspaceSections(shell + '<!-- WORKSPACE_FOOTER -->', sections), /workspace footer placeholder/);
});

test('rejects incomplete section sources', () => {
    assert.throws(() => assembleWorkspaceSections(shell, { ...sections, leftMenuMarkup: '<div></div>' }), /left menu source/);
    assert.throws(() => assembleWorkspaceSections(shell, { ...sections, mainMarkup: '' }), /main workspace source/);
});
