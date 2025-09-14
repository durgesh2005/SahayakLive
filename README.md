# Sahayak - AI-Powered Student Support Platform

A production-ready Firebase backend implementation for the Sahayak Next.js application with comprehensive authentication, security, and API endpoints.

## 🚀 Features

- **Firebase Authentication** with email/password and email-link sign-in
- **App Check** integration with reCAPTCHA Enterprise
- **Firestore Security Rules v2** with least privilege access control
- **Cloud Functions v2** with Express.js and comprehensive middleware
- **OWASP Top 10** and **OWASP API Security Top 10** compliance
- **Rate limiting** and **request validation**
- **Structured logging** without PII exposure
- **Session management** with secure HTTP-only cookies
- **Role-based access control** (student/advisor/admin)

## 📋 Prerequisites

- Node.js 18+ and npm
- Firebase CLI (`npm install -g firebase-tools`)
- Firebase project with the following services enabled:
  - Authentication
  - Firestore
  - Cloud Functions
  - App Check
  - reCAPTCHA Enterprise

## 🛠️ Setup Instructions

### 1. Firebase Project Setup

1. **Create a Firebase project** at [Firebase Console](https://console.firebase.google.com/)

2. **Enable Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Email/Password provider
   - Optionally enable Email link (passwordless sign-in)

3. **Enable Firestore**:
   - Go to Firestore Database
   - Create database in production mode
   - Deploy the security rules and indexes

4. **Enable App Check**:
   - Go to App Check
   - Register your web app
   - Set up reCAPTCHA Enterprise provider
   - Note down the site key

5. **Enable Cloud Functions**:
   - Go to Functions
   - Enable the service

### 2. Environment Configuration

1. **Copy environment template**:
   ```bash
   cp env.example .env.local
   ```

2. **Configure Firebase settings**:
   - Get your Firebase config from Project Settings > General > Your apps
   - Get service account key from Project Settings > Service accounts
   - Add reCAPTCHA Enterprise site key

3. **Update `.env.local`**:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

   # reCAPTCHA Enterprise
   NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your_recaptcha_site_key

   # Firebase Admin (Server-side only)
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_CLIENT_EMAIL=your_service_account_email
   FIREBASE_PRIVATE_KEY=your_private_key

   # App Check
   FIREBASE_APP_ID=your_app_id
   ```

### 3. Install Dependencies

```bash
# Install main project dependencies
npm install

# Install Cloud Functions dependencies
cd functions
npm install
cd ..
```

### 4. Firebase CLI Setup

1. **Login to Firebase**:
   ```bash
   firebase login
   ```

2. **Initialize Firebase project**:
   ```bash
   firebase use your-project-id
   ```

3. **Update `.firebaserc`** with your project ID:
   ```json
   {
     "projects": {
       "default": "your-project-id"
     }
   }
   ```

## 🚀 Development

### Local Development with Emulators

1. **Start Firebase emulators**:
   ```bash
   npm run firebase:emulators
   ```

2. **Start Next.js development server** (in another terminal):
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Next.js app: http://localhost:3000
   - Firebase Emulator UI: http://localhost:4000

### Building and Testing

```bash
# Build the project
npm run build

# Run type checking
npm run type-check

# Run linting
npm run lint

# Run tests
npm test

# Build Cloud Functions
npm run functions:build
```

## 🚀 Deployment

### Deploy to Firebase

1. **Deploy all services**:
   ```bash
   npm run firebase:deploy
   ```

2. **Deploy specific services**:
   ```bash
   # Deploy only Cloud Functions
   npm run firebase:deploy:functions

   # Deploy only Firestore rules
   npm run firebase:deploy:firestore

   # Deploy only hosting
   npm run firebase:deploy:hosting
   ```

### Production Configuration

1. **Set up custom domain** in Firebase Hosting
2. **Configure CORS** in Cloud Functions for your domain
3. **Set up monitoring** and alerting
4. **Configure backup** strategies for Firestore

## 🔐 Security Features

### Authentication & Authorization
- Firebase Authentication with email verification
- Session management with secure HTTP-only cookies
- Role-based access control (student/advisor/admin)
- Custom claims for user roles

### App Check Integration
- reCAPTCHA Enterprise protection
- Request validation on all endpoints
- Bot protection and abuse prevention

### Firestore Security Rules
- Deny-by-default security model
- Field-level validation
- Input sanitization and type checking
- Role-based collection access

### API Security
- Rate limiting on all endpoints
- Request validation with express-validator
- CORS protection with allowed origins
- Helmet.js security headers
- Structured logging without PII

## 📊 API Endpoints

### Authentication
- `POST /auth/session` - Create session from ID token
- `POST /auth/logout` - Clear session
- `POST /auth/profile` - Create user profile
- `GET /auth/profile` - Get current user profile

### Student Data
- `GET /students/:id/tasks` - Get student tasks
- `GET /students/:id/schedule` - Get student schedule
- `GET /students/:id/fees` - Get student fees
- `GET /students/:id/payments` - Get student payments

### Support
- `POST /tickets` - Create support ticket
- `GET /tickets` - List tickets (role-based)
- `GET /tickets/:id` - Get ticket details
- `PATCH /tickets/:id/status` - Update ticket status

### Knowledge Base
- `GET /kb/search` - Search knowledge base
- `GET /kb/categories` - Get categories
- `GET /kb/recent` - Get recent articles
- `GET /kb/:id` - Get article by ID

### Chat
- `POST /chat` - Send chat message
- `GET /chat` - Get chat history

## 🧪 Testing

### Emulator Suite Tests

```bash
# Start emulators for testing
firebase emulators:start --only auth,firestore,functions

# Run tests
npm test
```

### Manual Testing Checklist

- [ ] User registration with email verification
- [ ] User login and session creation
- [ ] Password reset functionality
- [ ] Role-based access control
- [ ] API endpoint authentication
- [ ] App Check token validation
- [ ] Firestore security rules
- [ ] Rate limiting enforcement

## 🔧 Admin Tools

### Setting Custom Claims

```bash
# Set admin role
firebase functions:shell
> setCustomUserClaims('user-uid', { role: 'admin' })

# Set advisor role
> setCustomUserClaims('user-uid', { role: 'advisor' })
```

### Firestore Indexes

The required composite indexes are defined in `firestore.indexes.json` and will be automatically created during deployment.

## 📝 OWASP Compliance

### OWASP Top 10 (2021)
- **A01: Broken Access Control** - Role-based access control, resource ownership validation
- **A02: Cryptographic Failures** - Secure session cookies, HTTPS enforcement
- **A03: Injection** - Input validation, parameterized queries
- **A04: Insecure Design** - Security-first architecture, threat modeling
- **A05: Security Misconfiguration** - Secure defaults, minimal permissions
- **A06: Vulnerable Components** - Regular dependency updates, vulnerability scanning
- **A07: Authentication Failures** - Multi-factor authentication, session management
- **A08: Software Integrity Failures** - App Check integration, code signing
- **A09: Logging Failures** - Structured logging, audit trails
- **A10: Server-Side Request Forgery** - URL validation, network restrictions

### OWASP API Security Top 10 (2023)
- **API1: Broken Object Level Authorization** - Resource ownership validation
- **API2: Broken Authentication** - Secure token handling, session management
- **API3: Excessive Data Exposure** - Field filtering, data minimization
- **API4: Lack of Resources & Rate Limiting** - Rate limiting, resource quotas
- **API5: Broken Function Level Authorization** - Role-based access control
- **API6: Mass Assignment** - Input validation, field whitelisting
- **API7: Security Misconfiguration** - Secure defaults, proper configuration
- **API8: Injection** - Input validation, parameterized queries
- **API9: Improper Assets Management** - API versioning, documentation
- **API10: Insufficient Logging & Monitoring** - Comprehensive logging, monitoring

## 🆘 Troubleshooting

### Common Issues

1. **Firebase emulators not starting**:
   - Ensure ports 4000, 5000, 5001, 8080, 9099 are available
   - Check Firebase CLI version: `firebase --version`

2. **Authentication errors**:
   - Verify Firebase config in `.env.local`
   - Check if Authentication is enabled in Firebase Console

3. **App Check failures**:
   - Verify reCAPTCHA site key configuration
   - Check if App Check is properly initialized

4. **Firestore permission denied**:
   - Verify security rules are deployed
   - Check user authentication status
   - Validate custom claims

### Debug Mode

Enable debug logging:
```bash
export DEBUG=firebase:*
npm run dev
```

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review Firebase documentation
3. Check application logs in Firebase Console
4. Verify environment configuration

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.