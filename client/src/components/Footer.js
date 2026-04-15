export default function Footer() {
  return (
    <footer className="bg-black text-gray-500 text-sm py-8 px-6 mt-12 border-t border-gray-800">
      <div className="max-w-6xl mx-auto">
        <p className="text-gray-400 mb-4">Questions? Contact us.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          {['FAQ', 'Help Centre', 'Terms of Use', 'Privacy', 'Cookie Preferences', 'Corporate Info', 'Contact Us', 'Speed Test'].map(link => (
            <a key={link} href="#" className="hover:underline">{link}</a>
          ))}
        </div>
        <p>© {new Date().getFullYear()} CineAI. All rights reserved.</p>
      </div>
    </footer>
  );
}
