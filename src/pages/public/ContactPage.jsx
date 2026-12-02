import React, { useState } from 'react';
import { MapPin, Clock, Mail, Phone, Send, Compass, Users, Award, MessageSquare } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import { Reveal, TiltCard, SuccessCelebration } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';

const REQUEST_TYPES = [
  { label: 'Campus Tour', value: 'Campus Tour Booking', icon: Compass },
  { label: 'Event Protocol', value: 'Event Usher / Protocol Request', icon: Users },
  { label: 'Recruitment', value: 'Recruitment Inquiry', icon: Award },
  { label: 'General', value: 'General Inquiry', icon: MessageSquare },
];

export default function ContactPage() {
  const { orgSettings, addToast } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    type: 'Campus Tour Booking',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    addToast('Inquiry submitted to the Student Ambassadors Office.', 'maroon');
  };

  return (
    <div className="page-transition">
      <Navbar />

      {/* Editorial Header */}
      <section className="page-hero-band">
        <div className="container page-hero-split">
          <div>
            <span className="badge badge-maroon-soft stagger-item" style={{ '--stagger': 0 }}>
              <span className="live-indicator" /> Campus Headquarters
            </span>
            <h1 className="stagger-item" style={{ '--stagger': 1 }}>
              Contact & Bookings
            </h1>
            <p className="stagger-item" style={{ '--stagger': 2 }}>
              Book guided campus tours, event protocol teams, or connect with our office.
            </p>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="container grid-2" style={{ gap: 28, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Reveal direction="left" delay={0}>
              <div className="contact-tile">
                <div className="stat-card-icon"><MapPin size={18} /></div>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Location
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>{orgSettings.officeLocation}</strong>
                </div>
              </div>
            </Reveal>

            <Reveal direction="left" delay={90}>
              <div className="contact-tile">
                <div className="stat-card-icon"><Clock size={18} /></div>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Office Hours
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>Mon – Fri, 8:00 AM – 5:00 PM</strong>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>Sat: 8:00 AM – 12:00 PM</div>
                </div>
              </div>
            </Reveal>

            <Reveal direction="left" delay={180}>
              <div className="contact-tile">
                <div className="stat-card-icon"><Mail size={18} /></div>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Email
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>{orgSettings.officeEmail}</strong>
                </div>
              </div>
            </Reveal>

            <Reveal direction="left" delay={260}>
              <div className="contact-tile">
                <div className="stat-card-icon"><Phone size={18} /></div>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Phone
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>{orgSettings.officePhone}</strong>
                </div>
              </div>
            </Reveal>

            <Reveal direction="left" delay={330}>
              <TiltCard maxTilt={4}>
                <PhotoPlaceholder
                  tag="URGELLO CAMPUS"
                  title="Student Ambassadors HQ"
                  dimensions="800 × 450 px"
                  style={{ minHeight: 165 }}
                />
              </TiltCard>
            </Reveal>
          </div>

          <Reveal direction="right" delay={100} className="card">
            {sent ? (
              <div className="page-transition" style={{ textAlign: 'center', padding: '32px 14px' }}>
                <SuccessCelebration size={64} />
                <h3 style={{ marginBottom: 8 }}>Message Sent!</h3>
                <p className="text-muted" style={{ marginBottom: 22 }}>
                  Our CORE Secretary will reply within 1–2 business days.
                </p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', type: 'Campus Tour Booking', message: '' });
                  }}
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3 style={{ marginBottom: 18 }}>Send a Request</h3>

                {/* Interactive Request Type Tiles */}
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label>Request Type</label>
                  <div className="choice-pill-grid">
                    {REQUEST_TYPES.map((rt) => {
                      const Icon = rt.icon;
                      const active = form.type === rt.value;
                      return (
                        <button
                          key={rt.value}
                          type="button"
                          className={`choice-pill-card ${active ? 'active' : ''}`}
                          onClick={() => setForm({ ...form, type: rt.value })}
                        >
                          <Icon size={15} style={{ flexShrink: 0 }} />
                          <span>{rt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-grid" style={{ marginBottom: 14 }}>
                  <div className="form-group">
                    <label htmlFor="cName">Name / Organization <span className="req">*</span></label>
                    <input
                      id="cName"
                      className="input"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cEmail">Email <span className="req">*</span></label>
                    <input
                      id="cEmail"
                      type="email"
                      className="input"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="cMessage">Details <span className="req">*</span></label>
                  <textarea
                    id="cMessage"
                    className="textarea"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Event date, group size, or inquiry..."
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block">
                  <Send size={15} />
                  <span>Submit Request</span>
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
