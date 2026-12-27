import bootstrapForum from '@flarum/jest-config/src/bootstrap/forum';
import app from 'flarum/forum/app';
import { jest } from '@jest/globals';
import extend from '../../../src/forum/extend';
import type { NetworkDefinition } from '../../../src/common/networks';
import type { ShareableDiscussion } from '../../../src/forum/util/share';

// jsdom doesn't implement innerText, which core's getPlainContent() reads.
Object.defineProperty(HTMLElement.prototype, 'innerText', {
  configurable: true,
  get(this: HTMLElement) {
    return this.textContent;
  },
});

export function bootForum() {
  bootstrapForum();
  app.bootExtensions({ 'fof-share-social': { extend } });
  app.boot();
}

const definitions: Record<string, Omit<NetworkDefinition, 'name' | 'label'>> = {
  facebook: { icon: 'fab fa-facebook', url: 'https://www.facebook.com/sharer/sharer.php?u={url}' },
  reddit: { icon: 'fab fa-reddit', url: 'https://www.reddit.com/submit?url={url}&title={title}' },
  vkontakte: { icon: 'fab fa-vk', url: 'https://vk.com/share.php?url={url}&title={title}&description={description}' },
  native: { icon: 'fas fa-share-square', url: null },
  acme: { icon: 'fas fa-qrcode', url: null },
};

export function configure({ networks = [] as string[], def = '', plainCopy = true } = {}) {
  app.data['fof-share-social.networks'] = networks.map((name) => ({ name, label: `acme.lib.${name}`, ...definitions[name] }));

  app.forum.pushAttributes({
    'fof-share-social.networks': networks,
    'fof-share-social.default': def,
    'fof-share-social.plain-copy': plainCopy,
  });
}

export function makeDiscussion(title = 'Hello'): ShareableDiscussion {
  app.store.pushPayload({
    data: {
      type: 'discussions',
      id: '1',
      attributes: { title, slug: '1-hello', shareUrl: 'https://example.com/d/1-hello' },
      relationships: { firstPost: { data: { type: 'posts', id: '1' } } },
    },
    included: [{ type: 'posts', id: '1', attributes: { number: 1, contentType: 'comment', contentHtml: '<p>The first post</p>' } }],
  });

  return app.store.getById<ShareableDiscussion>('discussions', '1')!;
}

export function stubNavigator(name: 'share' | 'canShare' | 'clipboard', value: unknown) {
  Object.defineProperty(navigator, name, { value, configurable: true, writable: true });
}

export function resetNavigator() {
  for (const name of ['share', 'canShare', 'clipboard']) delete (navigator as any)[name];
  jest.restoreAllMocks();
}

// Lets the clipboard and share promises, and what is chained to them, settle.
export const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
