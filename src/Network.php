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

class Network
{
    /**
     * @param string      $name  Identifies the network in settings and CSS classes.
     * @param string      $label Translation key, in a `lib` namespace so both frontends have it.
     * @param string      $icon  Font Awesome classes.
     * @param string|null $url   Share address with `{url}`, `{title}` and `{description}` placeholders, or null when
     *                           the network has a JavaScript action.
     */
    public function __construct(
        public readonly string $name,
        public readonly string $label,
        public readonly string $icon,
        public readonly ?string $url = null
    ) {
    }

    public function settingKey(): string
    {
        return 'fof-share-social.networks.'.$this->name;
    }
}
