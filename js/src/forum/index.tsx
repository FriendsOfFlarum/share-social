import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import type Mithril from 'mithril';
import DiscussionPage from 'flarum/forum/components/DiscussionPage';
import Button from 'flarum/common/components/Button';
import SplitDropdown from 'flarum/common/components/SplitDropdown';

import type { ShareableDiscussion } from './util/share';
import { getNetworkButtons } from './util/networks';

export { default as extend } from './extend';

app.initializers.add('fof/share-social', () => {
  extend(DiscussionPage.prototype, 'sidebarItems', function (items) {
    const page = this as unknown as { discussion: ShareableDiscussion | null };
    const discussion = page.discussion;

    if (!discussion) return;

    const networks: string[] = app.forum.attribute('fof-share-social.networks');
    const def: string = app.forum.attribute('fof-share-social.default');

    const buttons = getNetworkButtons(discussion);

    if (buttons.has(def)) {
      // Use default share button text for native sharing
      if (def === 'native') {
        (buttons.get('native') as Mithril.Vnode).children = [app.translator.trans('fof-share-social.forum.discussion.share_button')];
      }

      items.add(
        'share-social',
        <SplitDropdown
          icon="fas fa-share-alt"
          buttonClassName="Button--share"
          accessibleToggleLabel={app.translator.trans('fof-share-social.forum.discussion.share_dropdown_accessible_label')}
          lazyDraw={true}
        >
          {buttons.toArray()}
        </SplitDropdown>
      );
    } else if (!buttons.isEmpty() || app.forum.attribute('fof-share-social.plain-copy')) {
      items.add(
        'share-social',
        <Button
          class="Button Button--share"
          icon="fas fa-share-alt"
          onclick={() =>
            app.modal.show(() => import('./components/ShareModal'), {
              networks,
              discussion,
            })
          }
        >
          {app.translator.trans('fof-share-social.forum.discussion.share_button')}
        </Button>,
        -1
      );
    }
  });
});
