'use strict';

/**
 * To add a new platform: create src/providers/<name>.js following the same
 * shape as the others (key, label, supports, homepage, pricing), then add
 * it to the list below. Nothing else needs to change.
 */
const swiggy = require('./swiggy');
const zomato = require('./zomato');
const dominos = require('./dominos');
const pizzahut = require('./pizzahut');
const mcdonalds = require('./mcdonalds');

const PLATFORMS = { swiggy, zomato, dominos, pizzahut, mcdonalds };

module.exports = { PLATFORMS };
