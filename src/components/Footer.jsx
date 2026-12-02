import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Reveal } from './MotionPrimitives';
import ambaEmblem from '../../Images/AMBA-Emblem-Favicon.png';
import fbLogo from '../../Images/FB-Logo.png';
import instagramLogo from '../../Images/instagram-logo.jpg';
import tiktokLogo from '../../Images/Tiktok-logo.png';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/SWUPHINMAStudentAmbassadors',
    logo: fbLogo,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/swuphinma_ambassador',
    logo: instagramLogo,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@studentambassador.swu?lang=en',
    logo: tiktokLogo,
  },
];

export default function Footer() {
  const { orgSettings } = useApp();

  return (
    <footer className="pub-footer">
      <div className="container pub-footer-grid">
        <Reveal delay={0}>
          <div className="brand-lockup" style={{ marginBottom: 14 }}>
            <div className="brand-crest">
              <img src={ambaEmblem} alt="SWU PHINMA Student Ambassadors Emblem" />
            </div>
            <div className="brand-name">
              <strong style={{ color: '#FFFFFF' }}>SWU PHINMA</strong>
              <span style={{ color: 'rgba(255,255,255,0.65)' }}>Student Ambassadors</span>
            </div>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.68)', maxWidth: 320 }}>
            Southwestern University PHINMA Student Ambassadors Organization. Fostering student leadership, diplomatic hospitality, and service in Cebu City.
          </p>

          <div className="pub-footer-socials" aria-label="Official Social Media">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="pub-social-btn"
                aria-label={`SWU PHINMA Student Ambassadors on ${item.name}`}
                title={item.name}
              >
                <span className="pub-social-icon">
                  <img src={item.logo} alt={item.name} />
                </span>
                <span className="pub-social-label">{item.name}</span>
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={90}>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About & Structure</Link></li>
            <li><Link to="/events-postings">Postings & Events</Link></li>
            <li><Link to="/officers">Officers</Link></li>
          </ul>
        </Reveal>

        <Reveal delay={180}>
          <h4>Get Involved</h4>
          <ul>
            <li><Link to="/apply">Apply as Ambassador</Link></li>
            <li><Link to="/login">Member & Officer Portal</Link></li>
            <li><Link to="/contact">Request Campus Tour</Link></li>
            <li><Link to="/contact">Contact Office</Link></li>
          </ul>
        </Reveal>

        <Reveal delay={270}>
          <h4>Campus Headquarters</h4>
          <p style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.72)', marginBottom: 10 }}>
            {orgSettings.officeLocation}
          </p>
          <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.65)' }}>
            Email: {orgSettings.officeEmail}<br />
            Phone: {orgSettings.officePhone}
          </p>
        </Reveal>
      </div>

      <div className="pub-footer-bottom">
        <div className="container flex-between">
          <span>&copy; 2026 Southwestern University PHINMA — Student Ambassador Organization.</span>
          <span>{orgSettings.academicYear} • Official Management Platform</span>
        </div>
      </div>
    </footer>
  );
}
