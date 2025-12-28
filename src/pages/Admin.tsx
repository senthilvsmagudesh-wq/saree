import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Package, Users, ShoppingCart, DollarSign, Plus, Pencil, Trash2, LayoutDashboard, Tag, LogOut, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ImageUpload from '@/components/admin/ImageUpload';
import MultiImageUpload from '@/components/admin/MultiImageUpload';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Admin = () => {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orderFilter, setOrderFilter] = useState<string>('all');

  // Product State
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: '', slug: '', description: '', price: '', original_price: '', image_url: '', images: [] as string[], category_id: '', fabric: '', color: '', occasion: '', stock_quantity: '0', is_featured: false, is_active: true,
  });

  // Category State
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', slug: '', description: '', image_url: '', is_featured: false });

  // Settings State
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});

  // Order Details State
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  // --- Queries ---
  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*, category:categories(name)').order('created_at', { ascending: false });
      return data || [];
    },
    enabled: isAdmin,
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('name');
      return data || [];
    },
    enabled: isAdmin,
  });

  const { data: siteSettings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*');
      const settingsMap: Record<string, string> = {};
      data?.forEach((s: any) => { settingsMap[s.key] = s.value; });
      setSettingsForm(settingsMap);
      return data || [];
    },
    enabled: isAdmin,
  });

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*, order_items(*, product:products(name, image_url))').order('created_at', { ascending: false });
      return data || [];
    },
    enabled: isAdmin,
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { count: productsCount } = await supabase.from('products').select('id', { count: 'exact' });
      const { count: usersCount } = await supabase.from('profiles').select('id', { count: 'exact' });
      const { data: ordersData } = await supabase.from('orders').select('total_amount, status');

      const totalRevenue = ordersData?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
      const totalOrders = ordersData?.length || 0;
      const pendingOrders = ordersData?.filter(o => o.status === 'pending').length || 0;
      const confirmedOrders = ordersData?.filter(o => o.status === 'confirmed').length || 0;
      const processingOrders = ordersData?.filter(o => o.status === 'processing').length || 0;
      const shippedOrders = ordersData?.filter(o => o.status === 'shipped').length || 0;
      const deliveredOrders = ordersData?.filter(o => o.status === 'delivered').length || 0;
      const cancelledOrders = ordersData?.filter(o => o.status === 'cancelled').length || 0;

      return {
        products: productsCount || 0,
        orders: totalOrders,
        users: usersCount || 0,
        revenue: totalRevenue,
        pending: pendingOrders,
        confirmed: confirmedOrders,
        processing: processingOrders,
        shipped: shippedOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders
      };
    },
    enabled: isAdmin,
  });

  // --- Mutations ---
  const saveProduct = useMutation({
    mutationFn: async (product: any) => {
      // Ensure main image is set from the first image of gallery if main is empty but gallery exists
      let mainImage = product.image_url;
      if (!mainImage && product.images && product.images.length > 0) {
        mainImage = product.images[0];
      }

      const data = {
        ...product,
        image_url: mainImage,
        price: parseFloat(product.price),
        original_price: product.original_price ? parseFloat(product.original_price) : null,
        stock_quantity: parseInt(product.stock_quantity)
      };

      if (editingProduct) return supabase.from('products').update(data).eq('id', editingProduct.id);
      return supabase.from('products').insert(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast({ title: editingProduct ? 'Product updated!' : 'Product created!' });
      setEditingProduct(null);
      setProductForm({ name: '', slug: '', description: '', price: '', original_price: '', image_url: '', images: [], category_id: '', fabric: '', color: '', occasion: '', stock_quantity: '0', is_featured: false, is_active: true });
    },
    onError: (error: any) => toast({ title: 'Error', description: error.message, variant: 'destructive' }),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => supabase.from('products').delete().eq('id', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast({ title: 'Product deleted!' });
    },
  });

  const saveCategory = useMutation({
    mutationFn: async (category: any) => {
      if (editingCategory) return supabase.from('categories').update(category).eq('id', editingCategory.id);
      return supabase.from('categories').insert(category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: editingCategory ? 'Category updated!' : 'Category created!' });
      setEditingCategory(null);
      setCategoryForm({ name: '', slug: '', description: '', image_url: '', is_featured: false });
    },
    onError: (error: any) => toast({ title: 'Error', description: error.message, variant: 'destructive' }),
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => supabase.from('categories').delete().eq('id', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: 'Category deleted!' });
    },
  });

  const saveSettings = useMutation({
    mutationFn: async (settings: Record<string, string>) => {
      const updates = Object.entries(settings).map(([key, value]) =>
        supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' })
      );
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      toast({ title: 'Site settings updated!' });
    },
    onError: (error: any) => toast({ title: 'Error', description: error.message, variant: 'destructive' }),
  });

  const updateOrderStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => supabase.from('orders').update({ status }).eq('id', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast({ title: 'Order updated!' });
    },
  });

  const deleteOrder = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast({ title: 'Order deleted successfully' });
    },
    onError: (error: any) => toast({ title: 'Error deleting order', description: error.message, variant: 'destructive' }),
  });

  // --- Helpers ---
  const openProductModal = (product?: any) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name, slug: product.slug, description: product.description || '', price: product.price.toString(), original_price: product.original_price?.toString() || '', image_url: product.image_url || '', images: product.images || [], category_id: product.category_id || '', fabric: product.fabric || '', color: product.color || '', occasion: product.occasion || '', stock_quantity: product.stock_quantity.toString(), is_featured: product.is_featured, is_active: product.is_active,
      });
    } else {
      setEditingProduct(null);
      setProductForm({ name: '', slug: '', description: '', price: '', original_price: '', image_url: '', images: [], category_id: '', fabric: '', color: '', occasion: '', stock_quantity: '0', is_featured: false, is_active: true });
    }
  };

  const openCategoryModal = (category?: any) => {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({ name: category.name, slug: category.slug, description: category.description || '', image_url: category.image_url || '', is_featured: category.is_featured || false });
    } else {
      setEditingCategory(null);
      setCategoryForm({ name: '', slug: '', description: '', image_url: '', is_featured: false });
    }
  };

  if (!user) { navigate('/auth'); return null; }
  if (!isAdmin) return <div className="p-8 text-center">Access Denied</div>;

  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="w-64 bg-card border-r p-4 hidden lg:block sticky top-0 h-screen overflow-y-auto">
        <Link to="/" className="font-display text-xl font-bold text-primary block mb-8">सारी<span className="text-gold">Palace</span></Link>
        <nav className="space-y-1">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'products', icon: Package, label: 'Products' },
            { id: 'orders', icon: ShoppingCart, label: 'Orders' },
            { id: 'categories', icon: Tag, label: 'Categories' },
            { id: 'settings', icon: Settings, label: 'Site Settings' },
          ].map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${activeTab === item.id ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
              <item.icon className="h-5 w-5" /> {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4">
          <button onClick={signOut} className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-secondary text-destructive">
            <LogOut className="h-5 w-5" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {activeTab === 'dashboard' && (
          <>
            <h1 className="font-display text-2xl font-bold mb-6">Dashboard</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { id: 'products', label: 'Total Products', value: stats?.products, icon: Package, color: 'bg-blue-500' },
                { id: 'revenue', label: 'Total Revenue', value: `₹${(stats?.revenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-gold' },
                { id: 'orders', filter: 'all', label: 'Total Orders', value: stats?.orders, icon: ShoppingCart, color: 'bg-purple-500' },
                { id: 'orders', filter: 'pending', label: 'Pending', value: stats?.pending, icon: ShoppingCart, color: 'bg-yellow-500' },
                { id: 'orders', filter: 'confirmed', label: 'Confirmed', value: stats?.confirmed, icon: ShoppingCart, color: 'bg-indigo-500' },
                { id: 'orders', filter: 'processing', label: 'Processing', value: stats?.processing, icon: ShoppingCart, color: 'bg-orange-500' },
                { id: 'orders', filter: 'shipped', label: 'Shipped', value: stats?.shipped, icon: ShoppingCart, color: 'bg-cyan-500' },
                { id: 'orders', filter: 'delivered', label: 'Delivered', value: stats?.delivered, icon: ShoppingCart, color: 'bg-green-500' },
                { id: 'orders', filter: 'cancelled', label: 'Cancelled', value: stats?.cancelled, icon: ShoppingCart, color: 'bg-red-500' },
                { id: 'users', label: 'Total Users', value: stats?.users, icon: Users, color: 'bg-gray-500' },
              ].map((stat, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if (stat.id === 'orders' && stat.filter) {
                      setOrderFilter(stat.filter);
                      setActiveTab('orders');
                    } else if (stat.id !== 'revenue') {
                      setActiveTab(stat.id);
                    }
                  }}
                  className={`bg-card p-6 rounded-lg border transition-all ${stat.id !== 'revenue' ? 'cursor-pointer hover:shadow-md hover:scale-105' : ''}`}
                >
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Analytics Charts */}
            <div className="grid lg:grid-cols-2 gap-8 mb-8">
              <div className="bg-card p-6 rounded-lg border">
                <h3 className="font-semibold mb-4 text-lg">Order Status Distribution</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={Object.entries(orders?.reduce((acc: any, order: any) => {
                      acc[order.status] = (acc[order.status] || 0) + 1;
                      return acc;
                    }, {}) || {}).map(([name, value]) => ({ name, value }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card p-6 rounded-lg border">
                <h3 className="font-semibold mb-4 text-lg">Recent Orders</h3>
                <div className="space-y-4">
                  {orders?.slice(0, 5).map((order: any) => (
                    <div key={order.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">#{order.id.slice(0, 6)}</p>
                        <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">₹{order.total_amount}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>{order.status}</span>
                      </div>
                    </div>
                  ))}
                  {(!orders || orders.length === 0) && <p className="text-muted-foreground text-center py-4">No recent orders</p>}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h1 className="font-display text-2xl font-bold">Products</h1>
              <Dialog>
                <DialogTrigger asChild><Button onClick={() => openProductModal()}><Plus className="h-4 w-4 mr-2" /> Add Product</Button></DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader><DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle></DialogHeader>
                  <form onSubmit={(e) => { e.preventDefault(); saveProduct.mutate(productForm); }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label>Name</Label><Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required /></div>
                      <div><Label>Slug</Label><Input value={productForm.slug} onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })} required /></div>
                    </div>
                    <div><Label>Description</Label><Textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} /></div>
                    <div className="grid grid-cols-3 gap-4">
                      <div><Label>Price (₹)</Label><Input type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required /></div>
                      <div><Label>Original Price</Label><Input type="number" value={productForm.original_price} onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })} /></div>
                      <div><Label>Stock</Label><Input type="number" value={productForm.stock_quantity} onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })} /></div>
                    </div>
                    <div>
                      <MultiImageUpload value={productForm.images || []} onChange={(urls) => setProductForm({ ...productForm, images: urls, image_url: urls[0] || '' })} label="Product Gallery" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label>Category</Label>
                        <Select value={productForm.category_id} onValueChange={(v) => setProductForm({ ...productForm, category_id: v })}>
                          <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                          <SelectContent>{categories?.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label>Fabric</Label><Input value={productForm.fabric} onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })} /></div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_featured} onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })} /> Featured</label>
                      <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })} /> Active</label>
                    </div>
                    <Button type="submit" className="w-full">{editingProduct ? 'Update' : 'Create'} Product</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="bg-card rounded-lg border overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted"><tr><th className="p-3 text-left">Product</th><th className="p-3 text-left">Category</th><th className="p-3 text-left">Price</th><th className="p-3 text-left">Actions</th></tr></thead>
                <tbody>
                  {products?.map((product: any) => (
                    <tr key={product.id} className="border-t">
                      <td className="p-3"><div className="flex items-center gap-3"><img src={product.image_url || '/placeholder.svg'} alt={product.name} className="w-12 h-16 object-cover rounded" /><span className="font-medium">{product.name}</span></div></td>
                      <td className="p-3">{product.category?.name || '-'}</td>
                      <td className="p-3 font-semibold">₹{Number(product.price).toLocaleString()}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild><Button size="sm" variant="outline" onClick={() => openProductModal(product)}><Pencil className="h-4 w-4" /></Button></DialogTrigger>
                            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
                              <form onSubmit={(e) => { e.preventDefault(); saveProduct.mutate(productForm); }} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div><Label>Name</Label><Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required /></div>
                                  <div><Label>Slug</Label><Input value={productForm.slug} onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })} required /></div>
                                </div>
                                <div><Label>Description</Label><Textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} /></div>
                                <div className="grid grid-cols-3 gap-4">
                                  <div><Label>Price (₹)</Label><Input type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required /></div>
                                  <div><Label>Original Price</Label><Input type="number" value={productForm.original_price} onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })} /></div>
                                  <div><Label>Stock</Label><Input type="number" value={productForm.stock_quantity} onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })} /></div>
                                </div>
                                <div>
                                  <MultiImageUpload value={productForm.images || []} onChange={(urls) => setProductForm({ ...productForm, images: urls, image_url: urls[0] || '' })} label="Product Gallery" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div><Label>Category</Label>
                                    <Select value={productForm.category_id} onValueChange={(v) => setProductForm({ ...productForm, category_id: v })}>
                                      <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                                      <SelectContent>{categories?.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                                    </Select>
                                  </div>
                                  <div><Label>Fabric</Label><Input value={productForm.fabric} onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })} /></div>
                                </div>
                                <div className="flex gap-4">
                                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_featured} onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })} /> Featured</label>
                                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })} /> Active</label>
                                </div>
                                <Button type="submit" className="w-full">Update Product</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button size="sm" variant="destructive" onClick={() => deleteProduct.mutate(product.id)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'categories' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h1 className="font-display text-2xl font-bold">Categories</h1>
              <Dialog>
                <DialogTrigger asChild><Button onClick={() => openCategoryModal()}><Plus className="h-4 w-4 mr-2" /> Add Category</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle></DialogHeader>
                  <form onSubmit={(e) => { e.preventDefault(); saveCategory.mutate(categoryForm); }} className="space-y-4">
                    <div><Label>Name</Label><Input value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required /></div>
                    <div><Label>Slug</Label><Input value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} required /></div>
                    <div><Label>Description</Label><Textarea value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} /></div>
                    <ImageUpload value={categoryForm.image_url} onChange={(url) => setCategoryForm({ ...categoryForm, image_url: url })} label="Category Image" />
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={categoryForm.is_featured} onChange={(e) => setCategoryForm({ ...categoryForm, is_featured: e.target.checked })} />
                      <Label>Show on Home Page (Featured)</Label>
                    </div>
                    <Button type="submit" className="w-full">{editingCategory ? 'Update' : 'Create'} Category</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {categories?.map((cat: any) => (
                <div key={cat.id} className="bg-card p-4 rounded-lg border group relative">
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 p-1 rounded">
                    <Dialog>
                      <DialogTrigger asChild><button onClick={() => openCategoryModal(cat)} className="p-1 hover:text-primary"><Pencil className="h-4 w-4" /></button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Edit Category</DialogTitle></DialogHeader>
                        <form onSubmit={(e) => { e.preventDefault(); saveCategory.mutate(categoryForm); }} className="space-y-4">
                          <div><Label>Name</Label><Input value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required /></div>
                          <div><Label>Slug</Label><Input value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} required /></div>
                          <div><Label>Description</Label><Textarea value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} /></div>
                          <ImageUpload value={categoryForm.image_url} onChange={(url) => setCategoryForm({ ...categoryForm, image_url: url })} label="Category Image" />
                          <div className="flex items-center gap-2">
                            <input type="checkbox" checked={categoryForm.is_featured} onChange={(e) => setCategoryForm({ ...categoryForm, is_featured: e.target.checked })} />
                            <Label>Show on Home Page (Featured)</Label>
                          </div>
                          <Button type="submit" className="w-full">Update Category</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                    <button onClick={() => deleteCategory.mutate(cat.id)} className="p-1 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <img src={cat.image_url || '/placeholder.svg'} alt={cat.name} className="w-full aspect-square object-cover rounded mb-3" />
                  <h3 className="font-semibold">{cat.name}</h3>
                  {cat.is_featured && <span className="text-xs bg-gold/20 text-gold px-2 py-0.5 rounded-full absolute top-2 left-2">Featured</span>}
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl">
            <h1 className="font-display text-2xl font-bold mb-6">Site Settings</h1>
            <div className="bg-card p-6 rounded-lg border space-y-6">
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Hero Section</h2>
                <div>
                  <Label>Hero Title</Label>
                  <Input value={settingsForm['hero_title'] || ''} onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })} placeholder="Main title" />
                </div>
                <div>
                  <Label>Hero Subtitle</Label>
                  <Textarea value={settingsForm['hero_subtitle'] || ''} onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })} placeholder="Subtitle" />
                </div>
                <div>
                  <Label>Button Text</Label>
                  <Input value={settingsForm['hero_button_text'] || ''} onChange={(e) => setSettingsForm({ ...settingsForm, hero_button_text: e.target.value })} placeholder="Shop Now" />
                </div>
                <div>
                  <ImageUpload value={settingsForm['hero_image'] || ''} onChange={(url) => setSettingsForm({ ...settingsForm, hero_image: url })} label="Hero Background Image" />
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t">
                <h2 className="text-xl font-semibold">Announcement Bar</h2>
                <div>
                  <Label>Announcement Text</Label>
                  <Input value={settingsForm['announcement_bar'] || ''} onChange={(e) => setSettingsForm({ ...settingsForm, announcement_bar: e.target.value })} placeholder="Free shipping..." />
                </div>
              </div>

              <Button onClick={() => saveSettings.mutate(settingsForm)} className="w-full">Save Settings</Button>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          /* Keep existing orders logic */
          <>
            <h1 className="font-display text-2xl font-bold mb-6">Orders</h1>
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
                <Button
                  key={status}
                  variant={orderFilter === status ? 'default' : 'outline'}
                  onClick={() => setOrderFilter(status)}
                  className="capitalize whitespace-nowrap"
                >
                  {status}
                </Button>
              ))}
            </div>
            <div className="bg-card rounded-lg border overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted"><tr><th className="p-3 text-left">Order ID</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Items</th><th className="p-3 text-left">Total</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Actions</th></tr></thead>
                <tbody>
                  {orders?.filter((order: any) => orderFilter === 'all' || order.status === orderFilter).map((order: any) => (
                    <tr key={order.id} className="border-t">
                      <td className="p-3 font-mono text-sm">#{order.id.slice(0, 8)}</td>
                      <td className="p-3">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="p-3">{order.order_items?.length} items</td>
                      <td className="p-3 font-semibold">₹{Number(order.total_amount).toLocaleString()}</td>
                      <td className="p-3"><span className="px-2 py-1 bg-secondary rounded text-sm capitalize">{order.status}</span></td>
                      <td className="p-3">
                        <Select value={order.status} onValueChange={(v) => updateOrderStatus.mutate({ id: order.id, status: v })}>
                          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="ghost" onClick={() => setSelectedOrder(order)} className="ml-2">View</Button>
                        <Button size="sm" variant="ghost" className="ml-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => {
                          if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
                            deleteOrder.mutate(order.id);
                          }
                        }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Order Details Modal */}
            <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
              <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>Order Content #{selectedOrder?.id.slice(0, 8)}</DialogTitle></DialogHeader>
                {selectedOrder && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="font-semibold">Customer ID:</span> {selectedOrder.user_id}</div>
                      <div><span className="font-semibold">Date:</span> {new Date(selectedOrder.created_at).toLocaleString()}</div>
                      <div><span className="font-semibold">Total:</span> ₹{Number(selectedOrder.total_amount).toLocaleString()}</div>
                      <div><span className="font-semibold">Status:</span> {selectedOrder.status}</div>
                    </div>
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2">Items</h4>
                      <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                        {selectedOrder.order_items?.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-3 p-2 bg-muted rounded">
                            <img src={item.product?.image_url || '/placeholder.svg'} alt={item.product?.name} className="w-10 h-10 object-cover rounded bg-background" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">{item.product?.name || 'Unknown Product'}</p>
                              <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ₹{Number(item.price).toLocaleString()}</p>
                            </div>
                            <p className="font-medium text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
      </main>
    </div>
  );
};

export default Admin;
