const { defineConfig } = require('@meteorjs/rspack');

/**
 * Rspack configuration for Meteor projects.
 *
 * Provides typed flags on the `Meteor` object, such as:
 * - `Meteor.isClient` / `Meteor.isServer`
 * - `Meteor.isDevelopment` / `Meteor.isProduction`
 * - …and other flags available
 *
 * Use these flags to adjust your build settings based on environment.
 */
module.exports = defineConfig(Meteor => {
  const config = {};
  if (Meteor.isServer) {
    // MJML uses dynamic require() and readFileSync with relative paths
    // that are incompatible with rspack bundling
    config.externals = [/^mjml/, 'html-minifier', 'uglify-js'];
  }
  return config;
});
