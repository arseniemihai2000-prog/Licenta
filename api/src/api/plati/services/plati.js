'use strict';

/**
 * plati service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::plati.plati');
