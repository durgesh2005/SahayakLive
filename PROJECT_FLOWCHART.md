# 🔄 Sahayak Project Flow Chart

## System Architecture Flow

```mermaid
graph TB
    %% User Layer
    User[👤 Student User]
    Admin[👨‍💼 Admin User]
    Advisor[👩‍🏫 Advisor User]
    
    %% Frontend Layer
    subgraph "Frontend (Next.js 14)"
        Auth[🔐 Authentication]
        Onboarding[🎯 Onboarding System]
        Dashboard[📊 Dashboard]
        Chat[💬 AI Chat]
        Tickets[🎫 Support Tickets]
        Schedule[📅 Scheduling]
        Knowledge[📚 Knowledge Base]
    end
    
    %% Backend Layer
    subgraph "Backend (Firebase)"
        FirebaseAuth[🔑 Firebase Auth]
        Firestore[(🗄️ Firestore DB)]
        CloudFunctions[⚡ Cloud Functions]
        Storage[📁 Firebase Storage]
        AppCheck[🛡️ App Check]
    end
    
    %% AI Layer
    subgraph "AI Services"
        Gemini[🤖 Google Gemini]
        VoiceAPI[🎤 Web Speech API]
        PromptEngine[📝 Prompt Engineering]
    end
    
    %% External Services
    subgraph "External Services"
        reCAPTCHA[🔒 reCAPTCHA Enterprise]
        Email[📧 Email Service]
        Calendar[📅 Calendar APIs]
    end
    
    %% User Interactions
    User --> Auth
    Admin --> Auth
    Advisor --> Auth
    
    %% Authentication Flow
    Auth --> FirebaseAuth
    FirebaseAuth --> AppCheck
    AppCheck --> reCAPTCHA
    FirebaseAuth --> Firestore
    
    %% Main Application Flow
    Auth --> Onboarding
    Onboarding --> Dashboard
    Dashboard --> Chat
    Dashboard --> Tickets
    Dashboard --> Schedule
    Dashboard --> Knowledge
    
    %% Backend Connections
    Onboarding --> CloudFunctions
    Chat --> CloudFunctions
    Tickets --> CloudFunctions
    Schedule --> CloudFunctions
    Knowledge --> CloudFunctions
    
    %% AI Integration
    Chat --> Gemini
    Chat --> VoiceAPI
    Gemini --> PromptEngine
    
    %% Data Storage
    CloudFunctions --> Firestore
    CloudFunctions --> Storage
    
    %% External Integrations
    CloudFunctions --> Email
    Schedule --> Calendar
    
    %% Styling
    classDef userClass fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef frontendClass fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef backendClass fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef aiClass fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef externalClass fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    
    class User,Admin,Advisor userClass
    class Auth,Onboarding,Dashboard,Chat,Tickets,Schedule,Knowledge frontendClass
    class FirebaseAuth,Firestore,CloudFunctions,Storage,AppCheck backendClass
    class Gemini,VoiceAPI,PromptEngine aiClass
    class reCAPTCHA,Email,Calendar externalClass
```

## User Journey Flow

