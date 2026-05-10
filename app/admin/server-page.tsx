import { requireAdmin } from '@/lib/auth-helpers';
import { createServerSupabaseClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  Users, 
  ShoppingBag,
  TrendingUp
} from 'lucide-react';

interface Meal {
  id: number;
  name: string;
  description: string;
  ingredients: string;
  image_url: string;
  calories: number;
  price: number;
  rating: number;
  category: 'weekly' | 'minimart';
  tags: string[];
  is_active: boolean;
  nutrition?: {
    protein?: string;
    carbs?: string;
    fat?: string;
    fiber?: string;
  };
  preparation_time?: number;
  chef_notes?: string;
  created_at: string;
  updated_at: string;
}

export default async function AdminServerPage() {
  // Server-side authentication check
  const { session, profile } = await requireAdmin();
  
  // Server-side data fetching
  const supabase = await createServerSupabaseClient();
  const { data: meals, error } = await supabase
    .from('meals')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching meals:', error);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-muted-foreground">Failed to load admin data.</p>
        </div>
      </div>
    );
  }

  const weeklyMeals = meals?.filter(m => m.category === 'weekly' && m.is_active) || [];
  const minimartItems = meals?.filter(m => m.category === 'minimart' && m.is_active) || [];
  const averagePrice = meals && meals.length > 0 
    ? meals.reduce((sum, meal) => sum + meal.price, 0) / meals.length 
    : 0;
  const averageRating = meals && meals.length > 0 
    ? meals.reduce((sum, meal) => sum + meal.rating, 0) / meals.length 
    : 0;

  const stats = [
    {
      title: "Weekly Meals",
      value: weeklyMeals.length,
      icon: ShoppingBag,
      description: "Active weekly meal options"
    },
    {
      title: "Mini-Mart Items",
      value: minimartItems.length,
      icon: Users,
      description: "Active mini-mart products"
    },
    {
      title: "Average Price",
      value: `$${averagePrice.toFixed(2)}`,
      icon: DollarSign,
      description: "Across all items"
    },
    {
      title: "Average Rating",
      value: averageRating.toFixed(1),
      icon: TrendingUp,
      description: "Customer satisfaction"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard (SSR)</h1>
          <p className="text-gray-600">
            Welcome back, {profile?.full_name || session.user.email}! 
            This page is server-side rendered for better security and performance.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Meals List */}
        <Card>
          <CardHeader>
            <CardTitle>All Meals (Server-Side Rendered)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {meals && meals.length > 0 ? (
                meals.map((meal) => (
                  <div key={meal.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-semibold">{meal.name}</h3>
                        <p className="text-sm text-gray-600">{meal.description}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={meal.category === 'weekly' ? 'default' : 'secondary'}>
                            {meal.category}
                          </Badge>
                          <Badge variant={meal.is_active ? 'default' : 'destructive'}>
                            {meal.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          <span className="text-sm text-gray-500">${meal.price}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">
                        Rating: {meal.rating}/5
                      </div>
                      <div className="text-sm text-gray-500">
                        {meal.calories} cal
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No meals found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* SSR Benefits Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>SSR Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">🔒 Enhanced Security</h4>
                <p className="text-sm text-gray-600">
                  Authentication happens on the server, reducing client-side exposure of sensitive data.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">⚡ Better Performance</h4>
                <p className="text-sm text-gray-600">
                  Initial page load includes pre-rendered content, improving perceived performance.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">🎯 SEO Friendly</h4>
                <p className="text-sm text-gray-600">
                  Search engines can crawl server-rendered content more effectively.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 