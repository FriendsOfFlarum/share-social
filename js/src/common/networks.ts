import app from 'flarum/common/app';

export type NetworkDefinition = {
  name: string;
  /** Translation key. */
  label: string;
  icon: string;
  /** Null for a network that has an action instead. */
  url: string | null;
};

/**
 * The networks registered with the PHP `ShareNetworks` extender: every one in
 * the admin panel, and those that are enabled on the forum.
 */
export const getNetworks = (): NetworkDefinition[] => (app.data['fof-share-social.networks'] as NetworkDefinition[] | undefined) ?? [];
