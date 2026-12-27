import app from 'flarum/forum/app';
import DiscussionPage from 'flarum/forum/components/DiscussionPage';
import { jest } from '@jest/globals';
import mq from 'mithril-query';
import { bootForum, configure, makeDiscussion, resetNavigator, stubNavigator } from './helpers';
import '../../../src/forum';

beforeAll(bootForum);
afterEach(resetNavigator);

function render() {
  const discussion = makeDiscussion();
  const page = Object.assign(Object.create(DiscussionPage.prototype), { discussion, attrs: {}, PostStreamScrubber: { view: () => null } });
  const items = page.sidebarItems();

  return items.has('share-social') ? mq({ view: () => items.get('share-social') }) : null;
}

const isDropdown = (output: any) => output.has('.SplitDropdown-button');

it('opens the modal without a default option', () => {
  configure({ networks: ['facebook'] });

  const output = render();

  expect(output).toHaveElement('.Button--share');
  expect(isDropdown(output)).toBe(false);
});

it('puts an available default option first in a dropdown', () => {
  configure({ networks: ['facebook', 'reddit'], def: 'reddit' });

  const output = render();

  expect(isDropdown(output)).toBe(true);
  expect(output).toHaveElement('.SplitDropdown-button.Share--reddit');
});

it('labels native sharing as the share button when it is the default', () => {
  configure({ networks: ['facebook', 'native'], def: 'native' });
  app.translator.addTranslations({ 'fof-share-social.forum.discussion.share_button': 'Share it' });
  stubNavigator('canShare', () => true);

  const output = render()!;

  expect(output.first('.SplitDropdown-button').textContent).toBe('Share it');
});

it.each([
  ['native sharing that is not enabled', 'native'],
  ['another network that is not enabled', 'reddit'],
])('falls back to the modal when the default is %s', (_, def) => {
  configure({ networks: ['facebook'], def, plainCopy: false });
  stubNavigator('canShare', () => true);
  const show = jest.spyOn(app.modal, 'show').mockImplementation(() => Promise.resolve());

  const output = render()!;

  expect(isDropdown(output)).toBe(false);

  output.click('.Button--share');

  expect(show).toHaveBeenCalledWith(expect.any(Function), expect.objectContaining({ discussion: app.store.getById('discussions', '1') }));
});

it('falls back to the modal when the browser cannot share natively', () => {
  configure({ networks: ['facebook', 'native'], def: 'native' });

  expect(isDropdown(render())).toBe(false);
});

it('keeps the button for plain copy when no network is enabled', () => {
  configure({ def: 'facebook' });

  expect(render()).toHaveElement('.Button--share');
});

it('has no button when there is nothing to offer', () => {
  configure({ plainCopy: false });

  expect(render()).toBeNull();
});