```mermaid
graph TD
    Start([🚀 User Starts])
    
    %% Registration & Authentication
    Start --> Register[📝 User Registration]
    Register --> EmailVerify[📧 Email Verification]
    EmailVerify --> Login[🔑 User Login]
    
    %% Onboarding Process
    Login --> OnboardingStart[🎯 Start Onboarding]
    OnboardingStart --> ProfileSetup[👤 Profile Setup]
    ProfileSetup --> DocUpload[📄 Document Upload]
    DocUpload --> PaymentSetup[💳 Payment Setup]
    PaymentSetup --> Assessment[📝 Academic Assessment]
    Assessment --> Orientation[🎓 Orientation]
    Orientation --> Notifications[🔔 Notification Setup]
    Notifications --> Community[👥 Community Join]
    
    %% Main Application
    Community --> Dashboard[📊 Dashboard Access]
    
    %% Dashboard Features
    Dashboard --> ViewGrades[📈 View Grades]
    Dashboard --> ViewSchedule[📅 View Schedule]
    Dashboard --> ViewFees[💰 View Fees]
    Dashboard --> ChatBot[💬 AI Chat]
    Dashboard --> Support[🎫 Support Tickets]
    Dashboard --> Knowledge[📚 Knowledge Base]
    
    %% AI Chat Flow
    ChatBot --> VoiceInput[🎤 Voice Input]
    ChatBot --> TextInput[⌨️ Text Input]
    VoiceInput --> AIProcessing[🤖 AI Processing]
    TextInput --> AIProcessing
    AIProcessing --> Response[💬 AI Response]
    Response --> VoiceOutput[🔊 Voice Output]
    Response --> TextOutput[📝 Text Output]
    
    %% Support Ticket Flow
    Support --> CreateTicket[➕ Create Ticket]
    CreateTicket --> TicketProcessing[⚙️ Ticket Processing]
    TicketProcessing --> AdminReview[👨‍💼 Admin Review]
    AdminReview --> Resolution[✅ Resolution]
    
    %% Knowledge Base Flow
    Knowledge --> Search[🔍 Search Articles]
    Search --> ArticleView[📖 View Article]
    ArticleView --> Feedback[👍 Feedback]
    
    %% Completion
    ViewGrades --> Continue[🔄 Continue Using]
    ViewSchedule --> Continue
    ViewFees --> Continue
    VoiceOutput --> Continue
    TextOutput --> Continue
    Resolution --> Continue
    Feedback --> Continue
    
    Continue --> Dashboard
    
    %% Styling
    classDef startEnd fill:#4caf50,stroke:#2e7d32,stroke-width:3px,color:#fff
    classDef process fill:#2196f3,stroke:#1976d2,stroke-width:2px,color:#fff
    classDef decision fill:#ff9800,stroke:#f57c00,stroke-width:2px,color:#fff
    classDef ai fill:#9c27b0,stroke:#7b1fa2,stroke-width:2px,color:#fff
    
    class Start,Continue startEnd
    class Register,EmailVerify,Login,ProfileSetup,DocUpload,PaymentSetup,Assessment,Orientation,Notifications,Community,Dashboard,ViewGrades,ViewSchedule,ViewFees,CreateTicket,TicketProcessing,AdminReview,Resolution,Search,ArticleView,Feedback process
    class VoiceInput,TextInput,AIProcessing,Response,VoiceOutput,TextOutput ai
```

## Onboarding Journey Flow

```mermaid
graph LR
    subgraph "🎯 Onboarding Milestones"
        M1[1️⃣ Profile Setup<br/>100 pts + Badge]
        M2[2️⃣ Document Upload<br/>150 pts + Badge]
        M3[3️⃣ Payment Setup<br/>200 pts + Badge]
        M4[4️⃣ Academic Assessment<br/>300 pts + Badge]
        M5[5️⃣ Orientation<br/>150 pts + Badge]
        M6[6️⃣ Notifications<br/>100 pts + Badge]
        M7[7️⃣ Community<br/>200 pts + Badge]
    end
    
    subgraph "🎮 Gamification Elements"
        Points[⭐ Points System]
        Badges[🏆 Badge Collection]
        Streak[🔥 Daily Streak]
        Progress[📊 Progress Bar]
    end
    
    subgraph "🎨 Visual Elements"
        Avatar[👤 Student Avatar]
        Path[🛤️ Journey Path]
        Animation[✨ Walking Animation]
        Celebration[🎉 Completion Celebration]
    end
    
    %% Milestone Flow
    M1 --> M2
    M2 --> M3
    M3 --> M4
    M4 --> M5
    M5 --> M6
    M6 --> M7
    
    %% Gamification Connections
    M1 --> Points
    M2 --> Points
    M3 --> Points
    M4 --> Points
    M5 --> Points
    M6 --> Points
    M7 --> Points
    
    M1 --> Badges
    M2 --> Badges
    M3 --> Badges
    M4 --> Badges
    M5 --> Badges
    M6 --> Badges
    M7 --> Badges
    
    Points --> Streak
    Badges --> Progress
    
    %% Visual Elements
    Avatar --> Path
    Path --> Animation
    Animation --> Celebration
    
    %% Styling
    classDef milestone fill:#2e7d32,stroke:#1b5e20,stroke-width:2px,color:#fff
    classDef gamification fill:#ff9800,stroke:#f57c00,stroke-width:2px,color:#fff
    classDef visual fill:#9c27b0,stroke:#7b1fa2,stroke-width:2px,color:#fff
    
    class M1,M2,M3,M4,M5,M6,M7 milestone
    class Points,Badges,Streak,Progress gamification
    class Avatar,Path,Animation,Celebration visual
```

