"use client";

import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Star, Clock, Utensils, Truck, CheckCircle, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

const featuredMeals = [
  {
    id: 1,
    name: "Wild Salmon & Quinoa Bowl",
    image: "/assets/meal-salmon.jpg",
    calories: 520,
    rating: 4.9,
    tags: ["High Protein", "Omega-3", "Gluten-Free"],
    description: "Atlantic salmon with quinoa, roasted vegetables, and tahini dressing"
  },
  {
    id: 2,
    name: "Buddha Power Bowl",
    image: "/assets/meal-buddha-bowl.jpg",
    calories: 480,
    rating: 4.8,
    tags: ["Plant-Based", "High Fiber", "Vegan"],
    description: "Nutrient-packed bowl with chickpeas, avocado, and superfood greens"
  },
  {
    id: 3,
    name: "Grass-Fed Steak Dinner",
    image: "/assets/meal-steak.jpg",
    calories: 580,
    rating: 4.9,
    tags: ["Keto", "High Protein", "Low Carb"],
    description: "Premium grass-fed beef with garlic herbs and seasonal vegetables"
  },
  {
    id: 4,
    name: "Mediterranean Chickpea Bowl",
    image: "/assets/meal-mediterranean.jpg",
    calories: 450,
    rating: 4.7,
    tags: ["Vegetarian", "Heart Healthy", "Mediterranean"],
    description: "Mediterranean-inspired bowl with hummus, olives, and fresh herbs"
  },
  {
    id: 5,
    name: "Teriyaki Chicken Bowl",
    image: "/assets/meal-teriyaki.jpg",
    calories: 510,
    rating: 4.8,
    tags: ["Asian Inspired", "Balanced", "Protein"],
    description: "Tender chicken with jasmine rice and crisp vegetables in teriyaki glaze"
  },
  {
    id: 6,
    name: "Veggie Pasta Primavera",
    image: "/assets/meal-pasta.jpg",
    calories: 420,
    rating: 4.6,
    tags: ["Vegetarian", "Comfort Food", "Fresh"],
    description: "Fresh pasta with seasonal vegetables and herb-infused olive oil"
  }
];

const howItWorksSteps = [
  {
    icon: Utensils,
    title: "Choose Your Meals",
    description: "Select from our weekly rotating menu of chef-prepared, nutritionist-approved meals. Choose your favorites and build your perfect meal plan."
  },
  {
    icon: Truck,
    title: "Get Fresh Delivery",
    description: "Receive your meals delivered fresh to your door every week on your chosen day. All meals arrive perfectly packaged and ready to enjoy."
  },
  {
    icon: Clock,
    title: "Heat & Enjoy",
    description: "Simply heat and eat! Each meal is ready in under 3 minutes in the microwave. No prep, no cleanup, just delicious healthy food."
  }
];

const benefits = [
  "No Commitment",
  "Skip Anytime", 
  "Fresh Ingredients",
];

export default function HomePage() {
  const [selectedMeal, setSelectedMeal] = useState<any>(null);

  const handleAddToPlan = (meal: any) => {
    setSelectedMeal(meal);
    alert(`${meal.name} added to your plan!`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSlider />

      {/* Benefits Bar */}
      <section className="bg-primary text-primary-foreground py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center gap-8 text-center">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-secondary" />
                <span className="font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Getting fresh, healthy meals has never been easier. Here's how MealsByMannie works.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* How It Works Steps - 3 columns */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
              {howItWorksSteps.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="bg-secondary/10 border-2 border-secondary/30 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-medium hover:shadow-strong transition-smooth">
                    <step.icon className="w-10 h-10 text-secondary" />
                  </div>
                  <div className="bg-secondary text-secondary-foreground w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                    {index + 1}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>

            {/* Chef Mannie's Recommendations - 1 column */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8 shadow-medium">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-center">
                    👨‍🍳 Chef Mannie's Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="border-l-4 border-secondary pl-3">
                      <h4 className="font-semibold text-sm">This Week's Favorite</h4>
                      <p className="text-xs text-muted-foreground">Wild Salmon & Quinoa Bowl - Perfect balance of protein and omega-3s</p>
                    </div>
                    
                    <div className="border-l-4 border-secondary pl-3">
                      <h4 className="font-semibold text-sm">Best for Beginners</h4>
                      <p className="text-xs text-muted-foreground">Teriyaki Chicken Bowl - Familiar flavors with a healthy twist</p>
                    </div>
                    
                    <div className="border-l-4 border-secondary pl-3">
                      <h4 className="font-semibold text-sm">Plant-Based Pick</h4>
                      <p className="text-xs text-muted-foreground">Buddha Power Bowl - Packed with superfoods and nutrients</p>
                    </div>
                    
                    <div className="border-l-4 border-secondary pl-3">
                      <h4 className="font-semibold text-sm">Keto Champion</h4>
                      <p className="text-xs text-muted-foreground">Grass-Fed Steak Dinner - Low carb, high protein perfection</p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-3">
                      "These are my personal favorites this week. I've perfected each recipe to deliver maximum flavor and nutrition."
                    </p>
                    <p className="text-xs font-medium text-secondary">- Chef Mannie</p>
                  </div>
                  
                  <Link href="/menu">
                    <Button variant="outline" size="sm" className="w-full">
                      View All Meals
                      <ArrowRight className="w-3 h-3 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* MealsByMannie Logo Section */}
          <div className="mt-16 text-center">
            <div className="max-w-md mx-auto">
              <Image
                src="/MealsByMannie.png"
                alt="MealsByMannie"
                width={400}
                height={100}
                className="w-full h-auto"
                priority
              />
              <p className="text-sm text-muted-foreground mt-4">
                Premium meal delivery service
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Meals Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              This Week's Featured Meals
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Chef-crafted meals made with premium ingredients and delivered fresh to your door.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {featuredMeals.map((meal) => (
              <Card key={meal.id} className="overflow-hidden hover-lift">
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
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{meal.name}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{meal.rating}</span>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">{meal.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {meal.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => handleAddToPlan(meal)}
                  >
                    Add to Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center">
            <Link href="/menu">
              <Button size="lg" variant="hero">
                View Full Menu
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-16 bg-muted/50 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
            Ready to Start Eating Better?
          </h2>
          <p className="text-xl mb-8 text-muted-foreground">
            Join thousands of satisfied customers who have transformed their eating habits with 
            our fresh, convenient meal delivery service.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth">
              <Button size="xl" variant="hero" className="min-w-[200px]">
                Get Started Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Only 20 subscription slots available each week • No commitment required
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
