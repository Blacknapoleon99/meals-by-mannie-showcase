"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, Plus, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { createClient } from '@/lib/supabase-client';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface Meal {
  id?: number;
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
}

interface AdminMealFormProps {
  meal?: Meal | null;
  onClose: () => void;
  onSave: (mealData: Meal) => void;
  defaultCategory?: 'weekly' | 'minimart';
}

const availableTags = [
  "High Protein", "Vegetarian", "Vegan", "Keto", "Low Carb", "Gluten-Free",
  "Asian Inspired", "Mediterranean", "Protein", "Healthy Fats", "Superfood",
  "Organic", "Probiotics", "Natural Energy", "Fresh", "Crunchy", "Low Calorie",
  "Post-Workout", "Omega-3", "High Fiber", "Heart Healthy", "Comfort Food",
  "Plant-Based", "Balanced", "Detox", "Vitamins", "No Sugar Added", 
  "Collagen", "Healing", "Complete Protein", "Vitamin A", "Baked",
  "Digestive Health", "Plant Protein"
];

export function AdminMealForm({ meal, onClose, onSave, defaultCategory = 'weekly' }: AdminMealFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<Meal>({
    name: '',
    description: '',
    ingredients: '',
    image_url: '',
    calories: 0,
    price: 0,
    rating: 4.5,
    category: defaultCategory,
    tags: [],
    is_active: true,
    nutrition: {
      protein: '',
      carbs: '',
      fat: '',
      fiber: ''
    },
    preparation_time: 3,
    chef_notes: '',
    ...meal
  });

  const handleInputChange = (field: keyof Meal, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNutritionChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      nutrition: {
        ...prev.nutrition,
        [field]: value
      }
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 10MB for better performance)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }

    setUploadingImage(true);
    console.log('[Image Upload] Starting upload', file);

    try {
      const supabase = createClient();
      
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('You must be logged in to upload images');
      }

      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `meal-images/${fileName}`;

      console.log('[Image Upload] Uploading to path:', filePath);

      // Upload file to Supabase Storage
      const { error: uploadError, data } = await supabase.storage
        .from('images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('[Image Upload] Upload error:', uploadError);
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      console.log('[Image Upload] Upload successful, getting public URL');

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      console.log('[Image Upload] Public URL:', publicUrl);

      // Update form data with the image URL
      setFormData(prev => ({
        ...prev,
        image_url: publicUrl
      }));

      toast({
        title: "Image uploaded successfully",
        description: "Your image has been uploaded and is ready to use."
      });
      
      console.log('[Image Upload] Success! Public URL:', publicUrl);
    } catch (error: any) {
      console.error('[Image Upload] Error uploading image:', error);
      const errorMessage = error?.message || 'Unknown error occurred';
      
      toast({
        title: "Upload failed",
        description: `${errorMessage}. Please try again or enter a URL manually.`,
        variant: "destructive"
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddTag = (tag: string) => {
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.description || formData.price <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      const supabase = createClient();
      
      const mealData = {
        ...formData,
        tags: formData.tags,
        nutrition: formData.nutrition || {}
      };

      if (meal?.id) {
        // Update existing meal
        const { error } = await supabase
          .from('meals')
          .update(mealData)
          .eq('id', meal.id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Meal updated successfully."
        });
      } else {
        // Create new meal
        const { error } = await supabase
          .from('meals')
          .insert([mealData]);

        if (error) throw error;

        toast({
          title: "Success", 
          description: "Meal created successfully."
        });
      }

      onSave(mealData);
    } catch (error) {
      console.error('Error saving meal:', error);
      toast({
        title: "Error",
        description: "Failed to save meal. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>
            {meal?.id ? 'Edit Meal' : 'Add New Meal'}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Meal name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly Meals</SelectItem>
                  <SelectItem value="minimart">Mini-Mart</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Brief description of the meal"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ingredients">Ingredients</Label>
            <Textarea
              id="ingredients"
              value={formData.ingredients}
              onChange={(e) => handleInputChange('ingredients', e.target.value)}
              placeholder="List main ingredients"
              rows={2}
            />
          </div>

          {/* Image Upload Section */}
          <div className="space-y-2">
            <Label>Meal Image</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    value={formData.image_url}
                    onChange={(e) => handleInputChange('image_url', e.target.value)}
                    placeholder="/assets/meal-example.jpg or upload below"
                  />
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <p className="text-xs text-muted-foreground">
                  Upload an image or enter a URL manually
                </p>
              </div>
              
              {formData.image_url && (
                <div className="relative">
                  <Image
                    src={formData.image_url}
                    alt="Meal preview"
                    width={200}
                    height={150}
                    className="rounded-lg object-cover w-full h-32"
                    onError={() => {
                      toast({
                        title: "Image Error",
                        description: "Failed to load image. Please check the URL.",
                        variant: "destructive"
                      });
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Nutritional & Pricing Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="calories">Calories</Label>
              <Input
                id="calories"
                type="number"
                value={formData.calories}
                onChange={(e) => handleInputChange('calories', parseInt(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="price">Price ($) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="rating">Rating</Label>
              <Input
                id="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={formData.rating}
                onChange={(e) => handleInputChange('rating', parseFloat(e.target.value) || 4.5)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prep_time">Prep Time (min)</Label>
              <Input
                id="prep_time"
                type="number"
                value={formData.preparation_time}
                onChange={(e) => handleInputChange('preparation_time', parseInt(e.target.value) || 3)}
              />
            </div>
          </div>

          {/* Nutrition Information */}
          <div className="space-y-2">
            <Label>Nutrition Information</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="protein" className="text-sm">Protein</Label>
                <Input
                  id="protein"
                  value={formData.nutrition?.protein || ''}
                  onChange={(e) => handleNutritionChange('protein', e.target.value)}
                  placeholder="e.g., 25g"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="carbs" className="text-sm">Carbs</Label>
                <Input
                  id="carbs"
                  value={formData.nutrition?.carbs || ''}
                  onChange={(e) => handleNutritionChange('carbs', e.target.value)}
                  placeholder="e.g., 30g"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fat" className="text-sm">Fat</Label>
                <Input
                  id="fat"
                  value={formData.nutrition?.fat || ''}
                  onChange={(e) => handleNutritionChange('fat', e.target.value)}
                  placeholder="e.g., 15g"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fiber" className="text-sm">Fiber</Label>
                <Input
                  id="fiber"
                  value={formData.nutrition?.fiber || ''}
                  onChange={(e) => handleNutritionChange('fiber', e.target.value)}
                  placeholder="e.g., 8g"
                />
              </div>
            </div>
          </div>

          {/* Chef Notes */}
          <div className="space-y-2">
            <Label htmlFor="chef_notes">Chef's Notes</Label>
            <Textarea
              id="chef_notes"
              value={formData.chef_notes || ''}
              onChange={(e) => handleInputChange('chef_notes', e.target.value)}
              placeholder="Personal notes about this dish..."
              rows={2}
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="is_active">Status</Label>
            <Select
              value={formData.is_active ? 'active' : 'inactive'}
              onValueChange={(value) => handleInputChange('is_active', value === 'active')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="cursor-pointer">
                  {tag}
                  <X 
                    className="w-3 h-3 ml-1" 
                    onClick={() => handleRemoveTag(tag)}
                  />
                </Badge>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Select onValueChange={handleAddTag}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Add a tag" />
                </SelectTrigger>
                <SelectContent>
                  {availableTags
                    .filter(tag => !formData.tags.includes(tag))
                    .map(tag => (
                      <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              variant="hero" 
              onClick={handleSave} 
              disabled={loading || uploadingImage}
              className="flex-1"
            >
              {loading ? (
                'Saving...'
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {meal?.id ? 'Update' : 'Create'} Meal
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 