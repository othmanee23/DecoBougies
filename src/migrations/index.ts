import * as migration_20261213_203233_bootstrap_payload_schema from './20261213_203233_bootstrap_payload_schema';
import * as migration_20261213_204153_add_admin_catalogue_commerce_roles from './20261213_204153_add_admin_catalogue_commerce_roles';
import * as migration_20261213_205300_add_lead_idempotency from './20261213_205300_add_lead_idempotency';

export const migrations = [
  {
    up: migration_20261213_203233_bootstrap_payload_schema.up,
    down: migration_20261213_203233_bootstrap_payload_schema.down,
    name: '20261213_203233_bootstrap_payload_schema',
  },
  {
    up: migration_20261213_204153_add_admin_catalogue_commerce_roles.up,
    down: migration_20261213_204153_add_admin_catalogue_commerce_roles.down,
    name: '20261213_204153_add_admin_catalogue_commerce_roles'
  },
  {
    up: migration_20261213_205300_add_lead_idempotency.up,
    down: migration_20261213_205300_add_lead_idempotency.down,
    name: '20261213_205300_add_lead_idempotency'
  },
];
