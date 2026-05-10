"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  DollarSign, 
  Users, 
  ShoppingBag,
  TrendingUp,
  RefreshCw 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AdminMealForm } from '@/components/admin/AdminMealForm';
import { AdminMealsList } from '@/components/admin/AdminMealsList';
import { AdminStats } from '@/components/admin/AdminStats';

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

export default function AdminPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState<'weekly' | 'minimart'>('weekly');

  // Fetch meals from Supabase
  const fetchMeals = async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from('meals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setMeals(data || []);
    } catch (error) {
      console.error('Error fetching meals:', error);
      toast({
        title: "Error",
        description: "Failed to fetch meals. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Load meals on component mount
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchMeals();
    }
  }, [user]);

  const handleDeleteMeal = async (id: number) => {
    if (!confirm('Are you sure you want to delete this meal?')) return;

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('meals')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: "Meal deleted successfully.",
      });

      // Refresh the meals list
      fetchMeals();
    } catch (error) {
      console.error('Error deleting meal:', error);
      toast({
        title: "Error",
        description: "Failed to delete meal. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleToggleActive = async (id: number, currentStatus: boolean) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('meals')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: `Meal ${currentStatus ? 'deactivated' : 'activated'} successfully.`,
      });

      // Refresh the meals list
      fetchMeals();
    } catch (error) {
      console.error('Error toggling meal status:', error);
      toast({
        title: "Error",
        description: "Failed to update meal status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleSaveMeal = () => {
    setShowForm(false);
    setSelectedMeal(null);
    fetchMeals(); // Refresh the list
  };

  const handleEditMeal = (meal: Meal) => {
    setSelectedMeal(meal);
    setShowForm(true);
  };

  const handleAddMeal = (category: 'weekly' | 'minimart') => {
    setDefaultCategory(category);
    setSelectedMeal(null);
    setShowForm(true);
  };

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage meals, view statistics, and monitor orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <AdminStats meals={meals} />
        </div>

        {/* Main Content */}
        <Tabs defaultValue="meals" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="meals" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Meals
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="meals" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Manage Meals</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAddMeal('weekly')}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Weekly Meal
                    </Button>
                    <Button
                      onClick={() => handleAddMeal('minimart')}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Mini Mart Item
                    </Button>
                    <Button
                      onClick={fetchMeals}
                      variant="outline"
                      size="icon"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <AdminMealsList
                  meals={meals}
                  loading={loading}
                  onEdit={handleEditMeal}
                  onDelete={handleDeleteMeal}
                  onToggleActive={handleToggleActive}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Order management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">User management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Meal Form Modal */}
        {showForm && (
          <AdminMealForm
            meal={selectedMeal}
            defaultCategory={defaultCategory}
            onSave={handleSaveMeal}
            onClose={() => setShowForm(false)}
          />
        )}
      </div>
    </div>
  );
}
