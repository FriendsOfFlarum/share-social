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
use Flarum\Frontend\Document;
use Flarum\Http\SlugManager;
use Flarum\Http\UrlGenerator;
use Flarum\Settings\SettingsRepositoryInterface;
use FoF\ShareSocial\Extend\ShareNetworks;

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->jsDirectory(__DIR__.'/js/dist/forum')
        ->css(__DIR__.'/resources/less/forum.less')
        ->content(function (Document $document) {
            $document->payload['fof-share-social.networks'] = resolve(NetworkRepository::class)->enabled();
        }),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/resources/less/admin.less')
        ->content(function (Document $document) {
            $document->payload['fof-share-social.networks'] = resolve(NetworkRepository::class)->all();
        }),

    new Extend\Locales(__DIR__.'/resources/locale'),

    (new Extend\ServiceProvider())
        ->register(ShareSocialServiceProvider::class),

    (new Extend\Settings())
        ->default('fof-share-social.plain-copy', true)
        ->default('fof-share-social.canonical-urls', false)
        ->default('fof-share-social.default-option', '')
        ->serializeToForum('fof-share-social.plain-copy', 'fof-share-social.plain-copy', 'boolval')
        ->serializeToForum('fof-share-social.default', 'fof-share-social.default-option'),

    (new ShareNetworks())
        ->add('facebook', 'fof-share-social.lib.networks.facebook', 'fab fa-facebook', 'https://www.facebook.com/sharer/sharer.php?u={url}')
        ->add('twitter', 'fof-share-social.lib.networks.twitter', 'fab fa-x-twitter', 'https://x.com/intent/tweet?url={url}&text={title}')
        // https://docs.bsky.app/docs/advanced-guides/intent-links
        ->add('bluesky', 'fof-share-social.lib.networks.bluesky', 'fab fa-bluesky', 'https://bsky.app/intent/compose?text={title}%0A{url}')
        // Mastodon's own share page, which asks for the reader's server: https://github.com/mastodon/share
        ->add('mastodon', 'fof-share-social.lib.networks.mastodon', 'fab fa-mastodon', 'https://share.joinmastodon.org/#text={title}%0A{url}')
        ->add('linkedin', 'fof-share-social.lib.networks.linkedin', 'fab fa-linkedin', 'https://www.linkedin.com/sharing/share-offsite/?url={url}')
        ->add('reddit', 'fof-share-social.lib.networks.reddit', 'fab fa-reddit', 'https://www.reddit.com/submit?url={url}&title={title}')
        ->add('whatsapp', 'fof-share-social.lib.networks.whatsapp', 'fab fa-whatsapp', 'https://api.whatsapp.com/send/?phone&text={title}%20{url}')
        ->add('telegram', 'fof-share-social.lib.networks.telegram', 'fab fa-telegram', 'https://telegram.me/share/url?url={url}&text={title}')
        ->add('vkontakte', 'fof-share-social.lib.networks.vkontakte', 'fab fa-vk', 'https://vk.com/share.php?url={url}&title={title}&description={description}')
        ->add('odnoklassniki', 'fof-share-social.lib.networks.odnoklassniki', 'fab fa-odnoklassniki', 'https://connect.ok.ru/offer?url={url}')
        ->add('my_mail', 'fof-share-social.lib.networks.my_mail', 'fas fa-at', 'https://connect.mail.ru/share?url={url}&title={title}&description={description}')
        ->add('qq', 'fof-share-social.lib.networks.qq', 'fab fa-qq', 'https://connect.qq.com/widget/shareqq/index.html?url={url}&title={title}')
        ->add('qzone', 'fof-share-social.lib.networks.qzone', 'fas fa-star', 'https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url={url}&summary={description}&title={title}')
        ->add('native', 'fof-share-social.lib.networks.native', 'fas fa-share-square'),

    (new Extend\ApiResource(Resource\ForumResource::class))
        ->fields(fn () => [
            Schema\Arr::make('fof-share-social.networks')
                ->get(fn () => array_column(resolve(NetworkRepository::class)->enabled(), 'name')),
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
