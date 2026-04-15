export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="bg-red-900/40 border border-red-700 text-red-300 text-sm px-4 py-3 rounded">
      {message}
    </div>
  );
}
