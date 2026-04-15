export default function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-14 h-14' };
  return (
    <div className="flex justify-center items-center">
      <div className={`${sizes[size]} border-4 border-gray-700 border-t-netflix-red rounded-full animate-spin`} />
    </div>
  );
}
