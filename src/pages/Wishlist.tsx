import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { toast } from '@/hooks/use-toast';

const Wishlist = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const { data: items, isLoading, refetch } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('wishlist')
        .select('*, product:products(*)')
        .eq('user_id', user?.id);
      return data || [];
    },
    enabled: !!user,
  });

  const removeFromWishlist = async (productId: string) => {
    const { error } = await supabase
      .from('wishlist')
      .delete()
      .eq('user_id', user?.id)
      .eq('product_id', productId);

    if (!error) {
      toast({ title: 'Removed from wishlist' });
      refetch();
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="font-display text-2xl font-bold mb-4">Please login to view wishlist</h1>
          <Link to="/auth"><Button>Login</Button></Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <h1 className="font-display text-3xl font-bold mb-8">My Wishlist</h1>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (<div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded-lg" />))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display text-3xl font-bold mb-8">My Wishlist</h1>

        {items?.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="font-display text-xl font-semibold mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Save items you love by clicking the heart icon</p>
            <Link to="/shop"><Button>Browse Sarees</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {items?.map((item: any) => (
              <div key={item.id} className="bg-card rounded-lg overflow-hidden border group">
                <Link to={`/product/${item.product.slug}`}>
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={item.product.image_url || '/placeholder.svg'} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                </Link>
                <div className="p-4">
                  <Link to={`/product/${item.product.slug}`}>
                    <h3 className="font-display font-medium line-clamp-1 hover:text-primary">{item.product.name}</h3>
                  </Link>
                  <p className="text-primary font-bold mt-1">₹{Number(item.product.price).toLocaleString()}</p>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" className="flex-1" onClick={() => addToCart(item.product.id)}>
                      <ShoppingCart className="h-4 w-4 mr-1" /> Add
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => removeFromWishlist(item.product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Wishlist;
