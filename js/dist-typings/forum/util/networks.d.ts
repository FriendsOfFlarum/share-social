import ItemList from 'flarum/common/utils/ItemList';
import type { NetworkDefinition } from '../../common/networks';
import type { ShareableDiscussion, ShareData } from './share';
import type Mithril from 'mithril';
export declare const getNetworkButton: ({ network, discussion, isRounded, }: {
    network: NetworkDefinition;
    discussion: ShareableDiscussion;
    isRounded?: boolean;
}) => Mithril.Children;
export declare const fillUrl: (template: string, shareData: ShareData) => string;
export declare const onNetworkButtonClick: (network: string, discussion: ShareableDiscussion) => void;
export declare const getNetworkButtons: (discussion: ShareableDiscussion, isRounded?: boolean) => ItemList<Mithril.Children>;
