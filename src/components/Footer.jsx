import { Link } from 'react-router-dom';
import { Camera, MessageCircle, UsersRound, Play } from 'lucide-react';

export default function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="logo">VELORA</div>
            <p>
              Contemporary fashion for men and women. Refined design, quality materials,
              and a commitment to sustainable practices.
            </p>
            <div className="footer-social">
              <a href="#" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
                <Camera size={15} />
              </a>
              <a href="#" aria-label="Twitter" onClick={(e) => e.preventDefault()}>
                <MessageCircle size={15} />
              </a>
              <a href="#" aria-label="Facebook" onClick={(e) => e.preventDefault()}>
                <UsersRound size={15} />
              </a>
              <a href="#" aria-label="Youtube" onClick={(e) => e.preventDefault()}>
                <Play size={15} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop/women">Women</Link></li>
              <li><Link to="/shop/men">Men</Link></li>
              <li><Link to="/shop/new-arrivals">New Arrivals</Link></li>
              <li><Link to="/shop/sale">Sale</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Help</h4>
            <ul>
              <li><Link to="/account/orders">Track Order</Link></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Shipping & Delivery</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Returns & Exchanges</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Size Guide</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Contact Us</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><a href="#" onClick={(e) => e.preventDefault()}>About VELORA</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Sustainability</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Careers</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Press</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} VELORA Fashion Pvt. Ltd. All rights reserved. · Demo project — not a real store.</p>
          <div className="footer-bottom-links">
            <a href="#" onClick={(e) => e.preventDefault()}>Terms</a>
            <a href="#" onClick={(e) => e.preventDefault()}>Privacy</a>
            <a href="#" onClick={(e) => e.preventDefault()}>Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
