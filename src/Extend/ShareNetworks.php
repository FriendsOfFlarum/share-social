<?php

/*
 * This file is part of fof/share-social.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\ShareSocial\Extend;

use Flarum\Extend\ExtenderInterface;
use Flarum\Extension\Extension;
use FoF\ShareSocial\Network;
use Illuminate\Contracts\Container\Container;
use Illuminate\Support\Collection;
use InvalidArgumentException;

/**
 * Adds networks to the share button. Each gets a switch on the admin page, and is off until an admin turns it on.
 */
class ShareNetworks implements ExtenderInterface
{
    /** @var array<string, Network> */
    protected array $networks = [];

    /**
     * Add a network, or replace the one with the same name.
     *
     * @param string      $name  Lowercase letters, digits, hyphens and underscores, up to 74 characters. The button gets the CSS class `Share--{name}`.
     * @param string      $label Translation key. It must be in a `lib` namespace, such as `acme-threads.lib.threads`.
     * @param string      $icon  Font Awesome classes, such as `fab fa-threads`.
     * @param string|null $url   The address to open. `{url}`, `{title}` and `{description}` are filled in, encoded.
     *                           Leave it out for a network that the JavaScript `ShareNetworks` extender gives an action.
     */
    public function add(string $name, string $label, string $icon, ?string $url = null): self
    {
        // The settings table holds keys of up to 100 characters, 26 of which are the prefix.
        if (!preg_match('/^[a-z0-9_-]{1,74}$/D', $name)) {
            throw new InvalidArgumentException("Invalid share network name '$name': use up to 74 lowercase letters, digits, hyphens and underscores.");
        }

        $this->networks[$name] = new Network($name, $label, $icon, $url);

        return $this;
    }

    public function extend(Container $container, ?Extension $extension = null): void
    {
        $container->extend('fof-share-social.networks', fn (array $networks): array => array_replace($networks, $this->networks));

        // Extend\Settings throws when a setting already has a default, which a replaced network's does.
        $container->extend('flarum.settings.default', function (Collection $defaults) use ($container, $extension): Collection {
            foreach ($this->networks as $network) {
                $key = $network->settingKey();

                if ($defaults->has($key)) {
                    continue;
                }

                $defaults->put($key, false);

                // Bound from Flarum 2.1.
                if ($extension !== null && $container->bound('flarum.settings.default.extensions')) {
                    $container->make('flarum.settings.default.extensions')->put($key, ['extension' => $extension->getId(), 'declarative' => false]);
                }
            }

            return $defaults;
        });
    }
}
