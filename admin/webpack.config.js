const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(
    {
      ...env,
      // Add custom webpack config here
    },
    argv
  );

  // Configure dev server to listen on all network interfaces
  if (config.devServer) {
    config.devServer.host = '0.0.0.0';
  }

  return config;
};
