# Admin Folder Structure

## 📁 Clean and Organized

```
admin/
│
├── 📱 Application Code
│   ├── app/                    # React Native screens
│   │   ├── (tabs)/            # Tab navigation
│   │   │   ├── index.tsx      # Dashboard
│   │   │   ├── settings.tsx   # Settings
│   │   │   ├── announcements.tsx
│   │   │   ├── ads.tsx
│   │   │   └── _layout.tsx    # Tab layout
│   │   ├── login.tsx          # Login screen
│   │   └── _layout.tsx        # Root layout + auth
│   │
│   ├── components/            # Reusable components
│   │   ├── ui/               # UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── badge.tsx
│   │   └── dashboard/        # Dashboard components
│   │       ├── StatsCard.tsx
│   │       ├── TransactionChart.tsx
│   │       └── ServiceOverviewCard.tsx
│   │
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx   # Authentication
│   │
│   ├── constants/            # Design system
│   │   ├── theme.ts         # Colors
│   │   └── styles.ts        # Spacing, typography
│   │
│   └── hooks/               # Custom hooks
│       ├── use-color-scheme.ts
│       └── use-theme-color.ts
│
├── 📚 Documentation
│   ├── docs/                # All documentation
│   │   ├── README.md        # Documentation index
│   │   ├── FIXES_COMPLETE.md # All fixes summary
│   │   ├── guides/          # Setup guides
│   │   ├── features/        # Feature docs
│   │   ├── fixes/           # Bug fixes
│   │   ├── styling/         # Design system
│   │   └── archive/         # Old docs
│   │
│   ├── README.md            # Main readme
│   ├── QUICK_REFERENCE.md   # Quick commands
│   └── FILE_STRUCTURE.md    # This file
│
├── 🔧 Configuration
│   ├── app.json             # Expo configuration
│   ├── package.json         # Dependencies
│   ├── tsconfig.json        # TypeScript config
│   ├── eslint.config.js     # ESLint config
│   ├── metro.config.js      # Metro bundler
│   ├── webpack.config.js    # Webpack config
│   └── suppress-warnings.js # Warning suppression
│
├── 🛠️ Scripts & Utilities
│   ├── scripts/             # Utility scripts
│   │   └── get-network-ip.js
│   ├── start-web-network.js # Network start script
│   ├── start-web-network.bat
│   └── start-network.bat
│
└── 📦 Assets & Build
    ├── assets/              # Images, icons
    ├── .expo/              # Expo build cache
    ├── .vscode/            # VS Code settings
    └── node_modules/       # Dependencies
```

## 📝 Key Files

### Essential Files (Root)
- `README.md` - Main documentation
- `QUICK_REFERENCE.md` - Quick commands
- `package.json` - Dependencies and scripts
- `app.json` - Expo configuration

### Configuration Files
- `tsconfig.json` - TypeScript settings
- `eslint.config.js` - Code linting rules
- `metro.config.js` - Metro bundler config
- `webpack.config.js` - Web build config
- `suppress-warnings.js` - Suppress library warnings

### Start Scripts
- `start-web-network.js` - Start with network access
- `start-web-network.bat` - Windows batch file
- `start-network.bat` - Alternative start script

## 📚 Documentation Organization

### Main Docs (`docs/`)
- **guides/** - Setup and usage guides
- **features/** - Feature documentation
- **fixes/** - Bug fixes and solutions
- **styling/** - Design system docs
- **archive/** - Old/deprecated docs

### Root Level
- `README.md` - Project overview
- `QUICK_REFERENCE.md` - Quick commands
- `FILE_STRUCTURE.md` - This file

## 🎯 What's Where?

### Need to...

**Start the app?**
→ See `README.md` or `QUICK_REFERENCE.md`

**Setup network access?**
→ See `docs/guides/NETWORK_QUICK_START.md`

**Understand authentication?**
→ See `docs/features/AUTHENTICATION_SYSTEM.md`

**Fix an issue?**
→ See `docs/fixes/` or `docs/FIXES_COMPLETE.md`

**Learn the design system?**
→ See `docs/styling/STYLING_GUIDE.md`

**Find old docs?**
→ See `docs/archive/`

## ✅ Clean Structure Benefits

- ✅ Easy to find files
- ✅ Clear organization
- ✅ Separated concerns
- ✅ No clutter in root
- ✅ Archived old docs
- ✅ Logical grouping

---

**Everything in its place!** 🎉
