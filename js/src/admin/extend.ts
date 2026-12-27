import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';
import { getNetworks } from '../common/networks';
import NetworkSettings from './extenders/NetworkSettings';
import type { SelectFieldComponentOptions } from 'flarum/common/components/FormGroup';

export default [
  new Extend.Admin()
    .tab(
      () => ({
        id: 'general',
        icon: 'fas fa-sliders-h',
        label: app.translator.trans('fof-share-social.admin.tabs.general'),
      }),
      20
    )
    .tab(
      () => ({
        id: 'networks',
        icon: 'fas fa-share-alt',
        label: app.translator.trans('fof-share-social.admin.tabs.networks'),
      }),
      10
    )
    .section(
      () => ({
        id: 'button',
        tab: 'general',
        icon: 'fas fa-share-square',
        label: app.translator.trans('fof-share-social.admin.sections.button.label'),
        description: app.translator.trans('fof-share-social.admin.sections.button.description'),
      }),
      20
    )
    .section(
      () => ({
        id: 'link',
        tab: 'general',
        icon: 'fas fa-link',
        label: app.translator.trans('fof-share-social.admin.sections.link.label'),
        description: app.translator.trans('fof-share-social.admin.sections.link.description'),
      }),
      10
    )
    .section(() => ({
      id: 'networks',
      tab: 'networks',
      icon: 'fas fa-globe',
      label: app.translator.trans('fof-share-social.admin.sections.networks.label'),
      description: app.translator.trans('fof-share-social.admin.sections.networks.description'),
    }))
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.canonical-urls'),
      setting: 'fof-share-social.canonical-urls',
      section: 'link',
      type: 'boolean',
    }))
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.plain-copy'),
      setting: 'fof-share-social.plain-copy',
      section: 'link',
      type: 'boolean',
    }))
    .setting(() => ({
      label: app.translator.trans('fof-share-social.admin.settings.default-option'),
      help: app.translator.trans('fof-share-social.admin.settings.default-option-help'),
      setting: 'fof-share-social.default-option',
      section: 'button',
      type: 'select',
      options: getNetworks().reduce(
        (o, network) => {
          o[network.name] = app.translator.trans(network.label);
          return o;
        },
        { '': '' } as SelectFieldComponentOptions['options']
      ),
    })),
  new NetworkSettings(),
];
