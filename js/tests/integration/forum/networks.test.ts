import app from 'flarum/forum/app';
import { jest } from '@jest/globals';
import { getNetworkButtons, onNetworkButtonClick } from '../../../src/forum/util/networks';
import { bootForum, configure, makeDiscussion, resetNavigator, settle, stubNavigator } from './helpers';

beforeAll(bootForum);
afterEach(resetNavigator);

describe('opening a network', () => {
  const open = (network: string, title?: string) => {
    const spy = jest.spyOn(window, 'open').mockReturnValue(null);
    onNetworkButtonClick(network, makeDiscussion(title));
    return spy.mock.calls[0] as [string, string, string];
  };

  it('never reuses the forum tab, whatever the discussion is called', () => {
    const [, target, features] = open('facebook', '_self');

    expect(target).toBe('_blank');
    expect(features.split(',').map((feature) => feature.trim())).toContain('noopener');
  });

  it('fills in the address and title, encoded', () => {
    const [url] = open('telegram', 'Q&A: 100%?');

    expect(url).toContain('url=https%3A%2F%2Fexample.com%2Fd%2F1-hello&text=Q%26A%3A%20100%25%3F');
  });

  it("uses QQ's working share page", () => {
    expect(open('qq')[0]).toContain('//connect.qq.com/widget/shareqq/index.html?');
  });
});

describe('native sharing', () => {
  it('is offered without reading the first post', () => {
    configure({ networks: ['native'] });
    stubNavigator('canShare', () => true);
    const discussion = makeDiscussion();
    const contentHtml = jest.spyOn(discussion.firstPost() as any, 'contentHtml');

    expect(getNetworkButtons(discussion).has('native')).toBe(true);
    expect(contentHtml).not.toHaveBeenCalled();
  });

  it('is left out where the browser cannot share', () => {
    configure({ networks: ['facebook', 'native'] });

    expect(getNetworkButtons(makeDiscussion()).has('native')).toBe(false);
  });

  it('says so when sharing fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const show = jest.spyOn(app.alerts, 'show');
    stubNavigator('share', () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')));

    onNetworkButtonClick('native', makeDiscussion());
    await settle();

    expect(show).toHaveBeenCalledWith({ type: 'error' }, expect.anything());
  });

  it.each([
    ['the share sheet is dismissed', 'AbortError'],
    ['a share sheet is already open', 'InvalidStateError'],
  ])('says nothing when %s', async (_, name) => {
    const show = jest.spyOn(app.alerts, 'show');
    stubNavigator('share', () => Promise.reject(new DOMException('', name)));

    onNetworkButtonClick('native', makeDiscussion());
    await settle();

    expect(show).not.toHaveBeenCalled();
  });
});
