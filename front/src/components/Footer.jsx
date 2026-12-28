import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div>
          <div className="brand light"><Sparkles size={22} /> Vela Cleaning</div>
          <p>Trusted home cleaning and property maintenance, booked in minutes.</p>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Erode, Tamil Nadu, India</p>
          <p>support@velacleaning.com</p>
          <p>+91 90000 00000</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <p><Link to={{ pathname: '/', hash: '#cleaning' }}>Cleaning Services</Link></p>
          <p><Link to={{ pathname: '/', hash: '#maintenance' }}>Property Maintenance</Link></p>
          <p><Link to={{ pathname: '/', hash: '#faq' }}>FAQ</Link></p>
        </div>
      </div>
      <div className="copy">© {new Date().getFullYear()} Vela Cleaning. All rights reserved.</div>
    </footer>
  );
}
