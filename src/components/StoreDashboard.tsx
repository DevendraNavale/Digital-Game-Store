import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Logo } from './Logo';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Slider } from './ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { useStore } from '../lib/store';
import { games, Game } from '../lib/gameData';
import { 
  Search, Heart, ShoppingCart, User, Star, ChevronLeft, ChevronRight,
  Play, X, Filter, LogOut, Library
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface StoreDashboardProps {
  onNavigateToCart: () => void;
}

export const StoreDashboard: React.FC<StoreDashboardProps> = ({ onNavigateToCart }) => {
  const { user, logout, cart, addToCart, removeFromCart, wishlist, addToWishlist, removeFromWishlist, library, isInCart, isInWishlist, isInLibrary } = useStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [releaseYear, setReleaseYear] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [systemReq, setSystemReq] = useState<string>('all');
  const [multiplayerFilter, setMultiplayerFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popularity');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const categories = [
    'All', 'Action', 'Adventure', 'RPG', 'Strategy', 'Racing', 'Simulation', 
    'Indie', 'Multiplayer', 'Free-to-Play', 'Horror', 'Sports', 'Puzzle', 'Casual'
  ];

  const allGenres = Array.from(new Set(games.flatMap(g => g.genre)));
  const platforms = ['All', 'PC', 'Console', 'Mobile'];
  const years = ['All', '2026', '2025', '2024', '2023'];

  const featuredGames = games.filter(g => g.featured);

  const filteredGames = useMemo(() => {
    let filtered = [...games];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        g =>
          g.title.toLowerCase().includes(query) ||
          g.developer.toLowerCase().includes(query) ||
          g.publisher.toLowerCase().includes(query) ||
          g.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    // Category
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'free-to-play') {
        filtered = filtered.filter(g => g.price === 0);
      } else if (selectedCategory === 'multiplayer') {
        filtered = filtered.filter(g => g.multiplayer);
      } else {
        filtered = filtered.filter(g => 
          g.genre.map(genre => genre.toLowerCase()).includes(selectedCategory.toLowerCase()) ||
          g.tags.map(tag => tag.toLowerCase()).includes(selectedCategory.toLowerCase())
        );
      }
    }

    // Price range
    filtered = filtered.filter(g => g.price >= priceRange[0] && g.price <= priceRange[1]);

    // Genres
    if (selectedGenres.length > 0) {
      filtered = filtered.filter(g => 
        selectedGenres.some(genre => g.genre.includes(genre))
      );
    }

    // Platform
    if (selectedPlatform !== 'all') {
      filtered = filtered.filter(g => g.platform.includes(selectedPlatform));
    }

    // Release year
    if (releaseYear !== 'all') {
      filtered = filtered.filter(g => g.releaseYear.toString() === releaseYear);
    }

    // Rating
    if (minRating > 0) {
      filtered = filtered.filter(g => g.rating >= minRating);
    }

    // System requirements
    if (systemReq !== 'all') {
      filtered = filtered.filter(g => g.systemReq === systemReq);
    }

    // Multiplayer
    if (multiplayerFilter !== 'all') {
      filtered = filtered.filter(g => g.multiplayer === (multiplayerFilter === 'yes'));
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => b.releaseYear - a.releaseYear);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default: // popularity
        filtered.sort((a, b) => {
          const aScore = (a.topSeller ? 3 : 0) + (a.trending ? 2 : 0) + (a.featured ? 1 : 0);
          const bScore = (b.topSeller ? 3 : 0) + (b.trending ? 2 : 0) + (b.featured ? 1 : 0);
          return bScore - aScore;
        });
    }

    return filtered;
  }, [searchQuery, selectedCategory, priceRange, selectedGenres, selectedPlatform, releaseYear, minRating, systemReq, multiplayerFilter, sortBy]);

  const handleAddToCart = (game: Game) => {
    if (isInLibrary(game.id)) {
      toast.info('You already own this game');
      return;
    }
    if (isInCart(game.id)) {
      toast.info('Already in cart');
      return;
    }
    addToCart(game);
    toast.success('Added to cart');
  };

  const handleToggleWishlist = (game: Game) => {
    if (isInWishlist(game.id)) {
      removeFromWishlist(game.id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(game);
      toast.success('Added to wishlist');
    }
  };

  const handleBuyNow = (game: Game) => {
    if (isInLibrary(game.id)) {
      toast.info('You already own this game');
      return;
    }
    if (!isInCart(game.id)) {
      addToCart(game);
    }
    onNavigateToCart();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPriceRange([0, 3000]);
    setSelectedGenres([]);
    setSelectedPlatform('all');
    setReleaseYear('all');
    setMinRating(0);
    setSystemReq('all');
    setMultiplayerFilter('all');
  };

  const formatPrice = (price: number) => {
    if (price === 0) return 'Free';
    return `₹ ${price.toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glassmorphism border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Logo size="sm" />

          {/* Search */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                type="text"
                placeholder="Search games, developers, publishers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input-background border-border"
              />
            </div>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Heart size={20} />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {wishlist.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Wishlist ({wishlist.length})</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-120px)] mt-4">
                  <div className="space-y-4">
                    {wishlist.map((game) => (
                      <Card key={game.id} className="p-3">
                        <div className="flex gap-3">
                          <img src={game.coverUrl} alt={game.title} className="w-20 h-20 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate">{game.title}</h4>
                            <p className="text-primary">{formatPrice(game.price)}</p>
                            <div className="flex gap-2 mt-2">
                              <Button size="sm" onClick={() => handleAddToCart(game)} disabled={isInLibrary(game.id)}>
                                {isInLibrary(game.id) ? 'Owned' : 'Add to Cart'}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => removeFromWishlist(game.id)}>
                                <X size={16} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                    {wishlist.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">Your wishlist is empty</p>
                    )}
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>

            <Button variant="ghost" size="icon" className="relative" onClick={onNavigateToCart}>
              <ShoppingCart size={20} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Library size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>My Library ({library.length})</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-120px)] mt-4">
                  <div className="space-y-4">
                    {library.map((game) => (
                      <Card key={game.id} className="p-3">
                        <div className="flex gap-3">
                          <img src={game.coverUrl} alt={game.title} className="w-20 h-20 object-cover rounded" />
                          <div className="flex-1">
                            <h4 className="truncate">{game.title}</h4>
                            <Button size="sm" className="mt-2 bg-primary hover:bg-primary/90">
                              <Play size={16} className="mr-1" /> Play
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                    {library.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No games in your library yet</p>
                    )}
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Profile</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p>{user?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{user?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Region</p>
                    <p>{user?.region}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Stats</p>
                    <div className="space-y-1">
                      <p>Games in Library: {library.length}</p>
                      <p>Wishlist Items: {wishlist.length}</p>
                      <p>Cart Items: {cart.length}</p>
                    </div>
                  </div>
                  <Button variant="destructive" className="w-full" onClick={logout}>
                    <LogOut size={16} className="mr-2" /> Logout
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero Carousel */}
      <section className="relative h-[500px] overflow-hidden">
        <motion.div
          key={featuredIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <img
            src={featuredGames[featuredIndex]?.coverUrl}
            alt={featuredGames[featuredIndex]?.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </motion.div>

        <div className="relative container mx-auto px-4 h-full flex flex-col justify-end pb-12">
          <motion.div
            key={`content-${featuredIndex}`}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="max-w-2xl"
          >
            {featuredGames[featuredIndex]?.discount && (
              <Badge className="bg-destructive text-destructive-foreground mb-2">
                -{featuredGames[featuredIndex].discount}% OFF
              </Badge>
            )}
            <h1 className="text-5xl mb-4">{featuredGames[featuredIndex]?.title}</h1>
            <p className="text-xl text-muted-foreground mb-4 line-clamp-2">
              {featuredGames[featuredIndex]?.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {featuredGames[featuredIndex]?.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline">{tag}</Badge>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {featuredGames[featuredIndex]?.originalPrice && (
                  <span className="text-muted-foreground line-through">
                    ₹ {featuredGames[featuredIndex].originalPrice?.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-3xl text-primary">
                  {formatPrice(featuredGames[featuredIndex]?.price || 0)}
                </span>
              </div>
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => featuredGames[featuredIndex] && handleBuyNow(featuredGames[featuredIndex])}
                disabled={isInLibrary(featuredGames[featuredIndex]?.id || '')}
              >
                {isInLibrary(featuredGames[featuredIndex]?.id || '') ? 'In Library' : 'Buy Now'}
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => featuredGames[featuredIndex] && handleToggleWishlist(featuredGames[featuredIndex])}
              >
                <Heart 
                  size={20} 
                  className={isInWishlist(featuredGames[featuredIndex]?.id || '') ? 'fill-current' : ''}
                />
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Carousel controls */}
        <button
          onClick={() => setFeaturedIndex((prev) => (prev - 1 + featuredGames.length) % featuredGames.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card p-2 rounded-full"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={() => setFeaturedIndex((prev) => (prev + 1) % featuredGames.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card p-2 rounded-full"
        >
          <ChevronRight size={24} />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {featuredGames.map((_, i) => (
            <button
              key={i}
              onClick={() => setFeaturedIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === featuredIndex ? 'bg-primary w-8' : 'bg-muted-foreground/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Categories */}
        <div className="mb-8">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 pb-4">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category.toLowerCase().replace(' ', '-') ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.toLowerCase().replace(' ', '-'))}
                  className={
                    selectedCategory === category.toLowerCase().replace(' ', '-')
                      ? 'bg-primary text-primary-foreground'
                      : ''
                  }
                >
                  {category}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Filters & Results */}
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <Card className="p-4 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3>Filters</h3>
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              </div>

              <ScrollArea className="h-[calc(100vh-200px)]">
                <div className="space-y-6">
                  {/* Price Range */}
                  <div>
                    <label className="text-sm mb-2 block">Price Range</label>
                    <Slider
                      min={0}
                      max={3000}
                      step={100}
                      value={priceRange}
                      onValueChange={(value) => setPriceRange(value as [number, number])}
                      className="mb-2"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>₹{priceRange[0]}</span>
                      <span>₹{priceRange[1]}</span>
                    </div>
                  </div>

                  <Separator />

                  {/* Platform */}
                  <div>
                    <label className="text-sm mb-2 block">Platform</label>
                    <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {platforms.map((platform) => (
                          <SelectItem key={platform} value={platform.toLowerCase()}>
                            {platform}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Release Year */}
                  <div>
                    <label className="text-sm mb-2 block">Release Year</label>
                    <Select value={releaseYear} onValueChange={setReleaseYear}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toLowerCase()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* System Requirements */}
                  <div>
                    <label className="text-sm mb-2 block">System Requirements</label>
                    <Select value={systemReq} onValueChange={setSystemReq}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Mid">Mid</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Multiplayer */}
                  <div>
                    <label className="text-sm mb-2 block">Multiplayer</label>
                    <Select value={multiplayerFilter} onValueChange={setMultiplayerFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Minimum Rating */}
                  <div>
                    <label className="text-sm mb-2 block">Minimum Rating</label>
                    <Slider
                      min={0}
                      max={5}
                      step={0.5}
                      value={[minRating]}
                      onValueChange={(value) => setMinRating(value[0])}
                      className="mb-2"
                    />
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <Star size={14} className="fill-current text-yellow-500" />
                      {minRating.toFixed(1)}+
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </Card>
          </aside>

          {/* Mobile Filters */}
          <div className="lg:hidden fixed bottom-4 right-4 z-40">
            <Sheet>
              <SheetTrigger asChild>
                <Button size="lg" className="rounded-full shadow-lg bg-primary hover:bg-primary/90">
                  <Filter size={20} className="mr-2" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <Button variant="ghost" size="sm" onClick={resetFilters} className="mb-4">
                    Reset All
                  </Button>
                  {/* Same filters as desktop */}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Games Grid */}
          <div className="flex-1">
            {/* Sort & Count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'} found
              </p>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Games Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredGames.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="overflow-hidden group cursor-pointer hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 hover:scale-105">
                    <div className="relative aspect-[16/9] overflow-hidden" onClick={() => setSelectedGame(game)}>
                      <img
                        src={game.coverUrl}
                        alt={game.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      {game.discount && (
                        <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground">
                          -{game.discount}%
                        </Badge>
                      )}
                      
                      {game.topSeller && (
                        <Badge className="absolute top-2 right-2 bg-yellow-500 text-black">
                          TOP SELLER
                        </Badge>
                      )}
                      
                      {game.newRelease && (
                        <Badge className="absolute top-2 right-2 bg-primary">
                          NEW
                        </Badge>
                      )}

                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-card/80 hover:bg-card"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(game);
                        }}
                      >
                        <Heart
                          size={18}
                          className={isInWishlist(game.id) ? 'fill-current text-red-500' : ''}
                        />
                      </Button>
                    </div>

                    <div className="p-4">
                      <h3 className="truncate mb-2 cursor-pointer hover:text-primary" onClick={() => setSelectedGame(game)}>
                        {game.title}
                      </h3>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1">
                          <Star size={14} className="fill-current text-yellow-500" />
                          <span className="text-sm">{game.rating}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">{game.releaseYear}</span>
                        <span className="text-sm text-muted-foreground">•</span>
                        <Badge variant="outline" className="text-xs">{game.systemReq}</Badge>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {game.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          {game.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through block">
                              ₹{game.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                          <span className="text-xl text-primary">
                            {formatPrice(game.price)}
                          </span>
                        </div>
                        
                        <Button
                          size="sm"
                          onClick={() => handleAddToCart(game)}
                          disabled={isInLibrary(game.id)}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                          {isInLibrary(game.id) ? 'Owned' : 'Add to Cart'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {filteredGames.length === 0 && (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground mb-4">No games found</p>
                <Button onClick={resetFilters}>Reset Filters</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Game Details Modal */}
      <Dialog open={!!selectedGame} onOpenChange={() => setSelectedGame(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedGame && (
            <>
              <DialogHeader>
                <DialogTitle className="text-3xl">{selectedGame.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <img
                  src={selectedGame.coverUrl}
                  alt={selectedGame.title}
                  className="w-full h-64 object-cover rounded-lg"
                />

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Star className="fill-current text-yellow-500" />
                    <span>{selectedGame.rating}/5.0</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <span>{selectedGame.releaseYear}</span>
                  <Separator orientation="vertical" className="h-4" />
                  <Badge>{selectedGame.systemReq} Spec</Badge>
                  {selectedGame.multiplayer && <Badge variant="secondary">Multiplayer</Badge>}
                </div>

                <div>
                  <h4 className="mb-2">Description</h4>
                  <p className="text-muted-foreground">{selectedGame.description}</p>
                </div>

                <div>
                  <h4 className="mb-2">Features</h4>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    {selectedGame.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Developer</p>
                    <p>{selectedGame.developer}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Publisher</p>
                    <p>{selectedGame.publisher}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Platforms</p>
                    <p>{selectedGame.platform.join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Genres</p>
                    <p>{selectedGame.genre.join(', ')}</p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    {selectedGame.originalPrice && (
                      <span className="text-lg text-muted-foreground line-through block">
                        ₹{selectedGame.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                    <span className="text-3xl text-primary">
                      {formatPrice(selectedGame.price)}
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleToggleWishlist(selectedGame)}
                    >
                      <Heart 
                        size={18} 
                        className={`mr-2 ${isInWishlist(selectedGame.id) ? 'fill-current text-red-500' : ''}`}
                      />
                      {isInWishlist(selectedGame.id) ? 'In Wishlist' : 'Add to Wishlist'}
                    </Button>
                    <Button
                      onClick={() => handleAddToCart(selectedGame)}
                      disabled={isInLibrary(selectedGame.id)}
                      className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                    >
                      {isInLibrary(selectedGame.id) ? 'Owned' : 'Add to Cart'}
                    </Button>
                    <Button
                      onClick={() => handleBuyNow(selectedGame)}
                      disabled={isInLibrary(selectedGame.id)}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {isInLibrary(selectedGame.id) ? 'In Library' : 'Buy Now'}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
