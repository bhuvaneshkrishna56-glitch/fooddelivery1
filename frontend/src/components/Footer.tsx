import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="glass border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-display font-bold text-lg mb-4">FoodDelivery</h3>
          <p className="text-white/60 text-sm">Premium food delivery at your doorstep. Order from the best restaurants near you.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Company</h4>
          <ul className="space-y-2 text-white/60 text-sm">
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/careers" className="hover:text-white">Careers</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">For Partners</h4>
          <ul className="space-y-2 text-white/60 text-sm">
            <li><Link to="/register" className="hover:text-white">Register Restaurant</Link></li>
            <li><Link to="/delivery" className="hover:text-white">Become Delivery Partner</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Legal</h4>
          <ul className="space-y-2 text-white/60 text-sm">
            <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-white/40 text-sm">
        © 2026 FoodDelivery. All rights reserved.
      </div>
    </footer>
  )
}
