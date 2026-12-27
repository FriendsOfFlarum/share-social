# Share Social by FriendsOfFlarum

![License](https://img.shields.io/badge/license-MIT-blue.svg) [![Latest Stable Version](https://img.shields.io/packagist/v/fof/share-social.svg)](https://packagist.org/packages/fof/share-social)

A [Flarum](http://flarum.org) extension. Add a button to share discussions through social networks. Original by @Avatar4eg.

<details> 
  <summary>Screenshots </summary>
  
  <img src="https://i.imgur.com/k11HnSI.png" alt="share modal" width="300" />
  <img src="https://i.imgur.com/EBLh4zG.jpg" alt="settings" width="300" />
</details>

### Installation

Requires Flarum 2.1 or later.

```sh
composer require fof/share-social
```

### Updating

```sh
composer update fof/share-social
```

### Adding a network

Other extensions, or your forum's own `extend.php`, can add networks. An added network gets a switch on the Networks tab of this extension's settings page, and is off until an admin turns it on.

```php
use Flarum\Extend;
use FoF\ShareSocial\Extend\ShareNetworks;

return [
    (new Extend\Conditional())
        ->whenExtensionEnabled('fof-share-social', fn () => [
            (new ShareNetworks())
                ->add(
                    'threads',                   // the name: lowercase letters, digits, hyphens and underscores
                    'acme-threads.lib.threads',  // the label's translation key, which must be in a `lib` namespace
                    'fab fa-threads',            // the icon
                    'https://www.threads.com/intent/post?text={title}&url={url}'
                ),
        ]),
];
```

`{url}`, `{title}` and `{description}` (the start of the first post) are filled in, encoded for a URL. Using the name of an existing network replaces that network. List `fof/share-social` in `require`, or in `extra.flarum-extension.optional-dependencies`, so that your extension loads after it.

The button has the class `Share--{name}`. To give it the network's colours:

```less
.item-share-social, .FofShareSocialModal {
  .Share--threads {
    .Button--color(#fff, #000);
  }
}
```

For a network that isn't just an address to open, leave the address out and give it an action in your extension's `js/src/forum/extend.ts`. The optional last argument says whether the reader's browser can use it. The check for `fof-share-social` keeps your extension working on forums without this one.

```ts
import app from 'flarum/forum/app';
import ShareNetworks from 'ext:fof/share-social/forum/extenders/ShareNetworks';

export default [
  ...('fof-share-social' in flarum.extensions
    ? [
        new ShareNetworks().action(
          'qr-code',
          ({ url, title, description }, discussion) => {
            app.modal.show(() => import('./components/QrCodeModal'), { url });
          },
          (discussion) => true
        ),
      ]
    : []),
];
```

### Links

- [Packagist](https://packagist.org/packages/fof/share-social)
- [GitHub](https://github.com/FriendsOfFlarum/share-social)
- [Avatar4eg's Share Social](https://github.com/Avatar4eg/flarum-ext-share-social)

An extension by [FriendsOfFlarum](https://github.com/FriendsOfFlarum).
