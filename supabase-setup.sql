-- MealsByMannie Supabase Database Setup
-- Run this script in your Supabase SQL Editor to set up the necessary tables

-- Enable Row Level Security
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Meals table for admin management
CREATE TABLE IF NOT EXISTS meals (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    ingredients TEXT NOT NULL,
    image_url TEXT,
    calories INTEGER NOT NULL CHECK (calories > 0),
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    rating DECIMAL(2,1) DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
    category TEXT NOT NULL CHECK (category IN ('weekly', 'minimart')),
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    nutrition JSONB DEFAULT '{}', -- Store additional nutrition info
    preparation_time INTEGER DEFAULT 3, -- Minutes to prepare
    chef_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cart items table (updated to reference meals table)
CREATE TABLE IF NOT EXISTS cart_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    meal_id INTEGER REFERENCES meals ON DELETE CASCADE NOT NULL,
    quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'delivered', 'cancelled')),
    delivery_date DATE,
    delivery_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table (updated to reference meals table)
CREATE TABLE IF NOT EXISTS order_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES orders ON DELETE CASCADE NOT NULL,
    meal_id INTEGER REFERENCES meals ON DELETE CASCADE NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Everyone can view active meals" ON meals;
DROP POLICY IF EXISTS "Admins can view all meals" ON meals;
DROP POLICY IF EXISTS "Admins can insert meals" ON meals;
DROP POLICY IF EXISTS "Admins can update meals" ON meals;
DROP POLICY IF EXISTS "Admins can delete meals" ON meals;
DROP POLICY IF EXISTS "Users can view own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can insert own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can update own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can delete own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Users can insert own orders" ON orders;
DROP POLICY IF EXISTS "Users can update own orders" ON orders;
DROP POLICY IF EXISTS "Users can view own order items" ON order_items;
DROP POLICY IF EXISTS "Users can insert own order items" ON order_items;

-- Profiles RLS Policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Meals RLS Policies
CREATE POLICY "Everyone can view active meals" ON meals
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can view all meals" ON meals
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'admin'
        )
    );

CREATE POLICY "Admins can insert meals" ON meals
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'admin'
        )
    );

CREATE POLICY "Admins can update meals" ON meals
    FOR UPDATE USING (
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'admin'
        )
    );

CREATE POLICY "Admins can delete meals" ON meals
    FOR DELETE USING (
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'admin'
        )
    );

-- Cart items RLS Policies
CREATE POLICY "Users can view own cart items" ON cart_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items" ON cart_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items" ON cart_items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items" ON cart_items
    FOR DELETE USING (auth.uid() = user_id);

-- Orders RLS Policies
CREATE POLICY "Users can view own orders" ON orders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders" ON orders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders" ON orders
    FOR UPDATE USING (auth.uid() = user_id);

-- Order items RLS Policies
CREATE POLICY "Users can view own order items" ON order_items
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM orders WHERE id = order_items.order_id
        )
    );

CREATE POLICY "Users can insert own order items" ON order_items
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM orders WHERE id = order_items.order_id
        )
    );

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''),
        COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture', '')
    );
    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    -- If JSON extraction fails, insert with basic info
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, '');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at() 
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_meals_updated_at ON meals;
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;

