"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import Link from 'next/link';

const allMeals = [
  {
    id: 1,
    name: "Wild Salmon & Quinoa Bowl",
    image: "/assets/meal-salmon.jpg",
    calories: 520,
    rating: 4.9,
    price: 16.99,
    tags: ["High Protein", "Omega-3", "Gluten-Free"],
    category: "weekly",
    description: "Atlantic salmon with quinoa, roasted vegetables, and tahini dressing",
    ingredients: "Wild salmon, quinoa, roasted bell peppers, cherry tomatoes, tahini dressing"
  },
  {
    id: 2,
    name: "Buddha Power Bowl",
    image: "/assets/meal-buddha-bowl.jpg",
    calories: 480,
    rating: 4.8,
    price: 14.99,
    tags: ["Plant-Based", "High Fiber", "Vegan"],
    category: "weekly",
    description: "Nutrient-packed bowl with chickpeas, avocado, and superfood greens",
    ingredients: "Chickpeas, quinoa, avocado, kale, pumpkin seeds, tahini dressing"
  },
  {
    id: 3,
    name: "Grass-Fed Steak Dinner",
    image: "/assets/meal-steak.jpg",
    calories: 580,
    rating: 4.9,
    price: 22.99,
    tags: ["Keto", "High Protein", "Low Carb"],
    category: "weekly",
    description: "Premium grass-fed beef with garlic herbs and seasonal vegetables",
    ingredients: "Grass-fed beef, asparagus, mushrooms, herb butter, cauliflower mash"
  },
  {
    id: 4,
    name: "Mediterranean Chickpea Bowl",
    image: "/assets/meal-mediterranean.jpg",
    calories: 450,
    rating: 4.7,
    price: 13.99,
    tags: ["Vegetarian", "Heart Healthy", "Mediterranean"],
    category: "weekly",
    description: "Mediterranean-inspired bowl with hummus, olives, and fresh herbs",
    ingredients: "Chickpeas, quinoa, cucumber, cherry tomatoes, kalamata olives, hummus"
  },
  {
    id: 5,
    name: "Teriyaki Chicken Bowl",
    image: "/assets/meal-teriyaki.jpg",
    calories: 510,
    rating: 4.8,
    price: 15.99,
    tags: ["Asian Inspired", "Balanced", "Protein"],
    category: "weekly",
    description: "Tender chicken with jasmine rice and crisp vegetables in teriyaki glaze",
    ingredients: "Grilled chicken, jasmine rice, broccoli, carrots, teriyaki sauce"
  },
  {
    id: 6,
    name: "Veggie Pasta Primavera",
    image: "/assets/meal-pasta.jpg",
    calories: 420,
    rating: 4.6,
    price: 12.99,
    tags: ["Vegetarian", "Comfort Food", "Fresh"],
    category: "weekly",
    description: "Fresh pasta with seasonal vegetables and herb-infused olive oil",
    ingredients: "Penne pasta, zucchini, bell peppers, cherry tomatoes, basil pesto"
  },
  // Mini-Mart Items - Snacks, Sides & Add-ons
  {
    id: 7,
    name: "Keto Cauliflower Bowl",
    image: "/assets/meal-keto.jpg",
    calories: 380,
    rating: 4.5,
    price: 8.99,
    tags: ["Keto", "Low Carb", "High Fat"],
    category: "minimart",
    description: "Creamy cauliflower base with avocado and healthy fats",
    ingredients: "Cauliflower rice, avocado, almonds, olive oil, herbs"
  },
  {
    id: 8,
    name: "Organic Protein Shake",
    image: "/assets/product-shake.jpg",
    calories: 250,
    rating: 4.7,
    price: 6.99,
    tags: ["Protein", "Post-Workout", "Organic"],
    category: "minimart",
    description: "Plant-based protein shake with superfoods and adaptogens",
    ingredients: "Pea protein, spinach, banana, almond milk, spirulina"
  },
  {
    id: 9,
    name: "Roasted Chickpea Snacks",
    image: "/assets/meal-mediterranean.jpg",
    calories: 150,
    rating: 4.6,
    price: 4.99,
    tags: ["Crunchy", "High Fiber", "Vegan"],
    category: "minimart",
    description: "Crispy roasted chickpeas with Mediterranean herbs",
    ingredients: "Chickpeas, olive oil, rosemary, garlic powder, sea salt"
  },
  {
    id: 10,
    name: "Mixed Nuts & Seeds",
    image: "/assets/meal-keto.jpg",
    calories: 180,
    rating: 4.8,
    price: 7.99,
    tags: ["High Protein", "Healthy Fats", "Keto"],
    category: "minimart",
    description: "Premium mix of almonds, walnuts, pumpkin seeds, and sunflower seeds",
    ingredients: "Almonds, walnuts, pumpkin seeds, sunflower seeds, sea salt"
  },
  {
    id: 11,
    name: "Kale Chips",
    image: "/assets/meal-keto.jpg",
    calories: 80,
    rating: 4.4,
    price: 5.99,
    tags: ["Low Calorie", "Vegan", "Superfood"],
    category: "minimart",
    description: "Crispy dehydrated kale chips with nutritional yeast",
    ingredients: "Organic kale, nutritional yeast, olive oil, sea salt"
  },
  {
    id: 12,
    name: "Avocado Toast Kit",
    image: "/assets/meal-buddha-bowl.jpg",
    calories: 320,
    rating: 4.9,
    price: 8.99,
    tags: ["Healthy Fats", "Quick Meal", "Fresh"],
    category: "minimart",
    description: "Everything you need for perfect avocado toast",
    ingredients: "Sourdough bread, ripe avocado, hemp hearts, lemon, sea salt"
  },
  {
    id: 13,
    name: "Green Smoothie Pack",
    image: "/assets/meal-buddha-bowl.jpg",
    calories: 200,
    rating: 4.7,
    price: 9.99,
    tags: ["Detox", "Vitamins", "Vegan"],
    category: "minimart",
    description: "Pre-portioned frozen smoothie ingredients",
    ingredients: "Spinach, mango, pineapple, ginger, coconut water"
  },
  {
    id: 14,
    name: "Energy Balls",
    image: "/assets/meal-keto.jpg",
    calories: 120,
    rating: 4.6,
    price: 3.99,
    tags: ["Natural Energy", "No Sugar Added", "Protein"],
    category: "minimart",
    description: "Date and nut energy balls with superfoods",
    ingredients: "Dates, almonds, chia seeds, cacao powder, coconut"
  },
  {
    id: 15,
    name: "Bone Broth",
    image: "/assets/meal-steak.jpg",
    calories: 45,
    rating: 4.8,
    price: 6.99,
    tags: ["Keto", "Collagen", "Healing"],
    category: "minimart",
    description: "Slow-simmered organic bone broth packed with nutrients",
    ingredients: "Grass-fed bones, filtered water, vegetables, herbs"
  },
  {
    id: 16,
    name: "Chia Pudding Cup",
    image: "/assets/meal-buddha-bowl.jpg",
    calories: 180,
    rating: 4.5,
    price: 5.99,
    tags: ["Omega-3", "High Fiber", "Vegan"],
    category: "minimart",
    description: "Creamy chia pudding with berry compote",
    ingredients: "Chia seeds, coconut milk, vanilla, maple syrup, mixed berries"
  },
  {
    id: 17,
    name: "Quinoa Salad Side",
    image: "/assets/meal-mediterranean.jpg",
    calories: 220,
    rating: 4.7,
    price: 7.99,
    tags: ["Gluten-Free", "Complete Protein", "Fresh"],
    category: "minimart",
    description: "Refreshing quinoa salad with herbs and vegetables",
    ingredients: "Quinoa, cucumber, cherry tomatoes, parsley, lemon vinaigrette"
  },
  {
    id: 18,
    name: "Sweet Potato Fries",
    image: "/assets/meal-pasta.jpg",
    calories: 160,
    rating: 4.6,
    price: 6.99,
    tags: ["Baked", "Vitamin A", "Comfort Food"],
    category: "minimart",
    description: "Crispy baked sweet potato fries with herbs",
    ingredients: "Sweet potatoes, olive oil, rosemary, paprika, sea salt"
  },
  {
    id: 19,
    name: "Kombucha Bottle",
    image: "/assets/product-shake.jpg",
    calories: 50,
    rating: 4.4,
    price: 4.99,
    tags: ["Probiotics", "Digestive Health", "Organic"],
    category: "minimart",
    description: "Organic fermented kombucha with live cultures",
    ingredients: "Organic tea, organic cane sugar, live cultures"
  },
  {
    id: 20,
    name: "Hummus & Veggie Pack",
    image: "/assets/meal-mediterranean.jpg",
    calories: 140,
    rating: 4.8,
    price: 6.99,
    tags: ["Plant Protein", "Fresh", "Mediterranean"],
    category: "minimart",
    description: "House-made hummus with fresh cut vegetables",
    ingredients: "Chickpeas, tahini, carrots, cucumber, bell peppers"
  }
];

