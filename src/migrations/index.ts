import * as migration_20261213_203233_bootstrap_payload_schema from './20261213_203233_bootstrap_payload_schema';
import * as migration_20261213_204153_add_admin_catalogue_commerce_roles from './20261213_204153_add_admin_catalogue_commerce_roles';
import * as migration_20261213_205300_add_lead_idempotency from './20261213_205300_add_lead_idempotency';
import * as migration_20261213_210500_add_editorial_articles from './20261213_210500_add_editorial_articles';
import * as migration_20261214_021227_add_site_settings from './20261214_021227_add_site_settings';
import * as migration_20261214_021401_add_shop_navigation from './20261214_021401_add_shop_navigation';
import * as migration_20261214_134000_add_legacy_pages from './20261214_134000_add_legacy_pages';
import * as migration_20261215_220000_protect_payload_tables from './20261215_220000_protect_payload_tables';
import * as migration_20261216_131003_add_media_storage from './20261216_131003_add_media_storage';

export const migrations = [
  {
    up: migration_20261213_203233_bootstrap_payload_schema.up,
    down: migration_20261213_203233_bootstrap_payload_schema.down,
    name: '20261213_203233_bootstrap_payload_schema',
  },
  {
    up: migration_20261213_204153_add_admin_catalogue_commerce_roles.up,
    down: migration_20261213_204153_add_admin_catalogue_commerce_roles.down,
    name: '20261213_204153_add_admin_catalogue_commerce_roles',
  },
  {
    up: migration_20261213_205300_add_lead_idempotency.up,
    down: migration_20261213_205300_add_lead_idempotency.down,
    name: '20261213_205300_add_lead_idempotency',
  },
  {
    up: migration_20261213_210500_add_editorial_articles.up,
    down: migration_20261213_210500_add_editorial_articles.down,
    name: '20261213_210500_add_editorial_articles',
  },
  {
    up: migration_20261214_021227_add_site_settings.up,
    down: migration_20261214_021227_add_site_settings.down,
    name: '20261214_021227_add_site_settings',
  },
  {
    up: migration_20261214_021401_add_shop_navigation.up,
    down: migration_20261214_021401_add_shop_navigation.down,
    name: '20261214_021401_add_shop_navigation',
  },
  {
    up: migration_20261214_134000_add_legacy_pages.up,
    down: migration_20261214_134000_add_legacy_pages.down,
    name: '20261214_134000_add_legacy_pages',
  },
  {
    up: migration_20261215_220000_protect_payload_tables.up,
    down: migration_20261215_220000_protect_payload_tables.down,
    name: '20261215_220000_protect_payload_tables',
  },
  {
    up: migration_20261216_131003_add_media_storage.up,
    down: migration_20261216_131003_add_media_storage.down,
    name: '20261216_131003_add_media_storage'
  },
];
