import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Mail, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatDate';

const STATUS_OPTIONS = ['all', 'new', 'read', 'replied', 'archived'];

const STATUS_BADGE = {
  new: 'bg-[#C65D3B] text-white',
  read: 'bg-[#102033] text-[#FAF8F3]',
  replied: 'bg-[#2A6049] text-white',
  archived: 'bg-[#EAE3D5] text-[#4B5B6E]',
};

export default function AdminInquiries() {
  const { refreshTick = 0, setRefreshing } = useOutletContext() || {};
  const toast = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchInquiries = useCallback(async () => {
    setRefreshing?.(true);
    try {
      const res = await api.get('/inquiries');
      if (Array.isArray(res.data?.data)) {
        setInquiries(res.data.data);
      }
    } catch {
      toast.error('Failed to load inquiries');
    } finally {
      setRefreshing?.(false);
    }
  }, [setRefreshing, toast]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries, refreshTick]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.patch(`/inquiries/${id}`, { status });
      if (res.data?.data) {
        setInquiries((prev) =>
          prev.map((i) => (i._id === id ? res.data.data : i))
        );
      }
      toast.success(`Marked as ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/inquiries/${id}`);
      setInquiries((prev) => prev.filter((i) => i._id !== id));
      toast.success('Inquiry removed');
    } catch {
      toast.error('Failed to delete inquiry');
    }
  };

  const filtered =
    statusFilter === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              statusFilter === status
                ? 'bg-[#102033] text-[#FAF8F3]'
                : 'bg-[#FAF8F3] border border-[#E3DCCD] text-[#4B5B6E] hover:text-[#102033]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Inquiries List */}
      {filtered.length === 0 ? (
        <div className="paper-card p-12 text-center">
          <Mail className="w-10 h-10 text-[#C65D3B] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#102033]">No inquiries found</h3>
          <p className="text-xs text-[#556476] mt-1">
            Messages sent from your contact form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <div key={inq._id} className="paper-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-[#102033]">
                      {inq.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        STATUS_BADGE[inq.status] || STATUS_BADGE.new
                      }`}
                    >
                      {inq.status || 'new'}
                    </span>
                    {inq.intent && (
                      <span className="px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[10px] font-bold text-[#4B5B6E] uppercase">
                        {inq.intent}
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${inq.email}`}
                    className="text-xs font-semibold text-[#C65D3B] hover:underline"
                  >
                    {inq.email}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status || 'new'}
                    onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F5F1E8] border border-[#D6CCB8] text-xs font-semibold text-[#102033] focus:outline-none focus:border-[#C65D3B]"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(inq._id)}
                    className="p-2 rounded-lg text-[#556476] hover:text-[#C65D3B] hover:bg-[#EFE8DA] transition-colors cursor-pointer"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#273647] leading-relaxed whitespace-pre-line">
                {inq.message}
              </p>

              {inq.createdAt && (
                <div className="text-[11px] font-mono text-[#556476]">
                  Received {formatDateTime(inq.createdAt)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
