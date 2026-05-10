# MealsByMannie Demo Guide

## Overview

This guide will help you test the MealsByMannie admin dashboard and website functionality.

## Admin Dashboard Access

### Creating an Admin Account

1. **Go to Supabase Dashboard** > Authentication > Users
2. **Click "Add User"** and create a new admin account
3. **Run this SQL** to grant admin privileges:
   ```sql
   UPDATE profiles SET role = 'admin', full_name = 'Chef Mannie Assistant' 
   WHERE email = 'your-admin-email@example.com';
   ```

### Testing Admin Features

1. **Login** with your admin credentials
2. **Navigate to Admin** section
3. **Test Meal Management**:
   - Add new meals
   - Edit existing meals
   - Upload images
   - Manage categories
4. **Test Order Management**:
   - View all orders
   - Update order status
   - Track customer information

## Website Features

### Public Pages
- **Homepage**: Landing page with hero section
- **Menu**: Browse available meals
- **Mini-Mart**: View products and supplements
- **About**: Company information

### User Features
- **Registration**: Create new user accounts
- **Login**: Access user dashboard
- **Cart**: Add items to shopping cart
- **Orders**: View order history

## Testing Checklist

### Admin Panel
- [ ] Login with admin credentials
- [ ] View dashboard statistics
- [ ] Add new meal
- [ ] Upload meal image
- [ ] Edit meal details
- [ ] Delete meal
- [ ] View all orders
- [ ] Update order status

### User Experience
- [ ] Register new account
- [ ] Login with user account
- [ ] Browse menu
- [ ] Add items to cart
- [ ] Complete checkout process
- [ ] View order history

### Responsive Design
- [ ] Test on desktop
- [ ] Test on tablet
- [ ] Test on mobile
- [ ] Check navigation menu
- [ ] Verify form functionality

## Troubleshooting

### Common Issues

1. **Login Problems**:
   - Verify email and password
   - Check if account exists in Supabase
   - Ensure admin role is assigned

2. **Image Upload Issues**:
   - Check Supabase Storage bucket permissions
   - Verify file size (max 10MB)
   - Ensure correct file format

3. **Database Errors**:
   - Run the SQL setup script
   - Check RLS policies
   - Verify table structure

## Support

If you encounter any issues, please check:
1. Supabase project configuration
2. Environment variables
3. Database permissions
4. Network connectivity