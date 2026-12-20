import { motion } from 'framer-motion';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
import { blogPosts } from '../data/portfolioData';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

export default function Blog() {
  return (
    <section id="notes" className="py-24 bg-surface border-t border-border-color">
      <div className="container mx-auto px-6 max-w-6xl">
        <SectionHeading index="04" eyebrow="Notes" icon={<BookOpen className="text-primary" />} title="Technical Notes" subtitle="Documenting my learning process, architectures, and bug fixes." />

        <div className="grid md:grid-cols-3 gap-6">
          {blogPosts.map((post, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              onMouseMove={trackSpotlight}
              whileHover={{ y: -6 }}
              className="spotlight bg-background border border-border-color rounded-xl p-6 transition-colors flex flex-col h-full group"
            >
              <div className="flex justify-between items-center text-xs text-gray-500 mb-4 font-mono">
                <span>{post.date}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
              </div>
              
              <h3 className="text-xl font-bold text-primary-content mb-3 group-hover:text-primary transition-colors">
                {post.title}
              </h3>
              
              <p className="text-secondary-content text-sm leading-relaxed mb-6 flex-grow">
                {post.summary}
              </p>
              
              <div className="mt-auto">
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag, idx) => (
                    <span key={idx} className="bg-muted text-primary/80 text-xs px-2 py-1 rounded border border-border-color">
                      {tag}
                    </span>
                  ))}
                </div>
                <button className="text-sm font-medium text-primary-content flex items-center gap-1 group-hover:text-primary transition-colors">
                  Read Note <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}