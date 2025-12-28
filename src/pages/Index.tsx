import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Shield, RotateCcw, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/products/ProductCard';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const { data: featuredProducts } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_featured', true)
        .eq('is_active', true)
        .limit(4);
      return data || [];
    },
  });

  const { data: newArrivals } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(4);
      return data || [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      // First try to get featured categories
      const { data: featured } = await supabase
        .from('categories')
        .select('*')
        .eq('is_featured', true)
        .limit(4);

      if (featured && featured.length > 0) return featured;

      // Fallback to any 4 categories
      const { data } = await supabase.from('categories').select('*').limit(4);
      return data || [];
    },
  });

  const { data: siteSettings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*');
      const settings: Record<string, string> = {};
      data?.forEach((s) => { settings[s.key] = s.value; });
      return settings;
    },
  });

  // Default Fallbacks
  const heroTitle = siteSettings?.['hero_title'] || 'Embrace the Elegance of Indian Heritage';
  const heroSubtitle = siteSettings?.['hero_subtitle'] || 'Discover our exquisite collection of handcrafted sarees, woven with tradition and styled for the modern woman.';
  const heroButtonText = siteSettings?.['hero_button_text'] || 'Shop Collection';
  const heroImage = siteSettings?.['hero_image'] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1920';

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center bg-gradient-to-br from-primary via-primary to-maroon-dark overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 transition-all duration-700"
          style={{ backgroundImage: `url('${heroImage}')` }}
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl text-primary-foreground">
            <span className="inline-block text-gold-light font-medium mb-4 animate-fade-in">
              ✨ New Collection 2024
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight animate-fade-in">
              <div dangerouslySetInnerHTML={{ __html: heroTitle.replace('Elegance', '<span class="text-gold-light">Elegance</span>') }} />
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-fade-in">
              {heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in">
              <Link to="/shop">
                <Button variant="gold" size="xl">
                  {heroButtonText} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline-light" size="xl">
                  Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹5,000' },
              { icon: Shield, title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: RotateCcw, title: 'Easy Returns', desc: '7-day return policy' },
              { icon: Headphones, title: '24/7 Support', desc: 'Dedicated assistance' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <div className="p-3 bg-primary/10 rounded-full">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{feature.title}</h4>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">Shop by Category</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our curated collections of traditional and contemporary sarees
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {categories?.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group relative aspect-[3/4] rounded-lg overflow-hidden"
              >
                <img
                  src={cat.image_url || '/placeholder.svg'}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-6">
                  <h3 className="font-display text-xl lg:text-2xl font-semibold text-white mb-1">
                    {cat.name}
                  </h3>
                  <span className="text-white/80 text-sm group-hover:text-gold-light transition-colors">
                    Shop Now →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 lg:py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12">
            <div>
              <h2 className="font-display text-3xl lg:text-4xl font-bold mb-2">Featured Sarees</h2>
              <p className="text-muted-foreground">Handpicked selections from our finest collection</p>
            </div>
            <Link to="/shop" className="mt-4 md:mt-0">
              <Button variant="outline">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {featuredProducts?.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                originalPrice={product.original_price ? Number(product.original_price) : null}
                imageUrl={product.image_url}
                fabric={product.fabric}
                color={product.color}
              />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">New Arrivals</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Be the first to wear our latest designs
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {newArrivals?.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                originalPrice={product.original_price ? Number(product.original_price) : null}
                imageUrl={product.image_url}
                fabric={product.fabric}
                color={product.color}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">What Our Clients Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Priya S.", text: "The quality of the kanjivaram silk is absolutely stunning. I felt like a queen on my wedding day!" },
              { name: "Anjali M.", text: "Exceptional customer service and quick delivery. The saree was exactly as shown in the pictures." },
              { name: "Meera R.", text: "I love their contemporary collection. Perfect blend of tradition and modern style." }
            ].map((testimonial, i) => (
              <div key={i} className="bg-white/10 p-8 rounded-lg backdrop-blur-sm">
                <div className="flex gap-1 mb-4 text-gold-light">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star}>★</span>
                  ))}
                </div>
                <p className="mb-6 text-lg italic">"{testimonial.text}"</p>
                <p className="font-semibold text-gold-light">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 lg:py-24 bg-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
            Join Our Community
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Subscribe to receive updates on new arrivals, special offers, and styling tips.
          </p>
          <div className="max-w-md mx-auto flex gap-4">
            <input type="email" placeholder="Enter your email" className="flex-1 px-4 py-2 rounded-md border" />
            <Button>Subscribe</Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