## AI Chat System Flow

```mermaid
graph TD
    UserInput[👤 User Input]
    
    subgraph "Input Processing"
        VoiceInput[🎤 Voice Input]
        TextInput[⌨️ Text Input]
        VoiceToText[🔄 Speech-to-Text]
    end
    
    subgraph "Context Management"
        UserContext[👤 User Context]
        ChatHistory[💬 Chat History]
        KnowledgeBase[📚 Knowledge Base]
        UserProfile[📋 User Profile]
    end
    
    subgraph "AI Processing"
        PromptEngine[📝 Prompt Engineering]
        GeminiAPI[🤖 Gemini API]
        ResponseGeneration[💭 Response Generation]
    end
    
    subgraph "Output Processing"
        ResponseValidation[✅ Response Validation]
        TextOutput[📝 Text Output]
        TextToSpeech[🔄 Text-to-Speech]
        VoiceOutput[🔊 Voice Output]
    end
    
    subgraph "Storage & Learning"
        ConversationStore[💾 Store Conversation]
        FeedbackCollection[👍 Feedback Collection]
        ModelImprovement[📈 Model Improvement]
    end
    
    %% Input Flow
    UserInput --> VoiceInput
    UserInput --> TextInput
    VoiceInput --> VoiceToText
    VoiceToText --> UserContext
    TextInput --> UserContext
    
    %% Context Assembly
    UserContext --> ChatHistory
    UserContext --> KnowledgeBase
    UserContext --> UserProfile
    
    %% AI Processing
    ChatHistory --> PromptEngine
    KnowledgeBase --> PromptEngine
    UserProfile --> PromptEngine
    PromptEngine --> GeminiAPI
    GeminiAPI --> ResponseGeneration
    
    %% Output Processing
    ResponseGeneration --> ResponseValidation
    ResponseValidation --> TextOutput
    ResponseValidation --> TextToSpeech
    TextToSpeech --> VoiceOutput
    
    %% Storage & Learning
    TextOutput --> ConversationStore
    VoiceOutput --> ConversationStore
    ConversationStore --> FeedbackCollection
    FeedbackCollection --> ModelImprovement
    
    %% Styling
    classDef input fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef context fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef ai fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef output fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef storage fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    
    class UserInput,VoiceInput,TextInput,VoiceToText input
    class UserContext,ChatHistory,KnowledgeBase,UserProfile context
    class PromptEngine,GeminiAPI,ResponseGeneration ai
    class ResponseValidation,TextOutput,TextToSpeech,VoiceOutput output
    class ConversationStore,FeedbackCollection,ModelImprovement storage
```

## Database Schema Flow

```mermaid
erDiagram
    USERS {
        string uid PK
        string email
        string role
        object profile
        object onboarding
        timestamp createdAt
        timestamp lastLogin
    }
    
    ONBOARDING_PROGRESS {
        string userId PK
        string currentMilestone
        array completedMilestones
        number totalPoints
        array badges
        number completionPercentage
        object achievements
        timestamp startDate
        timestamp lastUpdated
    }
    
    TICKETS {
        string id PK
        string userId FK
        string title
        string description
        string category
        string priority
        string status
        string assignedTo
        array attachments
        timestamp createdAt
        timestamp updatedAt
    }
    
    CONVERSATIONS {
        string id PK
        string userId FK
        array messages
        object context
        timestamp createdAt
        timestamp updatedAt
    }
    
    KNOWLEDGE_BASE {
        string id PK
        string title
        string content
        string category
        array tags
        number views
        timestamp createdAt
        timestamp updatedAt
    }
    
    STUDENT_DATA {
        string userId PK
        object academic
        object financial
        object schedule
        object preferences
        timestamp lastSync
    }
    
    USERS ||--|| ONBOARDING_PROGRESS : has
    USERS ||--o{ TICKETS : creates
    USERS ||--o{ CONVERSATIONS : has
    USERS ||--|| STUDENT_DATA : has
    KNOWLEDGE_BASE ||--o{ CONVERSATIONS : referenced_in
```

