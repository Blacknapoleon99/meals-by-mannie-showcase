# MealsByMannie Admin Dashboard

A comprehensive admin dashboard for managing meal plans, orders, and customer data for the MealsByMannie service.

## Features

- ✅ **User Authentication**: Secure login with Supabase Auth
- ✅ **Admin Dashboard**: Complete meal and order management
- ✅ **Real-time Updates**: Live data synchronization
- ✅ **Image Upload**: Supabase Storage integration
- ✅ **Responsive Design**: Mobile-friendly interface
- ✅ **Order Management**: Track and update order status
- ✅ **Customer Profiles**: View and manage user data

## Quick Start

1. **Setup Database**: Run the SQL setup script in Supabase
2. **Create Admin User**: Add admin user through Supabase Dashboard
3. **Configure Environment**: Set up Supabase environment variables
4. **Deploy**: Deploy to Vercel or your preferred platform

## Admin Setup

1. **Go to Supabase Dashboard** > Authentication > Users
2. **Click "Add User"** and create admin account
3. **Run SQL** to grant admin role:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
   ```
4. **Test Login** with your admin credentials

## Database Schema

- **profiles**: User profiles and roles
- **meals**: Meal catalog with images and nutrition
- **orders**: Customer orders and status
- **cart_items**: Shopping cart functionality
- **order_items**: Order line items

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Deployment**: Vercel

## Development

```bash
npm install
npm run dev
```

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```