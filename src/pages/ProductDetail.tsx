import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Heart, Truck, Shield, RotateCcw, ChevronRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*, category:categories(name, slug)')
        .eq('slug', slug)
        .maybeSingle();
      return data;
    },
  });

  // Effect to set initial selected image
  if (product && !selectedImage) {
    setSelectedImage(product.image_url);
  }

  const handleAddToWishlist = async () => {
    if (!user) {
      toast({ title: "Please login", description: "You need to login to add items to wishlist", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from('wishlist').insert({ user_id: user.id, product_id: product?.id });
    if (error?.code === '23505') {
      toast({ title: "Already in wishlist" });
    } else if (error) {
      toast({ title: "Error", variant: "destructive" });
    } else {
      toast({ title: "Added to wishlist!" });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="aspect-[3/4] bg-muted animate-pulse rounded-lg" />
            <div className="space-y-4">
              <div className="h-8 bg-muted animate-pulse rounded w-3/4" />
              <div className="h-6 bg-muted animate-pulse rounded w-1/4" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Product not found</h1>
          <Link to="/shop"><Button>Back to Shop</Button></Link>
        </div>
      </Layout>
    );
  }

  // Combine main image and gallery images into a unique list
  const allImages = product ? Array.from(new Set([product.image_url, ...(product.images || [])].filter(Boolean))) : [];

  const discount = product.original_price
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
              <img
                src={selectedImage || product.image_url || '/placeholder.svg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discount > 0 && (
                <span className="absolute top-4 left-4 bg-gold text-foreground text-sm font-bold px-3 py-1 rounded">
                  {discount}% OFF
                </span>
              )}
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-20 aspect-square rounded overflow-hidden border-2 transition-colors ${selectedImage === img ? 'border-primary' : 'border-transparent hover:border-gray-300'}`}
                  >
                    <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              {product.category && (
                <Link to={`/shop?category=${product.category.slug}`} className="text-sm text-primary hover:underline">
                  {product.category.name}
                </Link>
              )}
              <h1 className="font-display text-3xl lg:text-4xl font-bold mt-2">{product.name}</h1>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">₹{Number(product.price).toLocaleString()}</span>
              {product.original_price && (
                <span className="text-xl text-muted-foreground line-through">
                  ₹{Number(product.original_price).toLocaleString()}
                </span>
              )}
            </div>

            {/* Product Details */}
            <div className="grid grid-cols-2 gap-4 py-4 border-y">
              {product.fabric && (
                <div><span className="text-muted-foreground">Fabric:</span> <span className="font-medium">{product.fabric}</span></div>
              )}
              {product.color && (
                <div><span className="text-muted-foreground">Color:</span> <span className="font-medium">{product.color}</span></div>
              )}
              {product.occasion && (
                <div><span className="text-muted-foreground">Occasion:</span> <span className="font-medium">{product.occasion}</span></div>
              )}
              <div>
                <span className="text-muted-foreground">Availability:</span>{' '}
                <span className={`font-medium ${product.stock_quantity > 0 ? 'text-green-600' : 'text-destructive'}`}>
                  {product.stock_quantity > 0 ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Description */}
            {product.description && <p className="text-muted-foreground leading-relaxed">{product.description}</p>}

            {/* Quantity & Actions */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center border rounded-md">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-muted">-</button>
                  <span className="px-4 py-2 border-x">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 hover:bg-muted">+</button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button size="lg" className="flex-1" onClick={() => addToCart(product.id, quantity)} disabled={product.stock_quantity === 0}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
                <Button size="lg" variant="outline" onClick={handleAddToWishlist}>
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t">
              <div className="text-center">
                <Truck className="h-6 w-6 mx-auto text-primary mb-2" />
                <p className="text-xs text-muted-foreground">Free Shipping</p>
              </div>
              <div className="text-center">
                <Shield className="h-6 w-6 mx-auto text-primary mb-2" />
                <p className="text-xs text-muted-foreground">Authentic Product</p>
              </div>
              <div className="text-center">
                <RotateCcw className="h-6 w-6 mx-auto text-primary mb-2" />
                <p className="text-xs text-muted-foreground">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
