import app from 'flarum/forum/app';
import { jest } from '@jest/globals';
import ShareNetworks from '../../../src/forum/extenders/ShareNetworks';
import type { NetworkAction } from '../../../src/forum/util/share';
import { getNetworkButtons, onNetworkButtonClick } from '../../../src/forum/util/networks';
import { bootForum, configure, makeDiscussion, resetNavigator, settle, stubNavigator } from './helpers';

beforeAll(bootForum);
afterEach(resetNavigator);

describe('opening a network', () => {
  const open = (network: string, title?: string) => {
    configure({ networks: [network] });
    const spy = jest.spyOn(window, 'open').mockReturnValue(null);
    onNetworkButtonClick(network, makeDiscussion(title));
    return spy.mock.calls[0] as [string, string, string];
  };

  it('never reuses the forum tab, whatever the discussion is called', () => {
    const [, target, features] = open('facebook', '_self');

    expect(target).toBe('_blank');
    expect(features.split(',').map((feature) => feature.trim())).toContain('noopener');
  });

  it('fills in the address, title and description, encoded', () => {
    const [url] = open('vkontakte', 'Q&A: 100%?');

    expect(url).toBe(
      'https://vk.com/share.php?url=https%3A%2F%2Fexample.com%2Fd%2F1-hello&title=Q%26A%3A%20100%25%3F&description=The%20first%20post'
    );
  });

  it("doesn't fill in placeholders that a title contains", () => {
    expect(open('reddit', 'What does {url} mean?')[0]).toContain('title=What%20does%20%7Burl%7D%20mean%3F');
  });
});

describe('a network with an action', () => {
  const action = jest.fn<NetworkAction>();
  const isAvailable = jest.fn(() => true);

  beforeAll(() => new ShareNetworks().action('acme', action, isAvailable).extend(app, { name: 'acme-share', exports: {} }));

  it('runs the action with what is shared', () => {
    configure({ networks: ['acme'] });
    const open = jest.spyOn(window, 'open').mockReturnValue(null);
    const discussion = makeDiscussion();

    onNetworkButtonClick('acme', discussion);

    expect(action).toHaveBeenCalledWith({ url: 'https://example.com/d/1-hello', title: 'Hello', description: 'The first post' }, discussion);
    expect(open).not.toHaveBeenCalled();
  });

  it('is offered only where it is available', () => {
    configure({ networks: ['facebook', 'acme'] });

    expect(getNetworkButtons(makeDiscussion()).has('acme')).toBe(true);

    isAvailable.mockReturnValueOnce(false);

    expect(getNetworkButtons(makeDiscussion()).has('acme')).toBe(false);
  });

  it('opens the address instead once it is replaced by a network with one', () => {
    configure({ networks: ['acme'] });
    app.data['fof-share-social.networks'] = [{ name: 'acme', label: 'acme.lib.acme', icon: 'fas fa-share', url: 'https://acme.example/?u={url}' }];
    action.mockClear();
    isAvailable.mockReturnValueOnce(false);
    const open = jest.spyOn(window, 'open').mockReturnValue(null);

    expect(getNetworkButtons(makeDiscussion()).has('acme')).toBe(true);

    onNetworkButtonClick('acme', makeDiscussion());

    expect(open.mock.calls[0][0]).toBe('https://acme.example/?u=https%3A%2F%2Fexample.com%2Fd%2F1-hello');
    expect(action).not.toHaveBeenCalled();
  });

  it('says so when it fails, whether or not it is asynchronous', async () => {
    configure({ networks: ['acme'] });
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const show = jest.spyOn(app.alerts, 'show');

    action.mockImplementationOnce(() => {
      throw new Error('No QR code');
    });
    onNetworkButtonClick('acme', makeDiscussion());
    action.mockImplementationOnce(() => Promise.reject(new Error('No QR code')));
    onNetworkButtonClick('acme', makeDiscussion());
    await settle();

    expect(show).toHaveBeenCalledTimes(2);
  });
});

it('leaves out a network with neither an address nor an action', () => {
  configure({ networks: ['facebook', 'orphan', 'constructor'] });

  expect(Object.keys(getNetworkButtons(makeDiscussion()).toObject())).toEqual(['facebook']);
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
