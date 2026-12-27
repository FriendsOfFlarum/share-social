<?php

/*
 * This file is part of fof/share-social.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\ShareSocial\Tests\integration\extenders;

use Flarum\Settings\SettingsRepositoryInterface;
use Flarum\Testing\integration\TestCase;
use FoF\ShareSocial\Extend\ShareNetworks;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;

class ShareNetworksTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->extension('fof-share-social');
    }

    protected function threads(string $url = 'https://threads.example/post?text={title}'): ShareNetworks
    {
        return (new ShareNetworks())->add('threads', 'acme-threads.lib.threads', 'fab fa-threads', $url);
    }

    /**
     * The networks a page's payload describes, keyed by name.
     *
     * @return array<string, array<string, mixed>>
     */
    protected function pageNetworks(string $path, ?int $actorId = null): array
    {
        $html = $this->send(
            $this->request('GET', $path, $actorId ? ['authenticatedAs' => $actorId] : [])
        )->getBody()->getContents();

        $this->assertSame(1, preg_match('/<script id="flarum-json-payload" type="application\/json">(.*?)<\/script>/s', $html, $match));

        return array_column(json_decode($match[1], true)['fof-share-social.networks'], null, 'name');
    }

    #[Test]
    public function offers_an_added_network_to_admins_switched_off(): void
    {
        $this->extend($this->threads());

        $networks = $this->pageNetworks('/admin', 1);

        $this->assertSame([
            'name'  => 'threads',
            'label' => 'acme-threads.lib.threads',
            'icon'  => 'fab fa-threads',
            'url'   => 'https://threads.example/post?text={title}',
        ], $networks['threads']);
        $this->assertArrayHasKey('facebook', $networks);

        $defaults = $this->app()->getContainer()->make(SettingsRepositoryInterface::class)->all();
        $this->assertArrayHasKey('fof-share-social.networks.threads', $defaults);
        $this->assertFalse($defaults['fof-share-social.networks.threads']);
    }

    #[Test]
    public function opens_the_address_each_service_documents(): void
    {
        $urls = array_column($this->pageNetworks('/admin', 1), 'url', 'name');

        $this->assertSame('https://bsky.app/intent/compose?text={title}%0A{url}', $urls['bluesky']);
        $this->assertSame('https://share.joinmastodon.org/#text={title}%0A{url}', $urls['mastodon']);
        // Without index.html, QQ answers with an error page.
        $this->assertStringStartsWith('https://connect.qq.com/widget/shareqq/index.html?', $urls['qq']);

        foreach (array_filter($urls) as $url) {
            $this->assertStringStartsWith('https://', $url);
        }

        $this->assertSame(['native'], array_keys($urls, null, true));
    }

    #[Test]
    public function describes_only_enabled_networks_to_the_forum(): void
    {
        $this->extend($this->threads());
        $this->setting('fof-share-social.networks.threads', '1');
        $this->setting('fof-share-social.networks.bluesky', '1');

        $this->assertSame(['bluesky', 'threads'], array_keys($this->pageNetworks('/')));

        $response = $this->send($this->request('GET', '/api'));
        $attributes = json_decode($response->getBody()->getContents(), true)['data']['attributes'];

        $this->assertSame(['bluesky', 'threads'], $attributes['fof-share-social.networks']);
    }

    /**
     * A later version of this extension may add a network that another extension already provides.
     */
    #[Test]
    public function replaces_a_network_of_the_same_name(): void
    {
        $this->extend(
            $this->threads(),
            $this->threads('https://threads.example/new'),
            (new ShareNetworks())->add('facebook', 'acme.lib.facebook', 'fab fa-facebook-f')
        );

        $networks = $this->pageNetworks('/admin', 1);

        $this->assertSame('https://threads.example/new', $networks['threads']['url']);
        $this->assertSame('acme.lib.facebook', $networks['facebook']['label']);
        $this->assertNull($networks['facebook']['url']);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function invalidNames(): array
    {
        return [
            'a space'                         => ['my network'],
            'empty'                           => [''],
            'capitals'                        => ['Threads'],
            'too long for the settings table' => [str_repeat('a', 75)],
        ];
    }

    /**
     * The name ends up in a CSS class and in a setting's key, which some databases compare without regard to case.
     */
    #[Test]
    #[DataProvider('invalidNames')]
    public function refuses_an_invalid_name(string $name): void
    {
        $this->expectException(InvalidArgumentException::class);

        (new ShareNetworks())->add($name, 'acme.lib.network', 'fas fa-share');
    }
}