## Security & Authentication Flow

```mermaid
graph TD
    User[👤 User]
    
    subgraph "Client Side"
        App[📱 Sahayak App]
        reCAPTCHA[🔒 reCAPTCHA]
        AppCheck[🛡️ App Check]
    end
    
    subgraph "Firebase Services"
        Auth[🔑 Firebase Auth]
        Firestore[(🗄️ Firestore)]
        Functions[⚡ Cloud Functions]
    end
    
    subgraph "Security Layers"
        Validation[✅ Input Validation]
        RateLimit[⏱️ Rate Limiting]
        CORS[🌐 CORS Protection]
        Headers[🛡️ Security Headers]
    end
    
    subgraph "Access Control"
        CustomClaims[🎫 Custom Claims]
        SecurityRules[📋 Security Rules]
        RoleBased[👥 Role-based Access]
    end
    
    %% Authentication Flow
    User --> App
    App --> reCAPTCHA
    reCAPTCHA --> AppCheck
    AppCheck --> Auth
    Auth --> CustomClaims
    CustomClaims --> Firestore
    
    %% API Security
    App --> Functions
    Functions --> Validation
    Validation --> RateLimit
    RateLimit --> CORS
    CORS --> Headers
    
    %% Access Control
    Functions --> SecurityRules
    SecurityRules --> RoleBased
    RoleBased --> Firestore
    
    %% Styling
    classDef user fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef client fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef firebase fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef security fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef access fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    
    class User user
    class App,reCAPTCHA,AppCheck client
    class Auth,Firestore,Functions firebase
    class Validation,RateLimit,CORS,Headers security
    class CustomClaims,SecurityRules,RoleBased access
```

## Deployment & Infrastructure Flow

```mermaid
graph TB
    subgraph "Development"
        Dev[💻 Local Development]
        Emulators[🔥 Firebase Emulators]
        Testing[🧪 Testing Suite]
    end
    
    subgraph "Staging"
        Staging[🎭 Staging Environment]
        Preview[👀 Preview Deployments]
        Integration[🔗 Integration Tests]
    end
    
    subgraph "Production"
        Hosting[🌐 Firebase Hosting]
        Functions[⚡ Cloud Functions]
        Firestore[(🗄️ Firestore)]
        Storage[📁 Firebase Storage]
    end
    
    subgraph "Monitoring"
        Analytics[📊 Analytics]
        Logging[📝 Logging]
        Alerts[🚨 Alerts]
        Performance[⚡ Performance]
    end
    
    subgraph "CDN & Global"
        CDN[🌍 Global CDN]
        Edge[⚡ Edge Functions]
        Regions[🌎 Multi-region]
    end
    
    %% Development Flow
    Dev --> Emulators
    Emulators --> Testing
    Testing --> Staging
    
    %% Staging Flow
    Staging --> Preview
    Preview --> Integration
    Integration --> Production
    
    %% Production Deployment
    Production --> Hosting
    Production --> Functions
    Production --> Firestore
    Production --> Storage
    
    %% Monitoring
    Hosting --> Analytics
    Functions --> Logging
    Firestore --> Alerts
    Storage --> Performance
    
    %% Global Distribution
    Hosting --> CDN
    Functions --> Edge
    CDN --> Regions
    Edge --> Regions
    
    %% Styling
    classDef dev fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef staging fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef production fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef monitoring fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef global fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    
    class Dev,Emulators,Testing dev
    class Staging,Preview,Integration staging
    class Hosting,Functions,Firestore,Storage production
    class Analytics,Logging,Alerts,Performance monitoring
    class CDN,Edge,Regions global
```

---

## 📊 Key Metrics & KPIs

### **User Engagement**
- Daily/Monthly Active Users
- Session Duration
- Feature Adoption Rate
- Onboarding Completion Rate

### **AI Performance**
- Response Accuracy
- User Satisfaction Score
- Response Time
- Conversation Completion Rate

### **Support Efficiency**
- Ticket Resolution Time
- First Response Time
- Customer Satisfaction
- Knowledge Base Usage

### **System Performance**
- Page Load Time
- API Response Time
- Error Rate
- Uptime Percentage

---

*This flow chart documentation provides a comprehensive overview of the Sahayak project architecture, user journeys, and system interactions.*
