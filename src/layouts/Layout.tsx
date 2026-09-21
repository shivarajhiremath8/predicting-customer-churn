import { Link, Outlet, useLocation } from 'react-router-dom'
import { cn } from '../utils/cn'

export function Layout() {
  const location = useLocation()

  const navLinks = [
    { name: 'Assess', path: '/assess' },
    { name: 'Insights', path: '/insights' },
    { name: 'Dataset', path: '/dataset' },
    { name: 'Methodology', path: '/methodology' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-gray-900">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-serif italic text-xl tracking-tight text-gray-900">RetainAI</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path}
                className={cn(
                  "text-sm transition-colors",
                  location.pathname === link.path ? "text-gray-900 font-medium" : "text-gray-500 hover:text-gray-900"
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
      <footer className="border-t border-borderGray bg-surface mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-secondaryText text-sm">
          &copy; {new Date().getFullYear()} RetainAI. Customer Retention Intelligence.
        </div>
      </footer>
    </div>
  )
}
