import { adminService } from '../services/movieService';
import { useFetch } from '../hooks/useFetch';
import Spinner from '../components/ui/Spinner';
import ErrorMessage from '../components/ui/ErrorMessage';

const ChartCard = ({ title, base64 }) => (
  <div className="bg-netflix-card rounded-xl p-5">
    <h3 className="text-gray-300 font-medium mb-4">{title}</h3>
    <img
      src={`data:image/png;base64,${base64}`}
      alt={title}
      className="w-full rounded-lg"
    />
  </div>
);

export default function AdminDashboard() {
  const { data, loading, error } = useFetch(adminService.getAnalytics);

  return (
    <div className="min-h-screen pt-20 px-6 pb-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-white text-2xl font-bold mb-2">Analytics Dashboard</h1>
        <p className="text-gray-400 text-sm mb-8">Platform-wide engagement and content metrics.</p>

        {loading && <div className="flex justify-center pt-20"><Spinner size="lg" /></div>}
        {error   && <ErrorMessage message={error} />}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <ChartCard title="Most Watched Genres"    base64={data.genre_chart} />
            <ChartCard title="User Engagement Trend"  base64={data.engagement_chart} />
            <ChartCard title="Rating Distribution"    base64={data.rating_chart} />
          </div>
        )}
      </div>
    </div>
  );
}
