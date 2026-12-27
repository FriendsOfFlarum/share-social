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
export declare const getNetworks: () => NetworkDefinition[];
