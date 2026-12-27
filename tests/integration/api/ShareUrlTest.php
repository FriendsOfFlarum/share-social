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

use Flarum\Discussion\Discussion;
use Flarum\Post\Post;
use Flarum\Testing\integration\RetrievesAuthorizedUsers;
use Flarum\Testing\integration\TestCase;
use PHPUnit\Framework\Attributes\Test;

class ShareUrlTest extends TestCase
{
    use RetrievesAuthorizedUsers;

    protected function setUp(): void
    {
        parent::setUp();

        $this->extension('fof-share-social');

        $this->prepareDatabase([
            Discussion::class => [
                ['id' => 1, 'title' => 'Hello World', 'slug' => 'hello-world', 'created_at' => '2026-01-01 00:00:00', 'user_id' => 1, 'first_post_id' => 1, 'comment_count' => 1],
                ['id' => 2, 'title' => '日本語のタイトル', 'slug' => '', 'created_at' => '2026-01-01 00:00:00', 'user_id' => 1, 'first_post_id' => 2, 'comment_count' => 1],
            ],
            Post::class => [
                ['id' => 1, 'number' => 1, 'discussion_id' => 1, 'created_at' => '2026-01-01 00:00:00', 'user_id' => 1, 'type' => 'comment', 'content' => '<t><p>Hello</p></t>'],
                ['id' => 2, 'number' => 1, 'discussion_id' => 2, 'created_at' => '2026-01-01 00:00:00', 'user_id' => 1, 'type' => 'comment', 'content' => '<t><p>Hello</p></t>'],
            ],
        ]);
    }

    protected function shareUrl(int $id): string
    {
        $response = $this->send($this->request('GET', "/api/discussions/$id"));
        $body = json_decode($response->getBody()->getContents(), true);

        $this->assertSame(200, $response->getStatusCode());

        return $body['data']['attributes']['shareUrl'];
    }

    #[Test]
    public function shares_the_short_address_by_default(): void
    {
        $this->assertSame('http://localhost/d/1', $this->shareUrl(1));
    }

    #[Test]
    public function shares_the_discussion_slug_with_canonical_urls(): void
    {
        $this->setting('fof-share-social.canonical-urls', '1');

        $this->assertSame('http://localhost/d/1-hello-world', $this->shareUrl(1));
    }

    #[Test]
    public function canonical_urls_leave_out_an_empty_slug(): void
    {
        $this->setting('fof-share-social.canonical-urls', '1');

        $this->assertSame('http://localhost/d/2', $this->shareUrl(2));
    }

    #[Test]
    public function canonical_urls_follow_the_slug_driver_of_the_forum(): void
    {
        $this->setting('fof-share-social.canonical-urls', '1');
        $this->setting('slug_driver_'.Discussion::class, 'utf8');

        $this->assertSame('http://localhost/d/2-日本語のタイトル', $this->shareUrl(2));
    }
}
