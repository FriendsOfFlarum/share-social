import Modal from 'flarum/common/components/Modal';
import type { IInternalModalAttrs } from 'flarum/common/components/Modal';
import ItemList from 'flarum/common/utils/ItemList';
import Mithril from 'mithril';
import { ShareableDiscussion } from '../util/share';
export interface IShareModalAttrs extends IInternalModalAttrs {
    networks: string[];
    discussion: ShareableDiscussion;
}
export default class ShareModal extends Modal<IShareModalAttrs> {
    discussion: ShareableDiscussion;
    copied: boolean;
    copyFailed: boolean;
    protected copiedTimeout?: number;
    oninit(vnode: Mithril.Vnode<IShareModalAttrs, this>): void;
    onremove(vnode: Mithril.VnodeDOM<IShareModalAttrs, this>): void;
    className(): string;
    title(): Mithril.Children;
    content(): Mithril.Children;
    shareItems(): ItemList<Mithril.Children>;
    copy(): Promise<void>;
    onCopied(): void;
    onCopyFailed(): void;
}
