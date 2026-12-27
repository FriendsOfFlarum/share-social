import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';
import type AdminApplication from 'flarum/admin/AdminApplication';
import type IExtender from 'flarum/common/extenders/IExtender';
import type { IExtensionModule } from 'flarum/common/extenders/IExtender';

import { getNetworks } from '../../common/networks';

/**
 * A switch for each network. They're only known once the page's payload has
 * loaded, which is after `extend.ts` has been evaluated.
 */
export default class NetworkSettings implements IExtender<AdminApplication> {
  extend(admin: AdminApplication, extension: IExtensionModule): void {
    const settings = new Extend.Admin();

    for (const { name, label } of getNetworks()) {
      settings.setting(() => ({
        label: app.translator.trans(label),
        setting: `fof-share-social.networks.${name}`,
        section: 'networks',
        type: 'boolean',
      }));
    }

    settings.extend(admin, extension);
  }
}
