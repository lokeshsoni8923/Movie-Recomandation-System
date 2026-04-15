export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'px-5 py-2.5 rounded font-semibold text-sm transition disabled:opacity-40 disabled:cursor-not-allowed';
  const variants = {
    primary:   'bg-netflix-red text-white hover:bg-red-700',
    secondary: 'bg-gray-700 text-white hover:bg-gray-600',
    outline:   'border border-gray-500 text-gray-300 hover:border-white hover:text-white',
    ghost:     'text-gray-400 hover:text-white',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
