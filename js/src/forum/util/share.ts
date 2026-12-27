import { getPlainContent, truncate } from 'flarum/common/utils/string';
import Discussion from 'flarum/common/models/Discussion';

export type ShareData = {
  url: string;
  title: string;
  description: string;
};

export type ShareableDiscussion = Discussion & { shareUrl: () => string };

export type NetworkAction = (data: ShareData, discussion: ShareableDiscussion) => void | Promise<void>;

export type NetworkHandler = {
  action: NetworkAction;
  isAvailable?: (discussion: ShareableDiscussion) => boolean;
};

export const data = (discussion: ShareableDiscussion): ShareData => {
  const url = discussion.shareUrl();
  const title = discussion.title();
  const firstPost = discussion.firstPost();
  const description = (firstPost && truncate(getPlainContent(firstPost.contentHtml() as string), 150, 0)) || '';

  return { url, title, description };
};

export const getNativeData = ({ title, description, url }: ShareData): { title: string; text: string; url: string } => ({
  title,
  text: description,
  url,
});

// Runs on every redraw, so it leaves out the description, which means parsing the
// first post. What a browser can share doesn't depend on the text.
export const canNativeShare = (discussion: ShareableDiscussion): boolean => {
  return !!navigator.canShare?.({ title: discussion.title(), url: discussion.shareUrl() });
};

/**
 * What networks without an address do. Other extensions add theirs with the `ShareNetworks` extender.
 */
export const networkHandlers = new Map<string, NetworkHandler>([
  [
    'native',
    {
      // Dismissing the share sheet rejects with an AbortError, and a second tap while
      // it's open with an InvalidStateError. Neither is a failure; anything else is.
      action: (shareData) =>
        navigator.share(getNativeData(shareData)).catch((error) => {
          if (!['AbortError', 'InvalidStateError'].includes(error?.name)) throw error;
        }),
      isAvailable: canNativeShare,
    },
  ],
]);
