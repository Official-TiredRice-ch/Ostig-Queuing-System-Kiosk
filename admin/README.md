# Admin Dashboard

Modern admin dashboard for the Teller Queue Management System.

## 🚀 Quick Start

```bash
# The backend automatically starts the admin dashboard
cd backend
npm start
```

Access at:
- **Local:** http://localhost:8081
- **Network:** http://YOUR_IP:8081

**Login:** admin / admin123

## 📁 Project Structure

```
admin/
├── app/                    # Application screens
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── settings.tsx   # Settings & admin management
│   │   ├── dashboard-improved.tsx
│   │   └── ...
│   ├── src/               # Source utilities
│   │   ├── styles/        # 🎨 Separated stylesheets
│   │   │   ├── settingsStyles.ts  # Settings page styles
│   │   │   └── index.ts           # Barrel exports
│   │   └── handles/       # Event handlers
│   ├── login.tsx          # Login screen
│   └── _layout.tsx        # Root layout with auth
├── components/            # Reusable components
│   ├── ui/               # UI components (Button, Card, Input)
│   └── dashboard/        # Dashboard-specific components
├── contexts/             # React contexts
│   └── AuthContext.tsx   # Authentication
├── config/               # Configuration
│   └── api.ts           # API endpoints
├── constants/            # Design system
│   ├── theme.ts         # Colors (light/dark)
│   └── styles.ts        # Spacing, typography
├── docs/                # 📚 Documentation
│   ├── guides/          # User guides
│   ├── features/        # Feature documentation
│   ├── fixes/           # Bug fixes
│   └── styling/         # Design system docs
├── scripts/             # Utility scripts
└── suppress-warnings.js # Suppress library warnings
```

## 🎨 Styles Organization

Stylesheets are now separated from component files for better maintainability:

- **Location:** `app/src/styles/`
- **Pattern:** Each major page has its own style file
- **Import:** `import { settingsStyles } from '@/app/src/styles'`
- **Benefits:** Cleaner code, easier maintenance, better reusability

See [STYLES_SEPARATION_COMPLETE.md](./STYLES_SEPARATION_COMPLETE.md) for details.

## 📚 Documentation

- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Commands and quick tips
- **[docs/README.md](./docs/README.md)** - Complete documentation index
- **[docs/guides/](./docs/guides/)** - Setup and usage guides
- **[docs/features/](./docs/features/)** - Feature documentation

## ✨ Features

- ✅ Authentication with session persistence
- ✅ Network access from any device
- ✅ Dashboard with charts and stats
- ✅ Service management
- ✅ Settings and configuration
- ✅ Light/Dark theme
- ✅ Responsive design
- ✅ Top tab navigation

## 🔧 Development

```bash
# Install dependencies
npm install

# Start web server
npm run start:web

# Start with LAN access
npm run start:lan
```

## 🌐 Network Access

The admin dashboard is automatically accessible on your network when started from the backend.

See [docs/guides/NETWORK_QUICK_START.md](./docs/guides/NETWORK_QUICK_START.md) for details.

## 🎨 Design System

- **Colors:** `constants/theme.ts`
- **Spacing:** `constants/styles.ts`
- **Components:** `components/ui/`

See [docs/styling/](./docs/styling/) for complete design system documentation.

## 🐛 Troubleshooting

- **Can't login?** Check credentials: admin/admin123
- **Can't access from network?** Check firewall settings
- **Warnings in console?** They're suppressed automatically

See [docs/FIXES_COMPLETE.md](./docs/FIXES_COMPLETE.md) for all fixes.

## 📖 Learn More

- [Quick Reference](./QUICK_REFERENCE.md) - All commands in one place
- [Documentation Index](./docs/README.md) - Complete docs
- [Network Setup](./docs/guides/NETWORK_QUICK_START.md) - Network access guide

---

**Clean, organized, and ready to use!** 🎉
