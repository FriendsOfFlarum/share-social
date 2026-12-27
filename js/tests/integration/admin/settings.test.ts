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

it('has a switch for every network, after the general settings', () => {
  const networks = settings().filter(({ setting }) => setting?.startsWith('fof-share-social.networks.'));

  expect(networks.map(({ setting }) => setting)).toEqual(['fof-share-social.networks.facebook', 'fof-share-social.networks.acme']);
  expect(networks[1]).toMatchObject({ type: 'boolean', label: ['Acme'] });
  expect(settings().slice(-2)).toEqual(networks);
});

it('offers every network as the default', () => {
  const select = settings().find(({ setting }) => setting === 'fof-share-social.default-option');

  expect(Object.keys((select as { options: object }).options)).toEqual(['', 'facebook', 'acme']);
});
