import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-20 lg:py-32 bg-gradient-to-br from-primary via-primary to-maroon-dark">
        <div className="container mx-auto px-4 text-center text-primary-foreground">
          <h1 className="font-display text-4xl lg:text-5xl font-bold mb-6">Our Story</h1>
          <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto">
            Preserving the timeless art of Indian weaving, one saree at a time.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800"
                alt="Saree weaving"
                className="rounded-lg shadow-elegant"
              />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold mb-6">A Legacy of Elegance</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Founded with a passion for preserving India's rich textile heritage, SareePalace brings together the finest handcrafted sarees from master weavers across the country.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Each saree in our collection tells a story – of centuries-old techniques passed down through generations, of artisans who pour their heart into every thread, and of the timeless beauty that defines Indian craftsmanship.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                From the opulent Banarasi silks to the delicate Chanderis, from vibrant Kanjivaram to comfortable handloom cottons – we curate only the most exquisite pieces for our discerning customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 lg:py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-3xl font-bold text-center mb-12">What We Stand For</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Authenticity', desc: 'Every saree is sourced directly from trusted artisan communities, ensuring genuine craftsmanship.' },
              { title: 'Quality', desc: 'We maintain strict quality standards, selecting only the finest fabrics and weaves.' },
              { title: 'Sustainability', desc: 'We support traditional weaving communities and promote eco-friendly practices.' },
            ].map((value, i) => (
              <div key={i} className="bg-card p-8 rounded-lg text-center">
                <h3 className="font-display text-xl font-semibold mb-4">{value.title}</h3>
                <p className="text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl font-bold mb-6">Experience the Elegance</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Discover our curated collection of handcrafted sarees and find your perfect piece.
          </p>
          <Link to="/shop">
            <Button size="lg" variant="default">Explore Collection</Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default About;
