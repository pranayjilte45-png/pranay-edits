import { CheckCircle2, Clock, Eye, Film, Mail } from 'lucide-react';

export default function DashboardOverview({ projects, inquiries, onNavigate }) {
  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.published).length;
  const totalInquiries = inquiries.length;
  const pendingInquiries = inquiries.filter((i) => i.status === 'pending').length;

  const stats = [
    {
      label: 'Total Projects',
      value: totalProjects,
      icon: Film,
      accent: 'text-white',
      onClick: () => onNavigate('projects'),
    },
    {
      label: 'Published Projects',
      value: publishedProjects,
      icon: Eye,
      accent: 'text-emerald-400',
      onClick: () => onNavigate('projects'),
    },
    {
      label: 'Total Inquiries',
      value: totalInquiries,
      icon: Mail,
      accent: 'text-white',
      onClick: () => onNavigate('inquiries'),
    },
    {
      label: 'Pending Inquiries',
      value: pendingInquiries,
      icon: Clock,
      accent: 'text-[#FF6B35]',
      onClick: () => onNavigate('inquiries'),
    },
  ];

  const recentInquiries = inquiries.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Studio Overview</h2>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Live metrics synced directly with your Supabase PostgreSQL database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={stat.onClick}
              className="rounded-2xl border border-white/10 bg-[#141414] p-5 text-left transition hover:border-[#FF6B35]/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[#FF6B35]" />
              </div>
              <p className={`mt-3 font-display text-3xl font-extrabold ${stat.accent}`}>
                {stat.value}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#141414] p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">Recent Client Inquiries</h3>
          <button
            type="button"
            onClick={() => onNavigate('inquiries')}
            className="text-xs font-semibold text-[#FF6B35] hover:underline"
          >
            Manage All
          </button>
        </div>

        {recentInquiries.length === 0 ? (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/5 bg-[#080808] p-4 text-sm text-[#A1A1AA]">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            No inquiries received yet.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/10">
            {recentInquiries.map((inq) => (
              <div key={inq.id} className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {inq.client_name}{' '}
                    <span className="font-normal text-[#A1A1AA]">({inq.email})</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">
                    {inq.project_type} &bull; {inq.budget}
                  </p>
                </div>
                <span
                  className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                    inq.status === 'pending'
                      ? 'bg-[#FF6B35]/15 text-[#FF6B35]'
                      : inq.status === 'contacted'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {inq.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
