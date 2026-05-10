# Vite to Next.js Migration Plan

## Project Analysis Summary

Based on my analysis of the codebase, this is a React application built with Vite that includes:

- **Framework:** Vite + React 18 with TypeScript
- **Routing:** React Router DOM v6
- **Styling:** Tailwind CSS with custom configuration
- **UI Components:** shadcn/ui components with Radix UI primitives
- **State Management:** React Query (TanStack Query)
- **Theme Management:** next-themes (already Next.js compatible)
- **Build Tools:** Vite with React SWC plugin
- **Path Aliases:** `@` mapped to `./src`

## Migration Plan

### 1. Setup and Initial Configuration

#### Step 1.1: Create New Next.js Project

```bash
# Create a new Next.js project with TypeScript and Tailwind CSS
npx create-next-app@latest freshmeals-nextjs --typescript --tailwind --app --src-dir --import-alias "@/*"

# Navigate to the new project
cd freshmeals-nextjs
```

#### Step 1.2: Install Required Dependencies

```bash
# Install all production dependencies from the original project
npm install @hookform/resolvers @radix-ui/react-accordion @radix-ui/react-alert-dialog \
@radix-ui/react-aspect-ratio @radix-ui/react-avatar @radix-ui/react-checkbox \
@radix-ui/react-collapsible @radix-ui/react-context-menu @radix-ui/react-dialog \
@radix-ui/react-dropdown-menu @radix-ui/react-hover-card @radix-ui/react-label \
@radix-ui/react-menubar @radix-ui/react-navigation-menu @radix-ui/react-popover \
@radix-ui/react-progress @radix-ui/react-radio-group @radix-ui/react-scroll-area \
@radix-ui/react-select @radix-ui/react-separator @radix-ui/react-slider \
@radix-ui/react-slot @radix-ui/react-switch @radix-ui/react-tabs @radix-ui/react-toast \
@radix-ui/react-toggle @radix-ui/react-toggle-group @radix-ui/react-tooltip \
@tanstack/react-query class-variance-authority clsx cmdk date-fns embla-carousel-react \
input-otp lucide-react next-themes react-day-picker react-hook-form \
react-resizable-panels recharts sonner tailwind-merge tailwindcss-animate vaul zod

# Install dev dependencies
npm install -D @tailwindcss/typography
```

#### Step 1.3: Configure next.config.js

Create or update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode
  reactStrictMode: true,
  
  // Configure image domains if needed
  images: {
    domains: ['lovable.dev'],
  },
  
  // Preserve any custom webpack configurations if needed
  webpack: (config) => {
    // Add any custom webpack configs here
    return config;
  },
}

module.exports = nextConfig
```

### 2. File and Directory Restructuring

#### Step 2.1: Directory Structure Migration

From Vite structure to Next.js App Router:

```
Current Structure:          →  Next.js Structure:
/src                        →  /src
  /assets                   →  /src/assets (keep as-is)
  /components               →  /src/components (keep as-is)
  /hooks                    →  /src/hooks (keep as-is)
  /lib                      →  /src/lib (keep as-is)
  /pages                    →  /src/app (restructure)
  App.tsx                   →  /src/app/layout.tsx + providers.tsx
  main.tsx                  →  (delete - not needed)
  index.css                 →  /src/app/globals.css
