// Genkit configuration is typically handled in code, not as a separate config file
// This file can be removed or used for environment-specific settings

export default {
  // Enable development mode
  development: true,
  
  // Configure logging
  logLevel: 'debug',
  
  // Enable tracing and metrics
  enableTracingAndMetrics: true,
  
  // Configure AI providers
  ai: {
    // Google AI (Gemini) - Primary
    googleAI: {
      apiKey: process.env.GOOGLE_AI_API_KEY || 'AIzaSyAmA-waqhpwlXLTXPqyAb9SSOdsrfcsi8o',
      models: {
        'gemini-1.5-pro': {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
        'gemini-1.5-flash': {
          temperature: 0.5,
          maxOutputTokens: 1024,
        },
      },
    },
  },
  
  // Configure monitoring
  monitoring: {
    enabled: true,
    projectId: process.env.FIREBASE_PROJECT_ID,
  },
  
  // Configure caching
  caching: {
    enabled: true,
    ttl: 3600, // 1 hour
  },
};
