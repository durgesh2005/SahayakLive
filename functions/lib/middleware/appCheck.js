"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appCheckMiddleware = void 0;
const appCheckMiddleware = async (req, res, next) => {
    try {
        // Skip App Check for now - will be enabled later when properly configured
        // This allows the app to work without App Check initially
        return next();
        // TODO: Enable App Check when reCAPTCHA Enterprise is properly set up
        /*
        const appCheckToken = req.headers['x-app-check-token'] as string;
    
        if (!appCheckToken) {
          return res.status(401).json({
            success: false,
            error: 'App Check Required',
            message: 'App Check token is required for this request',
          });
        }
    
        // Verify the App Check token
        const appCheckClaims = await getAppCheck().verifyToken(appCheckToken);
        
        // Validate the app ID matches our expected app
        const expectedAppId = process.env.FIREBASE_APP_ID;
        if (appCheckClaims.appId !== expectedAppId) {
          return res.status(401).json({
            success: false,
            error: 'Invalid App Check Token',
            message: 'App Check token is not valid for this application',
          });
        }
    
        // Attach App Check info to request
        req.appCheckToken = {
          appId: appCheckClaims.appId,
          token: appCheckToken,
          ttlMillis: appCheckClaims.ttlMillis,
        };
    
        next();
        */
    }
    catch (error) {
        console.error('App Check middleware error:', error);
        return res.status(401).json({
            success: false,
            error: 'App Check Failed',
            message: 'App Check token verification failed',
        });
    }
};
exports.appCheckMiddleware = appCheckMiddleware;
//# sourceMappingURL=appCheck.js.map