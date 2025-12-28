import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { User, Package, Heart, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user?.id)
      .maybeSingle();
    if (data) {
      setProfile({
        full_name: data.full_name || '',
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        pincode: data.pincode || '',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('profiles')
      .update(profile)
      .eq('user_id', user?.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update profile', variant: 'destructive' });
    } else {
      toast({ title: 'Profile updated!' });
    }
    setLoading(false);
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-display text-3xl font-bold mb-8">My Profile</h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="bg-card p-6 rounded-lg border h-fit">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-10 w-10 text-primary" />
              </div>
              <p className="font-semibold">{profile.full_name || 'User'}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <nav className="space-y-2">
              <Link to="/profile" className="flex items-center gap-3 p-3 bg-secondary rounded-lg font-medium">
                <User className="h-5 w-5" /> Profile
              </Link>
              <Link to="/orders" className="flex items-center gap-3 p-3 hover:bg-secondary rounded-lg transition-colors">
                <Package className="h-5 w-5" /> My Orders
              </Link>
              <Link to="/wishlist" className="flex items-center gap-3 p-3 hover:bg-secondary rounded-lg transition-colors">
                <Heart className="h-5 w-5" /> Wishlist
              </Link>
              <button onClick={signOut} className="flex items-center gap-3 p-3 hover:bg-secondary rounded-lg transition-colors w-full text-destructive">
                <LogOut className="h-5 w-5" /> Sign Out
              </button>
            </nav>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-3 bg-card p-6 rounded-lg border">
            <h2 className="font-display text-xl font-semibold mb-6">Personal Information</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input id="full_name" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} placeholder="Your name" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} placeholder="House no, Street, Area" />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input id="city" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} placeholder="City" />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input id="state" value={profile.state} onChange={(e) => setProfile({ ...profile, state: e.target.value })} placeholder="State" />
                </div>
                <div>
                  <Label htmlFor="pincode">PIN Code</Label>
                  <Input id="pincode" value={profile.pincode} onChange={(e) => setProfile({ ...profile, pincode: e.target.value })} placeholder="PIN Code" />
                </div>
              </div>
              <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
