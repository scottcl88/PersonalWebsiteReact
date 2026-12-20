'use strict';

// Google Cloud Functions entry point (HTTP trigger). See README.md for deployment.
const { createHandler } = require('./handler');

exports.scheduleApi = createHandler();
