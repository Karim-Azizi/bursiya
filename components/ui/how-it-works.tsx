'use client';

import { Search, FileText, Send, Award } from 'lucide-react';

const steps = [
  {
    icon: Search,
    title: 'Search',
    description: 'Browse through thousands of scholarships filtered by your criteria',
    color: 'bg-indigo-500',
  },
  {
    icon: FileText,
    title: 'Prepare',
    description: 'Gather required documents and prepare your application',
    color: 'bg-purple-500',
  },
  {
    icon: Send,
    title: 'Apply',
    description: 'Submit your application directly through our platform',
    color: 'bg-pink-500',
  },
  {
    icon: Award,
    title: 'Get Funded',
    description: 'Receive notifications and start your educational journey',
    color: 'bg-orange-500',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-gray-600">
            Four simple steps to find and apply for your dream scholarship
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center">
              <div className={`${step.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                <step.icon className="h-8 w-8 text-white" />
              </div>
              <div className="text-2xl font-bold text-gray-400 mb-2">0{index + 1}</div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}