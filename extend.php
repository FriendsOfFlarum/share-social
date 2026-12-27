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

use Flarum\Api\Resource;
use Flarum\Api\Schema;
use Flarum\Discussion\Discussion;
use Flarum\Extend;
use Flarum\Http\SlugManager;
use Flarum\Http\UrlGenerator;
use Flarum\Settings\SettingsRepositoryInterface;

$networks = ['facebook', 'twitter', 'linkedin', 'reddit', 'whatsapp', 'telegram', 'vkontakte', 'odnoklassniki', 'my_mail', 'qq', 'qzone', 'native'];

$settings = (new Extend\Settings())
    ->default('fof-share-social.plain-copy', true)
    ->default('fof-share-social.canonical-urls', false)
    ->default('fof-share-social.default-option', '')
    ->serializeToForum('fof-share-social.plain-copy', 'fof-share-social.plain-copy', 'boolval')
    ->serializeToForum('fof-share-social.default', 'fof-share-social.default-option');

foreach ($networks as $network) {
    $settings->default('fof-share-social.networks.'.$network, false);
}

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->jsDirectory(__DIR__.'/js/dist/forum')
        ->css(__DIR__.'/resources/less/forum.less'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/resources/less/admin.less'),

    new Extend\Locales(__DIR__.'/resources/locale'),

    $settings,

    (new Extend\ApiResource(Resource\ForumResource::class))
        ->fields(fn () => [
            Schema\Arr::make('fof-share-social.networks')
                ->get(function () use ($networks) {
                    /** @var SettingsRepositoryInterface $settings */
                    $settings = resolve(SettingsRepositoryInterface::class);

                    return array_values(array_filter(
                        $networks,
                        fn (string $network) => $settings->get('fof-share-social.networks.'.$network)
                    ));
                }),
        ]),

    (new Extend\ApiResource(Resource\DiscussionResource::class))
        ->fields(fn () => [
            Schema\Str::make('shareUrl')
                ->get(function (Discussion $discussion) {
                    /** @var SettingsRepositoryInterface $settings */
                    $settings = resolve(SettingsRepositoryInterface::class);
                    /** @var UrlGenerator $url */
                    $url = resolve(UrlGenerator::class);

                    $slug = $settings->get('fof-share-social.canonical-urls')
                        ? resolve(SlugManager::class)->forResource(Discussion::class)->toSlug($discussion)
                        : (string) $discussion->id;

                    return $url->to('forum')->route('discussion', ['id' => $slug]);
                }),
        ]),
];
