import sequelize from '../src/repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('scripts:repository-sync');

debug('syncing repositories');

await sequelize.sync();

debug('sync finished');
