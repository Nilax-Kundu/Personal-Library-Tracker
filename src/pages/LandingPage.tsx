import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, CheckCircle, Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useTheme } from '../contexts/ThemeContext';
import { Sun } from 'lucide-react';
import { Moon } from 'lucide-react';
export function LandingPage() {
  const { theme, setTheme } = useTheme();

  const features = [
    {
      title: 'Track Everything',
      description: 'Easily manage your books across "To Read", "Reading", and "Read" lists.',
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: 'Visual Library',
      description: 'Add cover images to build a beautiful, visual representation of your library.',
      icon: <BookOpen className="h-6 w-6 text-blue-500" />
    },
    {
      title: 'Gain Insights',
      description: 'View statistics about your reading habits and track your progress.',
      icon: <Star className="h-6 w-6 text-yellow-500" />
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">LibraryTracker</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-9 w-9 p-0"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Link to="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/auth">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center py-24 sm:py-32"
        >
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Your Personal Library,
            <br />
            <span className="text-primary">Reimagined.</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
            Track your reading journey, organize your collection, and rediscover the joy of books. All in one beautiful, modern application.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link to="/auth">
              <Button size="lg" className="group">
                Start Tracking for Free
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Features Section */}
        <div className="py-16 sm:py-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to manage your library</h2>
            <p className="mt-4 text-lg text-muted-foreground">And nothing you don't.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * index }}
                className="bg-card p-8 rounded-2xl border shadow-sm"
              >
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-accent mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t mt-16">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} LibraryTracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
