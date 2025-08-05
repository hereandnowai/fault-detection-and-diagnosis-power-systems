
import React from 'react';
import { Linkedin, Instagram, Github, Twitter, Youtube, Globe } from 'lucide-react';

const socialLinks = [
    { href: "https://hereandnowai.com/blog", icon: Globe, label: "Blog" },
    { href: "https://www.linkedin.com/company/hereandnowai/", icon: Linkedin, label: "LinkedIn" },
    { href: "https://instagram.com/hereandnow_ai", icon: Instagram, label: "Instagram" },
    { href: "https://github.com/hereandnowai", icon: Github, label: "GitHub" },
    { href: "https://x.com/hereandnow_ai", icon: Twitter, label: "X" },
    { href: "https://youtube.com/@hereandnow_ai", icon: Youtube, label: "YouTube" },
];

const Header: React.FC = () => {
  return (
    <header className="bg-base-100 shadow-md">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-4">
            <a href="https://hereandnowai.com" target="_blank" rel="noopener noreferrer">
              <img src="https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/HNAI%20Title%20-Teal%20%26%20Golden%20Logo%20-%20DESIGN%203%20-%20Raj-07.png" alt="HERE AND NOW AI Logo" className="h-12" />
            </a>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-6">
            <div className="hidden md:block text-right">
              <p className="text-xs sm:text-sm text-base-content-secondary italic">
                designed with passion for innovation
              </p>
              <p className="text-xs sm:text-sm text-base-content-secondary">
                developed by Sarveshwaran [AI Products Engineering Team]
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {socialLinks.map(link => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} className="text-gray-500 hover:text-brand-secondary transition-colors">
                  <link.icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
