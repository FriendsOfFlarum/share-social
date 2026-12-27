import type ForumApplication from 'flarum/forum/ForumApplication';
import type IExtender from 'flarum/common/extenders/IExtender';
import type { IExtensionModule } from 'flarum/common/extenders/IExtender';

import { networkHandlers } from '../util/share';
import type { NetworkAction, NetworkHandler } from '../util/share';

/**
 * Gives a network an action, for one that can't be shared to by opening an address.
 *
 * The network itself is added with the PHP `ShareNetworks` extender, without an address: a network with one opens it.
 */
export default class ShareNetworks implements IExtender<ForumApplication> {
  protected handlers = new Map<string, NetworkHandler>();

  /**
   * @param name The name the network was added with.
   * @param action Shares the discussion. Readers see an error message when it throws, or its promise is rejected.
   * @param isAvailable Whether this browser can use the network. It runs on every redraw, so keep it cheap.
   */
  action(name: string, action: NetworkAction, isAvailable?: NetworkHandler['isAvailable']): this {
    this.handlers.set(name, { action, isAvailable });

    return this;
  }

  extend(app: ForumApplication, extension: IExtensionModule): void {
    this.handlers.forEach((handler, name) => networkHandlers.set(name, handler));
  }
}
