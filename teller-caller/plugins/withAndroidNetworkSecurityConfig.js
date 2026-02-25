const { withAndroidManifest } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withAndroidNetworkSecurityConfig(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    
    // Add network security config to application tag
    const application = androidManifest.manifest.application[0];
    
    // Add networkSecurityConfig attribute
    application.$['android:networkSecurityConfig'] = '@xml/network_security_config';
    
    // Ensure usesCleartextTraffic is set
    application.$['android:usesCleartextTraffic'] = 'true';
    
    return config;
  });
};
