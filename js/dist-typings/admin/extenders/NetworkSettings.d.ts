import type AdminApplication from 'flarum/admin/AdminApplication';
import type IExtender from 'flarum/common/extenders/IExtender';
import type { IExtensionModule } from 'flarum/common/extenders/IExtender';
/**
 * A switch for each network. They're only known once the page's payload has
 * loaded, which is after `extend.ts` has been evaluated.
 */
export default class NetworkSettings implements IExtender<AdminApplication> {
    extend(admin: AdminApplication, extension: IExtensionModule): void;
}
