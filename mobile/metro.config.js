const {getDefaultConfig} = require('expo/metro-config');
const path = require('node:path');

const config = getDefaultConfig(__dirname);

// Utilise la version ES Module de Three.js sur Android et iOS.
// La version CommonJS appelle une fonction Node.js
// indisponible dans React Native.
config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (
        moduleName === 'three' &&
        (platform === 'ios' || platform === 'android')
    ) {
        return {
            type: 'sourceFile',
            filePath: path.join(
                __dirname,
                'node_modules',
                'three',
                'build',
                'three.module.js',
            ),
        };
    }

    // Conserve le comportement normal pour les autres modules.
    return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;