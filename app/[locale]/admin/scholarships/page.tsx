'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { 
  Plus, Search, Edit, Trash2, Eye, Copy, 
  CheckCircle, XCircle, AlertCircle, Clock,
  ChevronLeft, ChevronRight, Archive
} from 'lucide-react';

type Scholarship = {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'pending_review' | 'published' | 'archived';
  is_featured: boolean;
  is_active: boolean;
  country: string;
  funding_type: string;
  primary_deadline: string;
  views_count: number;
  applications_count: number;
  created_at: string;
  published_at: string;
  description?: string;
  provider_name?: string;
};

export default function ScholarshipsManagementPage() {
  const router = useRouter();
  const params = useParams();
  const locale = typeof params?.locale === 'string' ? params.locale : 'en';
  const supabase = createClient();

  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchScholarships();
  }, [searchTerm, statusFilter, currentPage]);

  async function fetchScholarships() {
    setLoading(true);
    try {
      let query = supabase
        .from('scholarships')
        .select('*', { count: 'exact' });

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const from = (currentPage - 1) * itemsPerPage;
      const to = from + itemsPerPage - 1;

      const { data, error, count } = await query
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Fetch error:', error);
      } else if (data) {
        setScholarships(data);
        setTotalCount(count || 0);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, newStatus: string) {
    setActionLoading(id);
    try {
      const { error } = await supabase
        .from('scholarships')
        .update({ 
          status: newStatus,
          is_active: newStatus === 'published',
          published_at: newStatus === 'published' ? new Date().toISOString() : null
        })
        .eq('id', id);

      if (!error) {
        await fetchScholarships();
      } else {
        console.error('Update error:', error);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setActionLoading(null);
    }
  }

  async function toggleFeatured(id: string, currentFeatured: boolean) {
    setActionLoading(id);
    try {
      await supabase
        .from('scholarships')
        .update({ is_featured: !currentFeatured })
        .eq('id', id);
      await fetchScholarships();
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setActionLoading(null);
    }
  }

  async function deleteScholarship(id: string) {
    if (confirm('Are you sure you want to delete this scholarship? This action cannot be undone.')) {
      setActionLoading(id);
      try {
        await supabase.from('scholarships').delete().eq('id', id);
        await fetchScholarships();
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setActionLoading(null);
      }
    }
  }

  async function duplicateScholarship(scholarship: Scholarship) {
    setActionLoading(scholarship.id);
    try {
      const { error } = await supabase
        .from('scholarships')
        .insert({
          title: `${scholarship.title} (Copy)`,
          slug: `${scholarship.slug}-copy-${Date.now()}`,
          description: scholarship.description || null,
          provider_name: scholarship.provider_name || null,
          country: scholarship.country || null,
          funding_type: scholarship.funding_type || 'fully_funded',
          status: 'draft',
          is_active: false,
          is_featured: false,
          created_at: new Date().toISOString(),
        });

      if (!error) {
        await fetchScholarships();
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setActionLoading(null);
    }
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { label: string; className: string; icon: any }> = {
      draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700', icon: Clock },
      pending_review: { label: 'Pending', className: 'bg-yellow-100 text-yellow-700', icon: AlertCircle },
      published: { label: 'Published', className: 'bg-green-100 text-green-700', icon: CheckCircle },
      archived: { label: 'Archived', className: 'bg-red-100 text-red-700', icon: XCircle },
    };
    const badge = badges[status] || badges.draft;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${badge.className}`}>
        <Icon className="w-3 h-3" /> {badge.label}
      </span>
    );
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Scholarships</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all scholarships</p>
        </div>
        <Link
          href={`/${locale}/admin/scholarships/new`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4" /> Create New Scholarship
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending Review</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{totalCount}</div>
          <div className="text-xs text-gray-500">Total</div>
        </div>
        <div className="bg-white rounded-lg border p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{scholarships.filter(s => s.status === 'published').length}</div>
          <div className="text-xs text-gray-500">Published</div>
        </div>
        <div className="bg-white rounded-lg border p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{scholarships.filter(s => s.status === 'pending_review').length}</div>
          <div className="text-xs text-gray-500">Pending</div>
        </div>
        <div className="bg-white rounded-lg border p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{scholarships.filter(s => s.status === 'draft').length}</div>
          <div className="text-xs text-gray-500">Draft</div>
        </div>
        <div className="bg-white rounded-lg border p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{scholarships.filter(s => s.is_featured).length}</div>
          <div className="text-xs text-gray-500">Featured</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Title</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Country</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Deadline</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Views</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      Loading...
                    </div>
                  </td>
                </tr>
              ) : scholarships.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-12 h-12 text-gray-300" />
                      <p>No scholarships found</p>
                      <Link href={`/${locale}/admin/scholarships/new`} className="btn-primary text-sm">
                        Create your first scholarship
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                scholarships.map((scholarship) => (
                  <tr key={scholarship.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div>
                        <Link href={`/${locale}/scholarships/${scholarship.slug}`} target="_blank" className="font-medium text-gray-900 hover:text-indigo-600">
                          {scholarship.title || 'Untitled'}
                        </Link>
                        {scholarship.is_featured && (
                          <span className="ml-2 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Featured</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">ID: {scholarship.id.slice(0, 8)}...</div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(scholarship.status)}</td>
                    <td className="px-6 py-4 text-gray-600">{scholarship.country || 'Global'}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {scholarship.primary_deadline ? new Date(scholarship.primary_deadline).toLocaleDateString() : 'No deadline'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{scholarship.views_count || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/${locale}/scholarships/${scholarship.slug}`}
                          target="_blank"
                          className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition"
                          title="View on website"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        
                        <Link
                          href={`/${locale}/admin/scholarships/${scholarship.id}/edit`}
                          className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition"
                          title="Edit scholarship"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        
                        <button
                          onClick={() => duplicateScholarship(scholarship)}
                          disabled={actionLoading === scholarship.id}
                          className="p-1.5 text-gray-500 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition disabled:opacity-50"
                          title="Duplicate"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        
                        {scholarship.status !== 'published' ? (
                          <button
                            onClick={() => updateStatus(scholarship.id, 'published')}
                            disabled={actionLoading === scholarship.id}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition disabled:opacity-50"
                            title="Publish"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => updateStatus(scholarship.id, 'draft')}
                            disabled={actionLoading === scholarship.id}
                            className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition disabled:opacity-50"
                            title="Unpublish"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        
                        {scholarship.status !== 'archived' && scholarship.status !== 'published' && (
                          <button
                            onClick={() => updateStatus(scholarship.id, 'archived')}
                            disabled={actionLoading === scholarship.id}
                            className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition disabled:opacity-50"
                            title="Archive"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => deleteScholarship(scholarship.id)}
                          disabled={actionLoading === scholarship.id}
                          className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 text-gray-500 disabled:opacity-50 hover:text-indigo-600 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages} ({totalCount} total)
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-500 disabled:opacity-50 hover:text-indigo-600 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}