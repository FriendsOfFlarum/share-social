import app from 'flarum/forum/app';
import ItemList from 'flarum/common/utils/ItemList';
import Button from 'flarum/common/components/Button';
import classList from 'flarum/common/utils/classList';
import { getNetworks } from '../../common/networks';
import type { NetworkDefinition } from '../../common/networks';
import { data, networkHandlers } from './share';
import type { ShareableDiscussion, ShareData } from './share';
import type Mithril from 'mithril';

export const getNetworkButton = ({
  network,
  discussion,
  isRounded = false,
}: {
  network: NetworkDefinition;
  discussion: ShareableDiscussion;
  isRounded?: boolean;
}): Mithril.Children => {
  return (
    <Button
      className={classList(`Button Button--block Share--${network.name}`, isRounded && 'Button--rounded')}
      icon={`${network.icon} fa-lg fa-fw`}
      onclick={() => onNetworkButtonClick(network.name, discussion)}
    >
      {app.translator.trans(network.label)}
    </Button>
  );
};

export const fillUrl = (template: string, shareData: ShareData): string =>
  template.replace(/{(url|title|description)}/g, (_, key: keyof ShareData) => encodeURIComponent(shareData[key]));

export const onNetworkButtonClick = (network: string, discussion: ShareableDiscussion): void => {
  const payload = data(discussion);
  const url = getNetworks().find(({ name }) => name === network)?.url;

  if (!url) {
    const handler = networkHandlers.get(network);

    if (!handler) return;

    // The executor runs at once, which browsers require of native sharing, and turns an exception into a rejection.
    new Promise<void>((resolve) => resolve(handler.action(payload, discussion))).catch((error) => {
      console.error(error);
      app.alerts.show({ type: 'error' }, app.translator.trans('fof-share-social.forum.share_error'));
    });
    return;
  }

  const width = 1000;
  const height = 500;
  const top = window.innerHeight / 2 - height / 2;
  const left = window.innerWidth / 2 - width / 2;
  const windowParams = `noopener, width=${width}, height=${height}, top=${top}, left=${left}, status=no, scrollbars=no, resizable=no`;

  window.open(fillUrl(url, payload), '_blank', windowParams);
};

const isAvailable = ({ name, url }: NetworkDefinition, discussion: ShareableDiscussion): boolean => {
  if (url) return true;

  const handler = networkHandlers.get(name);

  return !!handler && (handler.isAvailable?.(discussion) ?? true);
};

export const getNetworkButtons = (discussion: ShareableDiscussion, isRounded?: boolean): ItemList<Mithril.Children> => {
  const list = new ItemList<Mithril.Children>();
  const def: string = app.forum.attribute('fof-share-social.default');

  for (const network of getNetworks()) {
    if (isAvailable(network, discussion)) {
      list.add(network.name, getNetworkButton({ network, discussion, isRounded }));
    }
  }

  if (list.has(def)) {
    list.setPriority(def, 1000);
  }

  return list;
};
