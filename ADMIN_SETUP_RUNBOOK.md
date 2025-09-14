# Admin Dashboard Setup Runbook

This runbook guides you through setting up the complete Administrator Dashboard with RBAC, Fees Management, and Real-time Analytics.

## 🚀 Quick Start

### 1. Environment Setup

Copy `.env.local.example` to `.env.local` and fill in your Firebase configuration:

```bash
cp .env.local.example .env.local
```

Required environment variables:
```env
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"

# Optional: Demo mode
NEXT_PUBLIC_USE_DUMMY_ANALYTICS=false
```

### 2. Install Dependencies

```bash
npm install zod
# All other dependencies should already be installed
```

### 3. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### 4. Create Required Firestore Indexes

Run these commands to create required composite indexes:

```bash
# Fees indexes
firebase firestore:indexes:create --file firestore.indexes.json

# Or create manually in Firebase Console:
# Collection: fees
# - Fields: status (Ascending), dueDate (Descending), createdAt (Descending)
# - Fields: ownerId (Ascending), status (Ascending), createdAt (Descending)

# Collection: payments  
# - Fields: feeId (Ascending), createdAt (Descending)

# Collection: analytics_sentiments
# - Fields: createdAt (Ascending), source (Ascending)
```

### 5. Set Up Admin User

Use the provided script to assign admin role to a user:

```bash
# Make script executable
chmod +x scripts/set-admin-role.js

# Set admin role for a user
node scripts/set-admin-role.js admin@your-domain.com admin
```

### 6. Seed Sample Data (Optional)

Create sample fees and analytics data for testing:

```bash
node scripts/seed-sample-data.js
```

## 🔐 RBAC (Role-Based Access Control)

### Role Hierarchy
- **Student**: Default role, access to student portal
- **Advisor**: Can view student data, limited admin features  
- **Admin**: Full access to admin dashboard and management

### Role Assignment

**Preferred Method (Custom Claims):**
```bash
node scripts/set-admin-role.js user@email.com admin
```

**Manual Method (Firestore only):**
```javascript
// In Firebase Console or script
await db.collection('users').doc(userId).set({
  role: 'admin',
  updatedAt: serverTimestamp()
}, { merge: true });
```

### Authorization Flow

1. **Server-side (Authoritative)**: Middleware checks Firebase Auth custom claims
2. **Client-side (UI Gating)**: React hook subscribes to Firestore user document
3. **Fallback Chain**: Claims → Firestore → Default ('student')

## 💰 Admin Fees Management

### Features
- ✅ View all student fees with filters and pagination
- ✅ Real-time updates via Firestore snapshots  
- ✅ Add payments to fees
- ✅ Waive fees with reason tracking
- ✅ Update fee status (pending → paid)
- ✅ Audit trail for all admin actions

### API Endpoints

**GET /api/admin/fees**
- Query params: `status`, `category`, `startDate`, `endDate`, `limit`
- Returns paginated fees with filters

**PATCH /api/admin/fees/[feeId]/status**
- Body: `{ status: 'paid'|'waived'|'pending', notes?: string }`
- Updates fee status with audit trail

**POST /api/admin/fees/[feeId]/payments**  
- Body: `{ amount: number, method: string, notes?: string }`
- Creates payment and auto-updates fee status if fully paid

**POST /api/admin/fees/[feeId]/waive**
- Body: `{ reason: string, notes?: string }`
- Waives fee with detailed audit trail

### Data Model

```typescript
interface Fee {
  id: string;
  ownerId: string; // Student ID
  name: string;
  amount: number;
  currency: string;
  category: 'tuition' | 'fees' | 'housing' | 'meal' | 'other';
  status: 'pending' | 'paid' | 'overdue' | 'waived';
  dueDate: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

interface Payment {
  id: string;
  feeId: string;
  ownerId: string;
  amount: number;
  method: 'credit_card' | 'bank_transfer' | 'cash' | 'check' | 'financial_aid';
  status: 'initiated' | 'settled' | 'failed' | 'refunded';
  createdAt: Timestamp;
}
```

## 📊 Real-time Analytics

### Features
- ✅ Live sentiment analysis stream
- ✅ Server-side data hydration with fallback
- ✅ Real-time Firestore subscriptions
- ✅ Demo mode for development

### Data Collections

**analytics_sentiments**
```javascript
{
  id: 'auto-generated',
  source: 'chat' | 'ticket' | 'kb',
  text: 'User message content',
  score: -0.8, // -1 (negative) to 1 (positive)
  magnitude: 0.9, // 0 to 1 (intensity)
  label: 'negative' | 'neutral' | 'positive',
  userId: 'optional-user-id',
  createdAt: serverTimestamp()
}
```

