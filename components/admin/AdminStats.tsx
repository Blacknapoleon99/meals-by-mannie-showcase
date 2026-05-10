"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, ShoppingBag, TrendingUp } from 'lucide-react';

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
  created_at: string;
  updated_at: string;
}

interface AdminStatsProps {
  meals: Meal[];
}

export function AdminStats({ meals }: AdminStatsProps) {
  const weeklyMeals = meals.filter(m => m.category === 'weekly' && m.is_active);
  const minimartItems = meals.filter(m => m.category === 'minimart' && m.is_active);
  const averagePrice = meals.length > 0 
    ? meals.reduce((sum, meal) => sum + meal.price, 0) / meals.length 
    : 0;
  const averageRating = meals.length > 0 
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
  );
}
 