import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Newsletter Section */}
      <div className="border-b border-primary-foreground/20">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="font-display text-2xl lg:text-3xl mb-3">Join Our Family</h3>
            <p className="text-primary-foreground/80 mb-6">
              Subscribe to get exclusive offers, new arrivals updates, and styling tips
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50"
              />
              <Button variant="gold">Subscribe</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-block mb-4">
              <span className="font-display text-2xl font-bold">
                सारी<span className="text-gold-light">Palace</span>
              </span>
            </Link>
            <p className="text-primary-foreground/70 mb-6 text-sm leading-relaxed">
              Your destination for authentic Indian sarees. We bring you the finest handcrafted sarees from across India, celebrating the rich heritage of traditional weaving.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-primary-foreground/10 rounded-full hover:bg-primary-foreground/20 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-primary-foreground/10 rounded-full hover:bg-primary-foreground/20 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-primary-foreground/10 rounded-full hover:bg-primary-foreground/20 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/shop" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Shop All</Link></li>
              <li><Link to="/shop?category=silk-sarees" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Silk Sarees</Link></li>
              <li><Link to="/shop?category=cotton-sarees" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Cotton Sarees</Link></li>
              <li><Link to="/shop?category=banarasi-sarees" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Banarasi Sarees</Link></li>
              <li><Link to="/about" className="text-primary-foreground/70 hover:text-gold-light transition-colors">About Us</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/contact" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Shipping & Delivery</Link></li>
              <li><Link to="/returns" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Returns & Exchanges</Link></li>
              <li><Link to="/faq" className="text-primary-foreground/70 hover:text-gold-light transition-colors">FAQs</Link></li>
              <li><Link to="/privacy" className="text-primary-foreground/70 hover:text-gold-light transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Get In Touch</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 flex-shrink-0 text-gold-light" />
                <span className="text-primary-foreground/70">123 Saree Street, Textile Market, Mumbai, India - 400001</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-5 w-5 flex-shrink-0 text-gold-light" />
                <span className="text-primary-foreground/70">+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-5 w-5 flex-shrink-0 text-gold-light" />
                <span className="text-primary-foreground/70">hello@sareepalace.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-primary-foreground/60">
            <p>© 2024 SareePalace. All rights reserved.</p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span>We accept:</span>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-primary-foreground/10 rounded text-xs">Visa</span>
                <span className="px-2 py-1 bg-primary-foreground/10 rounded text-xs">Mastercard</span>
                <span className="px-2 py-1 bg-primary-foreground/10 rounded text-xs">UPI</span>
                <span className="px-2 py-1 bg-primary-foreground/10 rounded text-xs">COD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
