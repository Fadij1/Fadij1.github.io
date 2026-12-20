import { motion } from 'framer-motion';
import { personalInfo, certificatesAndVolunteering } from '../data/portfolioData';
import { User, GraduationCap, Globe2, Calendar, MapPin, Phone, Award } from 'lucide-react';
import SectionHeading from './fx/SectionHeading';
import { trackSpotlight } from './fx/spotlight';

export default function PersonalInfo() {
  return (
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-6 max-w-5xl">
        <SectionHeading index="01" eyebrow="About" title="Personal Information" subtitle="Background, education, and achievements." />

        <div className="grid md:grid-cols-2 gap-8">
          {/* Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onMouseMove={trackSpotlight}
            className="spotlight bg-surface border border-border-color rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-primary-content mb-6 flex items-center gap-2">
              <User className="text-primary" size={24} /> Details
            </h3>
            <ul className="space-y-4 text-body-content">
              <li className="flex items-center gap-3">
                 Name:   {personalInfo.name}
              </li>
              {/*<li className="flex items-center gap-3">
                <span className="font-bold w-24">ID:</span> {personalInfo.studentId}
              </li>*/}
              <li className="flex items-center gap-3">
                <MapPin size={18} className="text-gray-500"/> {personalInfo.location}
              </li>
              <li className="flex items-center gap-3">
                <Calendar size={18} className="text-gray-500"/> {personalInfo.dateOfBirth}
              </li>
              <li className="flex items-center gap-3">
                <Globe2 size={18} className="text-gray-500"/> {personalInfo.nationality}
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-gray-500"/> {personalInfo.phone}
              </li>
            </ul>

            <h3 className="text-xl font-bold text-primary-content mb-4 mt-8 flex items-center gap-2">
              <Globe2 className="text-primary" size={24} /> Languages
            </h3>
            <div className="flex flex-wrap gap-2">
              {personalInfo.languages.map((lang, idx) => (
                <span key={idx} className="bg-muted text-body-content text-sm px-3 py-1 rounded-md border border-border-color">
                  <strong className="text-primary-content">{lang.name}:</strong> {lang.proficiency}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Education & Certificates Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            onMouseMove={trackSpotlight}
            className="spotlight bg-surface border border-border-color rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-primary-content mb-6 flex items-center gap-2">
              <GraduationCap className="text-primary" size={24} /> Education
            </h3>
            <div className="space-y-6">
              {personalInfo.education.map((edu, index) => (
                <div key={index} className="border-l-2 border-border-color pl-4 relative">
                  <div className="absolute w-2 h-2 bg-primary rounded-full -left-[5px] top-2"></div>
                  <h4 className="font-bold text-primary-content">{edu.degree}</h4>
                  <p className="text-primary text-sm font-mono mt-1">{edu.school}</p>
                  <div className="flex justify-between text-secondary-content text-sm mt-2">
                    <span>{edu.period}</span>
                    {edu.gpa && <span>GPA: {edu.gpa}</span>}
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-xl font-bold text-primary-content mb-4 mt-8 flex items-center gap-2">
              <Award className="text-primary" size={24} /> Certificates & Volunteering
            </h3>
            <ul className="space-y-3">
              {certificatesAndVolunteering.map((item, idx) => (
                <li key={idx} className="text-sm text-body-content flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}