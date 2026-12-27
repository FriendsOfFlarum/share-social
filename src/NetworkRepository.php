<?php

/*
 * This file is part of fof/share-social.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\ShareSocial;

use Flarum\Settings\SettingsRepositoryInterface;
use Illuminate\Contracts\Container\Container;

class NetworkRepository
{
    public function __construct(
        protected Container $container,
        protected SettingsRepositoryInterface $settings
    ) {
    }

    /**
     * @return list<Network>
     */
    public function all(): array
    {
        return array_values($this->container->make('fof-share-social.networks'));
    }

    /**
     * @return list<Network>
     */
    public function enabled(): array
    {
        return array_values(array_filter(
            $this->all(),
            fn (Network $network) => (bool) $this->settings->get($network->settingKey())
        ));
    }
}
