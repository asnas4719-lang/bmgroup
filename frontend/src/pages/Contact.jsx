import React, { useState, useEffect } from 'react'; // Добавили useEffect сюда
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, Send } from 'lucide-react';
import { Button, Input, Textarea } from '../components/ui/Primitives';
import { useToast } from '../hooks/use-toast';
import axios from 'axios';

//const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = "/api";

// === ДАННЫЕ ===
const contactData = {
  title: 'КОНТАКТИ',
  subtitle: "Зв'яжіться з нами",
  description: 'Готові почати свою кар\'єру або обговорити партнерство? Напишіть нам!',
  info: [
    {
      label: 'Адреса',
      value: 'вул. Хрещатик, 1, Київ, Україна',
      icon: 'map-pin'
    },
    {
      label: 'Телефон',
      value: '+380 (44) 123-45-67',
      icon: 'phone'
    },
    {
      label: 'Email',
      value: 'info@bmgroup.ua',
      icon: 'mail'
    },
    {
      label: 'Години роботи',
      value: 'Пн-Пт: 10:00 - 19:00',
      icon: 'clock'
    }
  ],
  socials: [
    { name: 'Instagram', url: '#', icon: 'instagram' },
    { name: 'Facebook', url: '#', icon: 'facebook' },
    { name: 'Telegram', url: 'https://t.me/bmg_managerrrr', icon: 'send' }
  ]
};

const iconMap = {
  'map-pin': MapPin,
  phone: Phone,
  mail: Mail,
  clock: Clock,
  instagram: Instagram,
  facebook: Facebook,
  send: Send
};

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0);
	  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${API}/contact`, formData);
      
      if (response.data.success) {
        toast({
          title: 'Заявка надіслана!',
          description: 'Ми зв\'яжемось з вами найближчим часом.',
        });
        setFormData({ name: '', email: '', phone: '', message: '' });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({
        title: 'Помилка',
        description: 'Не вдалося надіслати заявку. Спробуйте ще раз.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-black min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              {contactData.title}
            </h1>
            <p className="text-2xl text-emerald-500 mb-8">
              {contactData.subtitle}
            </p>
            <p className="text-gray-400 text-lg leading-relaxed">
              {contactData.description}
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">Зв'яжіться з нами</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Ім'я *</label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-emerald-500"
                    placeholder="Ваше ім'я"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Email *</label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-emerald-500"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Телефон *</label>
                  <Input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-emerald-500"
                    placeholder="+380 (XX) XXX-XX-XX"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Повідомлення *</label>
                  <Textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-emerald-500 resize-none"
                    placeholder="Розкажіть нам про себе..."
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-6 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'НАДСИЛАННЯ...' : 'НАДІСЛАТИ ЗАЯВКУ'}
                </Button>
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-2xl">
                <h3 className="text-xl font-bold text-white mb-6">Контактна інформація</h3>
                <div className="space-y-6">
                  {contactData.info.map((item, index) => {
                    const Icon = iconMap[item.icon];
                    return (
                      <div key={index} className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Icon className="text-emerald-500" size={20} />
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm">{item.label}</p>
                          <p className="text-white font-medium">{item.value}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-2xl">
                <h3 className="text-xl font-bold text-white mb-6">Ми в соцмережах</h3>
                <div className="flex space-x-4">
                  {contactData.socials.map((social, index) => {
                    const Icon = iconMap[social.icon];
                    return (
                      <a
                        key={index}
                        href={social.url}
                        className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center hover:bg-emerald-500/20 transition-colors group"
                      >
                        <Icon className="text-emerald-500 group-hover:scale-110 transition-transform" size={20} />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;