/public                     →  /public (keep as-is)
index.html                  →  (delete - not needed)
```

#### Step 2.2: Public Directory

Copy all files from the Vite `public` directory to Next.js `public` directory:
- favicon.ico
- placeholder.svg
- robots.txt

### 3. Routing Migration

#### Step 3.1: Route Mapping

Convert React Router routes to Next.js file-based routing:

```
React Router Route    →  Next.js App Router Path
/                     →  /src/app/page.tsx
/menu                 →  /src/app/menu/page.tsx
/account              →  /src/app/account/page.tsx
/admin                →  /src/app/admin/page.tsx
/auth                 →  /src/app/auth/page.tsx
/* (404)              →  /src/app/not-found.tsx
```

#### Step 3.2: Create App Directory Structure

```bash
mkdir -p src/app/menu src/app/account src/app/admin src/app/auth
```

#### Step 3.3: Convert Route Components

For each page component, wrap with proper Next.js metadata:

```typescript
// Example: src/app/menu/page.tsx
import { Metadata } from 'next'
import MenuPage from '@/components/pages/MenuPage'

export const metadata: Metadata = {
  title: 'Menu - FreshMeals',
  description: 'Browse our weekly menu of fresh, chef-prepared meals',
}

export default function Menu() {
  return <MenuPage />
}
```

### 4. Layout and Provider Setup

#### Step 4.1: Create Root Layout

Create `src/app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FreshMeals - Premium Meal Delivery Service',
  description: 'Fresh, chef-prepared meals delivered weekly to your door. Healthy eating made simple and delicious.',
  authors: [{ name: 'FreshMeals' }],
  openGraph: {
    title: 'FreshMeals - Premium Meal Delivery Service',
    description: 'Fresh, chef-prepared meals delivered weekly to your door. Healthy eating made simple and delicious.',
    type: 'website',
    images: ['https://lovable.dev/opengraph-image-p98pqg.png'],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@lovable_dev',
    images: ['https://lovable.dev/opengraph-image-p98pqg.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-background flex flex-col">
            <Navigation />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
```

#### Step 4.2: Create Providers Component

Create `src/app/providers.tsx`:

```typescript
'use client'

import { TooltipProvider } from '@/components/ui/tooltip'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider>
          {children}
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
```

### 5. Component Migration

#### Step 5.1: Update Navigation Links

Replace React Router's `Link` and `useNavigate`:

```typescript
// Before (React Router)
import { Link, useNavigate } from 'react-router-dom'
const navigate = useNavigate()
<Link to="/menu">Menu</Link>
navigate('/auth')

// After (Next.js)
import Link from 'next/link'
import { useRouter } from 'next/navigation'
const router = useRouter()
<Link href="/menu">Menu</Link>
router.push('/auth')
```

#### Step 5.2: Add Client Directives

Add `'use client'` to components that use:
- Hooks (useState, useEffect, etc.)
- Event handlers
- Browser APIs
- Third-party client-side libraries

#### Step 5.3: Move Page Components

Move page components from `src/pages/*.tsx` to `src/components/pages/*.tsx` to separate concerns.

### 6. Static Assets and Styling

#### Step 6.1: Update CSS Imports

Rename `src/index.css` to `src/app/globals.css` and ensure it's imported in the root layout.

#### Step 6.2: Copy Tailwind Configuration

Copy the existing `tailwind.config.ts` and `postcss.config.js` to the Next.js project.

#### Step 6.3: Update components.json

Copy `components.json` for shadcn/ui components.

### 7. Build Configuration

#### Step 7.1: Update TypeScript Configuration

Merge TypeScript configurations, ensuring Next.js specific settings are preserved:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

#### Step 7.2: Update Package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

### 8. Toast and Sonner Setup

Add Toaster components to the root layout or a client component:

Create `src/app/toasters.tsx`:

```typescript
'use client'

import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'

export function Toasters() {
  return (
    <>
      <Toaster />
      <Sonner />
    </>
  )
}
```

Then add to layout.tsx before the closing body tag.

## Potential Pitfalls and Solutions

### 1. Client vs Server Component Issues

**Problem:** Components using hooks or browser APIs throw errors.
**Solution:** Add `'use client'` directive to the top of files that need client-side functionality.

### 2. Dynamic Imports

**Problem:** Vite's dynamic imports may not work the same in Next.js.
**Solution:** Use Next.js dynamic imports:
```typescript
import dynamic from 'next/dynamic'
const DynamicComponent = dynamic(() => import('./Component'))
```

### 3. Environment Variables

**Problem:** Environment variables need `NEXT_PUBLIC_` prefix for client-side access.
**Solution:** Rename all client-side env vars:
- `VITE_API_URL` → `NEXT_PUBLIC_API_URL`

### 4. Image Optimization

**Problem:** Regular `<img>` tags don't benefit from Next.js optimization.
**Solution:** Replace with Next.js Image component:
```typescript
import Image from 'next/image'
<Image src="/placeholder.svg" alt="..." width={100} height={100} />
```

### 5. API Routes

**Problem:** No backend API routes in current Vite setup.
**Solution:** If needed, create API routes in `src/app/api/` directory.

### 6. Build Output

**Problem:** Different build output structure.
**Solution:** Update deployment configurations to use Next.js output (`.next` directory).

## Final Verification Checklist

- [ ] All routes work correctly
- [ ] Navigation links use Next.js Link component
- [ ] All pages render without hydration errors
- [ ] Tailwind CSS styles apply correctly
- [ ] shadcn/ui components function properly
- [ ] React Query works for data fetching
- [ ] Toast notifications appear correctly
- [ ] Theme switching works (light/dark mode)
- [ ] Build completes without errors
- [ ] TypeScript has no compilation errors
- [ ] All static assets load properly
- [ ] Meta tags and SEO configured correctly
- [ ] Production build runs successfully

## Deployment

For deployment, use platforms that support Next.js:
- Vercel (recommended)
- Netlify
- AWS Amplify
- Docker containers

Update your CI/CD pipeline to use Next.js build commands and output directory.