import * as migration_20261218_015007_initial from './20261218_015007_initial';

export const migrations = [
  {
    up: migration_20261218_015007_initial.up,
    down: migration_20261218_015007_initial.down,
    name: '20261218_015007_initial'
  },
];