-- Triggers for updated_at timestamp
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER update_meals_updated_at
    BEFORE UPDATE ON meals
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_meals_category ON meals(category);
CREATE INDEX IF NOT EXISTS idx_meals_is_active ON meals(is_active);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_meal_id ON cart_items(meal_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_meal_id ON order_items(meal_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Insert sample meals data
INSERT INTO meals (name, description, ingredients, image_url, calories, price, rating, category, tags, nutrition, chef_notes) VALUES
('Wild Salmon & Quinoa Bowl', 'Atlantic salmon with quinoa, roasted vegetables, and tahini dressing', 'Wild salmon, quinoa, roasted bell peppers, cherry tomatoes, tahini dressing', '/assets/meal-salmon.jpg', 520, 16.99, 4.9, 'weekly', '{"High Protein", "Omega-3", "Gluten-Free"}', '{"protein": "35g", "carbs": "42g", "fat": "18g", "fiber": "8g"}', 'One of my signature dishes - the salmon is wild-caught and perfectly seasoned'),
('Buddha Power Bowl', 'Nutrient-packed bowl with chickpeas, avocado, and superfood greens', 'Chickpeas, quinoa, avocado, kale, pumpkin seeds, tahini dressing', '/assets/meal-buddha-bowl.jpg', 480, 14.99, 4.8, 'weekly', '{"Plant-Based", "High Fiber", "Vegan"}', '{"protein": "18g", "carbs": "58g", "fat": "16g", "fiber": "15g"}', 'Perfect for plant-based nutrition - loaded with superfoods'),
('Grass-Fed Steak Dinner', 'Premium grass-fed beef with garlic herbs and seasonal vegetables', 'Grass-fed beef, asparagus, mushrooms, herb butter, cauliflower mash', '/assets/meal-steak.jpg', 580, 22.99, 4.9, 'weekly', '{"Keto", "High Protein", "Low Carb"}', '{"protein": "45g", "carbs": "12g", "fat": "28g", "fiber": "5g"}', 'Premium grass-fed beef cooked to perfection'),
('Mediterranean Chickpea Bowl', 'Mediterranean-inspired bowl with hummus, olives, and fresh herbs', 'Chickpeas, quinoa, cucumber, cherry tomatoes, kalamata olives, hummus', '/assets/meal-mediterranean.jpg', 450, 13.99, 4.7, 'weekly', '{"Vegetarian", "Heart Healthy", "Mediterranean"}', '{"protein": "16g", "carbs": "65g", "fat": "12g", "fiber": "12g"}', 'Mediterranean flavors with authentic ingredients'),
('Teriyaki Chicken Bowl', 'Tender chicken with jasmine rice and crisp vegetables in teriyaki glaze', 'Grilled chicken, jasmine rice, broccoli, carrots, teriyaki sauce', '/assets/meal-teriyaki.jpg', 510, 15.99, 4.8, 'weekly', '{"Asian Inspired", "Balanced", "Protein"}', '{"protein": "32g", "carbs": "58g", "fat": "12g", "fiber": "4g"}', 'Asian-inspired comfort food with a healthy twist'),
('Veggie Pasta Primavera', 'Fresh pasta with seasonal vegetables and herb-infused olive oil', 'Penne pasta, zucchini, bell peppers, cherry tomatoes, basil pesto', '/assets/meal-pasta.jpg', 420, 12.99, 4.6, 'weekly', '{"Vegetarian", "Comfort Food", "Fresh"}', '{"protein": "14g", "carbs": "68g", "fat": "12g", "fiber": "6g"}', 'Fresh vegetables and herbs make this pasta shine'),
('Keto Cauliflower Bowl', 'Creamy cauliflower base with avocado and healthy fats', 'Cauliflower rice, avocado, almonds, olive oil, herbs', '/assets/meal-keto.jpg', 380, 8.99, 4.5, 'minimart', '{"Keto", "Low Carb", "High Fat"}', '{"protein": "8g", "carbs": "12g", "fat": "35g", "fiber": "8g"}', 'Perfect keto-friendly side dish'),
('Organic Protein Shake', 'Plant-based protein shake with superfoods and adaptogens', 'Pea protein, spinach, banana, almond milk, spirulina', '/assets/product-shake.jpg', 250, 6.99, 4.7, 'minimart', '{"Protein", "Post-Workout", "Organic"}', '{"protein": "25g", "carbs": "15g", "fat": "3g", "fiber": "4g"}', 'Perfect post-workout recovery drink'),
('Mixed Nuts & Seeds', 'Premium mix of almonds, walnuts, pumpkin seeds, and sunflower seeds', 'Almonds, walnuts, pumpkin seeds, sunflower seeds, sea salt', '/assets/meal-keto.jpg', 180, 7.99, 4.8, 'minimart', '{"High Protein", "Healthy Fats", "Keto"}', '{"protein": "8g", "carbs": "6g", "fat": "15g", "fiber": "3g"}', 'Premium quality nuts and seeds for healthy snacking'),
('Kale Chips', 'Crispy dehydrated kale chips with nutritional yeast', 'Organic kale, nutritional yeast, olive oil, sea salt', '/assets/meal-keto.jpg', 80, 5.99, 4.4, 'minimart', '{"Low Calorie", "Vegan", "Superfood"}', '{"protein": "4g", "carbs": "8g", "fat": "3g", "fiber": "2g"}', 'Healthy snack alternative to regular chips')
ON CONFLICT DO NOTHING;

-- ========================================
-- ADMIN SETUP INSTRUCTIONS
-- ========================================
-- 
-- To create an admin user:
-- 
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Click "Add User" and create a new user with admin email
-- 3. Run the SQL below to make them admin:
-- 
-- UPDATE profiles SET role = 'admin', full_name = 'Chef Mannie Assistant' 
-- WHERE email = 'your-admin-email@example.com';
-- 
-- 4. Test the admin account by signing in on your website
-- 
-- ========================================

-- STORAGE SETUP FOR IMAGE UPLOADS
-- Create storage bucket for meal images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for images bucket
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete images" ON storage.objects;

-- Allow public access to view images
CREATE POLICY "Public Access" ON storage.objects
    FOR SELECT USING (bucket_id = 'images');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'images' 
        AND auth.role() = 'authenticated'
    );

-- Allow authenticated users to update their images
CREATE POLICY "Authenticated users can update images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'images' 
        AND auth.role() = 'authenticated'
    );

-- Allow authenticated users to delete images
CREATE POLICY "Authenticated users can delete images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'images' 
        AND auth.role() = 'authenticated'
    );

-- Database setup complete!
-- Remember to create your admin account using the steps above. 