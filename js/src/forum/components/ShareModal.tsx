import Form from 'flarum/common/components/Form';
import app from 'flarum/forum/app';
import Modal from 'flarum/common/components/Modal';
import type { IInternalModalAttrs } from 'flarum/common/components/Modal';
import Alert from 'flarum/common/components/Alert';
import Button from 'flarum/common/components/Button';
import Icon from 'flarum/common/components/Icon';
import ItemList from 'flarum/common/utils/ItemList';
import extractText from 'flarum/common/utils/extractText';
import Mithril from 'mithril';

import { getNetworkButtons } from '../util/networks';
import { ShareableDiscussion } from '../util/share';

export interface IShareModalAttrs extends IInternalModalAttrs {
  networks: string[];
  discussion: ShareableDiscussion;
}

export default class ShareModal extends Modal<IShareModalAttrs> {
  discussion!: ShareableDiscussion;
  copied: boolean = false;
  copyFailed: boolean = false;
  protected copiedTimeout?: number;

  oninit(vnode: Mithril.Vnode<IShareModalAttrs, this>) {
    super.oninit(vnode);

    this.discussion = this.attrs.discussion;
  }

  onremove(vnode: Mithril.VnodeDOM<IShareModalAttrs, this>) {
    super.onremove(vnode);

    clearTimeout(this.copiedTimeout);
  }

  className(): string {
    return 'FofShareSocialModal Modal--small';
  }

  title(): Mithril.Children {
    return app.translator.trans('fof-share-social.forum.modal.title');
  }

  content(): Mithril.Children {
    return (
      <div className="Modal-body">
        <Form className="Form--centered">
          <div className="Form-group">{this.shareItems().toArray()}</div>
        </Form>
      </div>
    );
  }

  shareItems(): ItemList<Mithril.Children> {
    const items = getNetworkButtons(this.discussion, true);
    const plainCopy = app.forum.attribute('fof-share-social.plain-copy');

    if (plainCopy) {
      // Beside the button rather than in the modal's header, which can be scrolled out of view.
      if (this.copyFailed) {
        items.add(
          'copy-error',
          <Alert type="error" className="ShareUrl-error" role="alert" dismissible={false}>
            {app.translator.trans('fof-share-social.forum.modal.copy_error')}
          </Alert>
        );
      }

      items.add(
        'plain-copy',
        <div className="ShareUrl">
          <input
            className="FormControl"
            type="text"
            readonly
            aria-label={extractText(app.translator.trans('fof-share-social.forum.modal.url_label'))}
            value={this.discussion.shareUrl()}
            onfocus={(e: FocusEvent) => (e.target as HTMLInputElement).select()}
          />
          <Button
            className={'Button Button--primary'}
            aria-label={app.translator.trans('fof-share-social.forum.modal.copy_button')}
            onclick={this.copy.bind(this)}
          >
            <Icon name={this.copied ? 'fas fa-check' : 'fas fa-copy'} />
          </Button>
          <span className="visually-hidden" role="status">
            {this.copied && app.translator.trans('fof-share-social.forum.modal.copy_success')}
          </span>
        </div>
      );
    }

    return items;
  }

  async copy() {
    try {
      await navigator.clipboard.writeText(this.discussion.shareUrl());
      this.onCopied();
    } catch {
      this.onCopyFailed();
    }

    m.redraw();
  }

  onCopied() {
    this.copyFailed = false;
    this.copied = true;

    clearTimeout(this.copiedTimeout);
    this.copiedTimeout = window.setTimeout(() => {
      this.copied = false;
      m.redraw();
    }, 3000);
  }

  onCopyFailed() {
    this.copied = false;
    this.copyFailed = true;
  }
}
