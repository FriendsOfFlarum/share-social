import Discussion from 'flarum/common/models/Discussion';
export type ShareData = {
    url: string;
    title: string;
    description: string;
};
export type ShareableDiscussion = Discussion & {
    shareUrl: () => string;
};
export type NetworkAction = (data: ShareData, discussion: ShareableDiscussion) => void | Promise<void>;
export type NetworkHandler = {
    action: NetworkAction;
    isAvailable?: (discussion: ShareableDiscussion) => boolean;
};
export declare const data: (discussion: ShareableDiscussion) => ShareData;
export declare const getNativeData: ({ title, description, url }: ShareData) => {
    title: string;
    text: string;
    url: string;
};
export declare const canNativeShare: (discussion: ShareableDiscussion) => boolean;
/**
 * What networks without an address do. Other extensions add theirs with the `ShareNetworks` extender.
 */
export declare const networkHandlers: Map<string, NetworkHandler>;
