'use strict';

const { openLocalDatabase } = require('./database.cjs');
const { createLocalFileStore } = require('./file-store.cjs');

let cached = null;

function getLocalStore() {
  if (!cached) {
    const localDb = openLocalDatabase();
    const fileStore = createLocalFileStore(localDb);
    cached = { localDb, fileStore };
  }
  return cached;
}

function getLocalDb() {
  return getLocalStore().localDb;
}

function getLocalFileStore() {
  return getLocalStore().fileStore;
}

module.exports = { getLocalStore, getLocalDb, getLocalFileStore };
