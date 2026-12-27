import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';
import { getNetworks } from '../common/networks';
import NetworkSettings from './extenders/NetworkSettings';
import type { SelectFieldComponentOptions } from 'flarum/common/components/FormGroup';

export default [
  new Extend.Admin() //
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.canonical-urls'),
      setting: 'fof-share-social.canonical-urls',
      type: 'boolean',
    }))
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.plain-copy'),
      setting: 'fof-share-social.plain-copy',
      type: 'boolean',
    }))
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.default-option'),
      help: app.translator.trans('fof-share-social.admin.settings.default-option-help'),
      setting: 'fof-share-social.default-option',
      type: 'select',
      options: getNetworks().reduce(
        (o, network) => {
          o[network.name] = app.translator.trans(network.label);
          return o;
        },
        { '': '' } as SelectFieldComponentOptions['options']
      ),
    }))
    .customSetting(() => m('hr')),
  new NetworkSettings(),
];
