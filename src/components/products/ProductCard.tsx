import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string | null;
  fabric?: string | null;
  color?: string | null;
}

const ProductCard = ({
  id,
  name,
  slug,
  price,
  originalPrice,
  imageUrl,
  fabric,
  color,
}: ProductCardProps) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const handleAddToWishlist = async () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to login to add items to wishlist",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase
      .from('wishlist')
      .insert({ user_id: user.id, product_id: id });

    if (error) {
      if (error.code === '23505') {
        toast({
          title: "Already in wishlist",
          description: "This item is already in your wishlist",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to add to wishlist",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Added to wishlist",
        description: "Item has been added to your wishlist",
      });
    }
  };

  return (
    <div className="group relative bg-card rounded-lg overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <Link to={`/product/${slug}`}>
          <img
            src={imageUrl || '/placeholder.svg'}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-gold text-foreground text-xs font-bold px-2 py-1 rounded">
            {discount}% OFF
          </span>
        )}

        {/* Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleAddToWishlist}
            className="p-2 bg-background/90 rounded-full hover:bg-background shadow-md transition-colors"
          >
            <Heart className="h-4 w-4" />
          </button>
          <Link
            to={`/product/${slug}`}
            className="p-2 bg-background/90 rounded-full hover:bg-background shadow-md transition-colors"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>

        {/* Add to Cart Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <Button
            onClick={() => addToCart(id)}
            className="w-full"
            variant="default"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Tags */}
        <div className="flex gap-2 mb-2">
          {fabric && (
            <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
              {fabric}
            </span>
          )}
          {color && (
            <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
              {color}
            </span>
          )}
        </div>

        {/* Name */}
        <Link to={`/product/${slug}`}>
          <h3 className="font-display text-lg font-medium text-foreground hover:text-primary transition-colors line-clamp-2 mb-2">
            {name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">
            ₹{price.toLocaleString()}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-muted-foreground line-through">
              ₹{originalPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