const categories = [
  {
    id: "weekly",
    name: "Weekly Meals",
    description: "Fresh, chef-prepared meals delivered weekly. Choose your favorites and build your perfect meal plan."
  },
  {
    id: "minimart", 
    name: "Mini-Mart",
    description: "Healthy snacks, sides, and add-ons to complement your weekly meal delivery."
  }
];

const filterTags = [
  "All",
  "High Protein", 
  "Vegetarian",
  "Vegan",
  "Keto",
  "Low Carb",
  "Gluten-Free",
  "Asian Inspired",
  "Mediterranean",
  // Mini-mart specific tags
  "Protein",
  "Healthy Fats",
  "Superfood",
  "Organic",
  "Probiotics",
  "Natural Energy",
  "Fresh",
  "Crunchy"
];

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState("weekly");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [selectedMeals, setSelectedMeals] = useState<number[]>([]);
  
  const { addItem, getTotalItems, getTotalPrice } = useCart();
  const { toast } = useToast();

  const filteredMeals = allMeals.filter(meal => {
    const categoryMatch = meal.category === activeCategory;
    const filterMatch = selectedFilter === "All" || meal.tags.includes(selectedFilter);
    return categoryMatch && filterMatch;
  });

  const toggleMealSelection = (mealId: number) => {
    setSelectedMeals(prev => 
      prev.includes(mealId) 
        ? prev.filter(id => id !== mealId)
        : [...prev, mealId]
    );
  };

  const addToCart = (mealId: number) => {
    const meal = allMeals.find(m => m.id === mealId);
    if (!meal) return;
    
    addItem({
      id: meal.id,
      name: meal.name,
      price: meal.price,
      image: meal.image,
      category: meal.category as 'weekly' | 'minimart'
    });
    
    toast({
      title: "Added to cart!",
      description: `${meal.name} has been added to your cart.`,
    });
  };

  const addPlanToCart = () => {
    selectedMeals.forEach(mealId => {
      const meal = allMeals.find(m => m.id === mealId);
      if (meal) {
        addItem({
          id: meal.id,
          name: meal.name,
          price: meal.price,
          image: meal.image,
          category: meal.category as 'weekly' | 'minimart'
        });
      }
    });
    
    toast({
      title: "Plan added to cart!",
      description: `${selectedMeals.length} meals added to your cart.`,
    });
    
    setSelectedMeals([]);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              This Week's Menu
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Fresh, chef-prepared meals delivered weekly. Choose your favorites and build your 
              perfect meal plan.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-8">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="weekly">Weekly Meals</TabsTrigger>
            <TabsTrigger value="minimart">Mini-Mart</TabsTrigger>
          </TabsList>
          
          {categories.map(category => (
            <TabsContent key={category.id} value={category.id}>
              <div className="text-center mb-8">
                <p className="text-muted-foreground">{category.description}</p>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Filter Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filterTags.map((tag) => (
            <Button
              key={tag}
              variant={selectedFilter === tag ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter(tag)}
              className="rounded-full"
            >
              {tag}
            </Button>
          ))}
        </div>

        {/* Cart Summary */}
        {getTotalItems() > 0 && (
          <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-4 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-secondary" />
                <span className="font-medium">
                  {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''} in cart
                </span>
                <span className="text-muted-foreground">
                  Total: ${getTotalPrice().toFixed(2)}
                </span>
              </div>
              <Link href="/cart">
                <Button variant="hero">
                  View Cart
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Selected Meals Summary */}
        {selectedMeals.length > 0 && activeCategory === "weekly" && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-8">
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {selectedMeals.length} meal{selectedMeals.length !== 1 ? 's' : ''} selected for weekly plan
              </span>
              <Button variant="hero" onClick={addPlanToCart}>
                Add Plan to Cart
              </Button>
            </div>
          </div>
        )}

        {/* Meals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMeals.map((meal) => (
            <Card key={meal.id} className="overflow-hidden hover-lift relative">
              <div className="relative">
                <Image
                  src={meal.image}
                  alt={meal.name}
                  width={400}
                  height={300}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-white/90 text-foreground">
                    {meal.calories} cal
                  </Badge>
                </div>
                <div className="absolute top-4 left-4">
                  <Badge variant="default" className="bg-secondary text-secondary-foreground font-bold">
                    ${meal.price}
                  </Badge>
                </div>
                {selectedMeals.includes(meal.id) && activeCategory === "weekly" && (
                  <div className="absolute inset-0 bg-primary/20 border-2 border-primary flex items-center justify-center">
                    <div className="bg-primary text-primary-foreground rounded-full p-2">
                      <Plus className="w-6 h-6" />
                    </div>
                  </div>
                )}
              </div>
              
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg">{meal.name}</h3>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{meal.rating}</span>
                  </div>
                </div>
                
                <p className="text-muted-foreground text-sm mb-3">{meal.description}</p>
                
                <div className="text-xs text-muted-foreground mb-4">
                  <strong>Ingredients:</strong> {meal.ingredients}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {meal.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  {activeCategory === "weekly" ? (
                    <Button 
                      className="flex-1" 
                      variant={selectedMeals.includes(meal.id) ? "default" : "outline"}
                      onClick={() => toggleMealSelection(meal.id)}
                    >
                      {selectedMeals.includes(meal.id) ? (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Added to Plan
                        </>
                      ) : (
                        "Add to Plan"
                      )}
                    </Button>
                  ) : (
                    <Button 
                      className="flex-1" 
                      variant="outline"
                      onClick={() => addToCart(meal.id)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredMeals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No meals found for the selected filter. Try a different category or filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
