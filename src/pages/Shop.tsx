import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/products/ProductCard';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get('category');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [sortBy, setSortBy] = useState('newest');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*');
      return data || [];
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', categorySlug, priceRange, sortBy],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select('*, category:categories(name, slug)')
        .eq('is_active', true)
        .gte('price', priceRange[0])
        .lte('price', priceRange[1]);

      if (categorySlug) {
        const { data: cat } = await supabase.from('categories').select('id').eq('slug', categorySlug).maybeSingle();
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (sortBy === 'price-low') query = query.order('price', { ascending: true });
      else if (sortBy === 'price-high') query = query.order('price', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const { data } = await query;
      return data || [];
    },
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <h1 className="font-display text-3xl lg:text-4xl font-bold mb-2">
            {categorySlug ? categories?.find(c => c.slug === categorySlug)?.name || 'Shop' : 'All Sarees'}
          </h1>
          <p className="text-muted-foreground">
            {products?.length || 0} products found
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:w-64 space-y-6">
            <div className="bg-card p-4 rounded-lg border">
              <h3 className="font-semibold mb-4">Categories</h3>
              <div className="space-y-2">
                <Link to="/shop">
                  <Button variant={!categorySlug ? 'default' : 'ghost'} className="w-full justify-start">
                    All Sarees
                  </Button>
                </Link>
                {categories?.map((cat) => (
                  <Link key={cat.id} to={`/shop?category=${cat.slug}`}>
                    <Button
                      variant={categorySlug === cat.slug ? 'default' : 'ghost'}
                      className="w-full justify-start"
                    >
                      {cat.name}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-card p-4 rounded-lg border">
              <h3 className="font-semibold mb-4">Price Range</h3>
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                max={50000}
                step={500}
                className="mb-4"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>₹{priceRange[0].toLocaleString()}</span>
                <span>₹{priceRange[1].toLocaleString()}</span>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : products?.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {products?.map((product) => (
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
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
