"use client";

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Eye, EyeOff } from 'lucide-react';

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

interface AdminMealsListProps {
  meals: Meal[];
  loading: boolean;
  onEdit: (meal: Meal) => void;
  onDelete: (id: number) => void;
  onToggleActive: (id: number, currentStatus: boolean) => void;
}

export function AdminMealsList({ 
  meals, 
  loading, 
  onEdit, 
  onDelete, 
  onToggleActive 
}: AdminMealsListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <div className="animate-pulse">
              <div className="bg-gray-200 h-48 w-full"></div>
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (meals.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">No meals found in this category.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {meals.map((meal) => (
        <Card key={meal.id} className={`overflow-hidden ${!meal.is_active ? 'opacity-60' : ''}`}>
          <div className="relative">
            <Image
              src={meal.image_url || '/placeholder.svg'}
              alt={meal.name}
              width={400}
              height={200}
              className="w-full h-48 object-cover"
            />
            <div className="absolute top-2 right-2 flex gap-1">
              <Badge variant={meal.is_active ? "default" : "secondary"}>
                {meal.is_active ? 'Active' : 'Inactive'}
              </Badge>
              <Badge variant="outline" className="bg-white/90">
                ${meal.price}
              </Badge>
            </div>
            <div className="absolute top-2 left-2">
              <Badge variant="secondary" className="bg-white/90 text-foreground">
                {meal.calories} cal
              </Badge>
            </div>
          </div>
          
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-lg leading-tight">{meal.name}</h3>
              <div className="flex items-center gap-1 text-sm">
                ⭐ {meal.rating}
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
              {meal.description}
            </p>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {meal.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {meal.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{meal.tags.length - 3}
                </Badge>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(meal)}
                className="flex-1"
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onToggleActive(meal.id, meal.is_active)}
              >
                {meal.is_active ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(meal.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
 