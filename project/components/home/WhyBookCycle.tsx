'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DollarSign, 
  Recycle, 
  BookOpen, 
  Users, 
  Shield, 
  Truck 
} from 'lucide-react';

const WhyBookCycle = () => {
  const features = [
    {
      icon: DollarSign,
      title: 'Save Money',
      description: 'Get quality books at 60-80% less than market price. Smart reading, smart savings.',
      color: 'text-green-600'
    },
    {
      icon: Recycle,
      title: 'Sustainable Choice',
      description: 'Give books a second life. Reduce waste and contribute to a greener planet.',
      color: 'text-emerald-600'
    },
    {
      icon: BookOpen,
      title: 'Vast Collection',
      description: 'Access thousands of books across all genres. From textbooks to bestsellers.',
      color: 'text-blue-600'
    },
    {
      icon: Users,
      title: 'Trusted Community',
      description: 'Join 5000+ readers who trust BookCycle for quality books and reliable service.',
      color: 'text-purple-600'
    },
    {
      icon: Shield,
      title: 'Quality Assured',
      description: 'Every book is verified for condition. Get exactly what you expect, guaranteed.',
      color: 'text-orange-600'
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Quick doorstep delivery across India. Get your books in 2-3 business days.',
      color: 'text-indigo-600'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-accent/10 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-foreground mb-4">
            Why Choose BookCycle?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We're more than just a book marketplace. We're building a community of conscious readers 
            who believe in the power of shared knowledge.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full border-2 hover:border-primary/20 transition-all duration-300 shadow-lg hover:shadow-xl rounded-2xl overflow-hidden group">
                <CardContent className="p-8 text-center h-full flex flex-col">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className="mb-6"
                  >
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 ${feature.color} group-hover:shadow-lg transition-all duration-300`}>
                      <feature.icon className="w-8 h-8" />
                    </div>
                  </motion.div>
                  
                  <h3 className="font-playfair text-xl font-semibold text-foreground mb-4">
                    {feature.title}
                  </h3>
                  
                  <p className="text-muted-foreground leading-relaxed flex-grow">
                    {feature.description}
                  </p>

                  {/* Decorative element */}
                  <div className="mt-6 w-12 h-1 bg-gradient-to-r from-primary to-accent rounded-full mx-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-20 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 rounded-3xl p-8 md:p-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold text-primary mb-2"
              >
                10K+
              </motion.div>
              <div className="text-muted-foreground font-medium">Books Available</div>
            </div>
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.1, duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold text-primary mb-2"
              >
                5K+
              </motion.div>
              <div className="text-muted-foreground font-medium">Happy Readers</div>
            </div>
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold text-primary mb-2"
              >
                ₹50L+
              </motion.div>
              <div className="text-muted-foreground font-medium">Money Saved</div>
            </div>
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.3, duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold text-primary mb-2"
              >
                95%
              </motion.div>
              <div className="text-muted-foreground font-medium">Satisfaction Rate</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default WhyBookCycle;