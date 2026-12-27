<?php

/*
 * This file is part of fof/share-social.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\ShareSocial\Tests\integration\api;

use Flarum\Settings\SettingsRepositoryInterface;
use Flarum\Testing\integration\TestCase;
use PHPUnit\Framework\Attributes\Test;

class ForumSettingsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->extension('fof-share-social');
    }

    /**
     * @return array<string, mixed>
     */
    protected function forumAttributes(): array
    {
        $response = $this->send($this->request('GET', '/api'));

        return json_decode($response->getBody()->getContents(), true)['data']['attributes'];
    }

    #[Test]
    public function offers_only_plain_copy_on_a_new_install(): void
    {
        $attributes = $this->forumAttributes();

        $this->assertSame([], $attributes['fof-share-social.networks']);
        $this->assertTrue($attributes['fof-share-social.plain-copy']);
        $this->assertEmpty($attributes['fof-share-social.default']);
    }

    /**
     * The browser would read a stored '0' as true.
     */
    #[Test]
    public function sends_plain_copy_as_a_boolean(): void
    {
        $this->setting('fof-share-social.plain-copy', '0');

        $this->assertFalse($this->forumAttributes()['fof-share-social.plain-copy']);
    }

    #[Test]
    public function lists_the_enabled_networks(): void
    {
        $this->setting('fof-share-social.networks.native', '1');
        $this->setting('fof-share-social.networks.facebook', '1');
        $this->setting('fof-share-social.networks.reddit', '0');

        $this->assertSame(['facebook', 'native'], $this->forumAttributes()['fof-share-social.networks']);
    }

    /**
     * The admin page counts a setting without a default as an unsaved change.
     */
    #[Test]
    public function every_setting_on_the_admin_page_has_a_default(): void
    {
        $source = file_get_contents(__DIR__.'/../../../js/src/admin/extend.ts');

        preg_match_all("/setting: '(fof-share-social\.[^']+)'/", $source, $settings);

        $this->assertNotEmpty($settings[1]);

        $container = $this->app()->getContainer();
        $networks = array_keys($container->make('fof-share-social.networks'));

        $this->assertContains('bluesky', $networks);
        $this->assertContains('mastodon', $networks);

        $keys = [...$settings[1], ...array_map(fn (string $network) => "fof-share-social.networks.$network", $networks)];
        $registered = array_keys($container->make(SettingsRepositoryInterface::class)->all());

        $this->assertSame([], array_values(array_diff($keys, $registered)));
    }
}
