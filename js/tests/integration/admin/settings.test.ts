import bootstrapAdmin from '@flarum/jest-config/src/bootstrap/admin';
import app from 'flarum/admin/app';
import type { SettingConfigInternal } from 'flarum/admin/utils/AdminRegistry';
import extend from '../../../src/admin/extend';

const definition = (name: string, label: string) => ({ name, label, icon: 'fab fa-test', url: 'https://example.com/?u={url}' });

beforeAll(() => {
  bootstrapAdmin({
    'fof-share-social.networks': [definition('facebook', 'fof-share-social.lib.networks.facebook'), definition('acme', 'acme.lib.acme')],
  });
  app.translator.addTranslations({ 'acme.lib.acme': 'Acme' });
  app.bootExtensions({ 'fof-share-social': { extend } });
  app.boot();
});

const settings = (): SettingConfigInternal[] => app.registry.getSettings('fof-share-social')!;

const layout = () =>
  app.registry.getTabs('fof-share-social').map(({ id: tab }) => [
    tab,
    app.registry
      .getSections('fof-share-social')
      .filter((section) => section.tab === tab)
      .map(({ id }) => [
        id,
        settings()
          .filter(({ section }) => section === id)
          .map(({ setting }) => setting),
      ]),
  ]);

it('has a switch for every network, on a tab after the general settings', () => {
  expect(layout()).toEqual([
    [
      'general',
      [
        ['button', ['fof-share-social.default-option']],
        ['link', ['fof-share-social.canonical-urls', 'fof-share-social.plain-copy']],
      ],
    ],
    ['networks', [['networks', ['fof-share-social.networks.facebook', 'fof-share-social.networks.acme']]]],
  ]);
  expect(settings().find(({ setting }) => setting === 'fof-share-social.networks.acme')).toMatchObject({ type: 'boolean', label: ['Acme'] });
});

it('puts every setting in a section, so none lands on a tab by accident', () => {
  const sections = app.registry.getSections('fof-share-social').map(({ id }) => id);

  settings().forEach(({ section }) => expect(sections).toContain(section));
});

it('offers every network as the default', () => {
  const select = settings().find(({ setting }) => setting === 'fof-share-social.default-option');

  expect(Object.keys((select as { options: object }).options)).toEqual(['', 'facebook', 'acme']);
});