**analytics_summary_daily**
```javascript
{
  id: '2024-09-14', // YYYY-MM-DD
  counts: { positive: 45, neutral: 23, negative: 12 },
  avgScore: 0.23,
  total: 80,
  updatedAt: serverTimestamp()
}
```

### Analytics Pipeline

1. **Data Ingestion**: Chat/ticket messages → Sentiment analysis → Firestore
2. **Real-time Stream**: Live sentiment data via `onSnapshot`
3. **Daily Aggregation**: Background job summarizes daily metrics
4. **Dashboard Display**: Server hydration + client subscriptions

## 🔄 Real-time Features

### Implementation Strategy
- **Server Components**: Initial data hydration for SEO and performance
- **Client Components**: Real-time subscriptions for live updates
- **Optimistic Updates**: Immediate UI feedback with rollback on failure
- **Error Boundaries**: Graceful degradation when real-time fails

### Real-time Components
- `FeesRealtimeBadge`: Connection status and last update time
- `SentimentStream`: Live sentiment analysis feed
- `FeesAdminTable`: Auto-refreshing fees list

## 🚨 Troubleshooting

### Common Issues

**1. 401 Unauthorized on Admin Routes**
```bash
# Check if user has admin role set
node scripts/check-user-role.js user@email.com

# Set admin role
node scripts/set-admin-role.js user@email.com admin
```

**2. Missing Firestore Indexes**
```
Error: The query requires an index. Build suggested index:
https://console.firebase.google.com/project/YOUR_PROJECT/firestore/indexes?create_composite=...
```
Click the provided link to auto-create the index.

**3. Real-time Updates Not Working**
- Check Firestore rules allow reads for authenticated users
- Verify WebSocket connection in Network tab
- Check browser console for subscription errors

**4. Admin API Returns 500**
- Verify Firebase Admin SDK environment variables
- Check server logs for detailed error messages
- Ensure proper error handling in route handlers

### Debug Mode

Enable verbose logging:
```env
NEXT_PUBLIC_DEBUG_ADMIN=true
```

### Performance Monitoring

Monitor real-time subscriptions:
```javascript
// Add to admin components
useEffect(() => {
  console.log('Real-time subscription active:', isConnected);
  return () => console.log('Real-time subscription cleanup');
}, [isConnected]);
```

## 🔧 Maintenance

### Daily Tasks
- Monitor sentiment analytics for anomalies
- Review audit logs for suspicious admin actions
- Check real-time connection health

### Weekly Tasks  
- Review fee payment patterns
- Analyze user role distribution
- Update admin documentation

### Security Checklist
- [ ] Admin routes protected by middleware
- [ ] Custom claims verified server-side
- [ ] Audit trails for all admin actions
- [ ] Firestore rules restrict privileged writes
- [ ] Environment variables secured
- [ ] No hardcoded secrets in code

## 📈 Next Steps

### Enhancements
1. **Advanced Analytics**: Add charts with libraries like Chart.js or Recharts
2. **Bulk Operations**: Allow bulk fee status updates
3. **Email Notifications**: Alert students about fee changes
4. **Export Features**: CSV/PDF export for fees and analytics
5. **Advanced Filters**: Date ranges, custom queries
6. **Role Management UI**: Admin interface for role assignments

### Scaling Considerations
1. **Pagination**: Implement cursor-based pagination for large datasets
2. **Caching**: Add Redis cache for frequently accessed data
3. **Background Jobs**: Move heavy analytics processing to Cloud Functions
4. **Database Optimization**: Partition large collections by date/user

## 🆘 Support

For issues or questions:
1. Check this runbook first
2. Review Firebase Console for errors
3. Check browser developer tools
4. Review server logs
5. Test with dummy data enabled

**Emergency Contacts:**
- Technical Lead: [Your contact]
- Firebase Admin: [Firebase project owner]
- Security Team: [Security contact]

---

## ✅ Acceptance Testing

### Admin Access
- [ ] Admin user can access `/admin` routes
- [ ] Student user redirected from `/admin` routes  
- [ ] Middleware properly enforces role checks
- [ ] Profile shows correct admin badge

### Fees Management
- [ ] Fees list loads with real data
- [ ] Filters work correctly (status, category, date)
- [ ] Pagination handles large datasets
- [ ] Real-time badge shows connection status
- [ ] Add payment updates fee status
- [ ] Waive fee creates audit trail
- [ ] All actions show success/error toasts

### Analytics
- [ ] Dashboard loads with server-side data
- [ ] Sentiment stream shows live updates
- [ ] Demo mode works when no data available
- [ ] Charts display correctly
- [ ] Export functionality works

### Real-time Features
- [ ] Live updates appear without page refresh
- [ ] Connection status accurate
- [ ] Graceful degradation when offline
- [ ] No memory leaks from subscriptions

This completes the comprehensive Admin Dashboard implementation with strict RBAC, real-time fees management, and live analytics integration.
