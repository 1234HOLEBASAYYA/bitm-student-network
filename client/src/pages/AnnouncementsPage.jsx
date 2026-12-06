import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import api from '../services/api';
import { ShieldCheck, Bell, Calendar, Users, Eye, AlertCircle } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../components/motion/MotionSystem';

const AnnouncementsPage = () => {
  const { user } = useAuth();
  const { id: targetAnnouncementId } = useParams();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedCircular, setSelectedCircular] = useState(null);
  const scrolledRef = useRef(null);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/admin/announcements');
        if (res.data.success) {
          let loaded = res.data.announcements || [];
          if (targetAnnouncementId && !loaded.some((a) => a._id === targetAnnouncementId)) {
            try {
              const single = await api.get(`/admin/announcements/${targetAnnouncementId}`);
              if (single.data.success && single.data.announcement) {
                loaded = [single.data.announcement, ...loaded];
              }
            } catch (singleErr) {
              console.error('Could not fetch target circular:', singleErr);
            }
          }
          setAnnouncements(loaded);
          if (targetAnnouncementId) {
            const match = loaded.find((a) => a._id === targetAnnouncementId);
            if (match) setSelectedCircular(match);
          }
        }
      } catch (err) {
        console.error('Error fetching announcements:', err);
        setError(err.response?.data?.message || 'Unable to load official announcements right now.');
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchAnnouncements();
    }
  }, [user?._id, targetAnnouncementId]);

  useEffect(() => {
    if (!targetAnnouncementId) {
      scrolledRef.current = null;
      return;
    }
    if (announcements.length > 0 && scrolledRef.current !== targetAnnouncementId) {
      const el = document.getElementById(`announcement-${targetAnnouncementId}`);
      if (el) {
        scrolledRef.current = targetAnnouncementId;
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 250);
        return () => clearTimeout(timer);
      }
    }
  }, [targetAnnouncementId, announcements]);

  const getPriorityMeta = (priority) => {
    switch (priority) {
      case 'Urgent':
        return {
          badge: <span className="badge badge-danger">Urgent</span>,
          borderColor: '#ef4444'
        };
      case 'Important':
        return {
          badge: <span className="badge badge-warning">Important</span>,
          borderColor: '#f59e0b'
        };
      default:
        return {
          badge: <span className="badge badge-primary">Normal</span>,
          borderColor: '#2864D9'
        };
    }
  };

  const filteredAnnouncements =
    priorityFilter === 'All'
      ? announcements
      : announcements.filter((ann) => (ann.priority || 'Normal') === priorityFilter);

  const formatTargetAudience = (ann) => {
    const dept =
      !ann.targetDepartment || ann.targetDepartment === 'All'
        ? 'All Students'
        : ann.targetDepartment;
    const sem =
      !ann.targetSemester || ann.targetSemester === 'All'
        ? 'All Semesters'
        : `Semester ${ann.targetSemester}`;
    return `${dept} • ${sem}`;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <div
          className="card"
          style={{
            padding: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.45rem', color: '#142D55', marginBottom: '4px' }}>
              Official Announcements
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
              Official circulars and notices released by college administration on Campus Adda.
            </p>
          </div>
          <span className="badge badge-primary">
            {announcements.length} {announcements.length === 1 ? 'Circular' : 'Circulars'}
          </span>
        </div>

        {/* Priority Filter Strip */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['All', 'Urgent', 'Important', 'Normal'].map((p) => (
            <button
              key={p}
              type="button"
              className={`btn btn-sm ${priorityFilter === p ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setPriorityFilter(p)}
            >
              {p}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text="Loading official circulars..." />
        ) : error ? (
          <div className="card alert alert-danger" style={{ padding: '20px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="card empty-state">
            <Bell className="empty-state-icon" />
            <h3>No Announcements</h3>
            <p>
              {priorityFilter === 'All'
                ? 'No official college announcements have been posted for your audience at this time.'
                : `No ${priorityFilter} announcements found right now.`}
            </p>
          </div>
        ) : (
          <StaggerContainer style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredAnnouncements.map((ann) => {
              const meta = getPriorityMeta(ann.priority);
              const isHighlighted = targetAnnouncementId === ann._id;
              return (
                <StaggerItem key={ann._id}>
                  <div
                    id={`announcement-${ann._id}`}
                    className="card"
                    style={{
                      padding: '24px',
                      borderLeft: `4px solid ${meta.borderColor}`,
                      boxShadow: isHighlighted
                        ? '0 0 0 3px rgba(40, 100, 217, 0.24), var(--shadow-hover)'
                        : undefined
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        marginBottom: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {meta.badge}
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            color: '#142D55',
                            background: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            padding: '3px 10px',
                            borderRadius: '999px'
                          }}
                        >
                          <ShieldCheck size={13} style={{ color: '#2864D9' }} />
                          Official College Announcement
                        </span>
                      </div>

                      <span
                        style={{
                          fontSize: '0.78rem',
                          color: '#64748b',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <Calendar size={13} />
                        {new Date(ann.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', color: '#142D55', marginBottom: '10px' }}>
                      {ann.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.95rem',
                        color: '#334155',
                        lineHeight: 1.65,
                        whiteSpace: 'pre-line',
                        marginBottom: '14px'
                      }}
                    >
                      {ann.content}
                    </p>

                    <div
                      style={{
                        paddingTop: '12px',
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        fontSize: '0.78rem',
                        color: '#64748b'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Users size={13} /> Audience: <strong>{formatTargetAudience(ann)}</strong>
                        </span>
                        <span>
                          Issued by: <strong>{ann.postedBy?.fullName || 'BITM Administration'}</strong>
                        </span>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setSelectedCircular(ann)}
                      >
                        <Eye size={14} /> Read Circular
                      </button>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}

        {/* Full Circular Detail Modal */}
        <Modal
          isOpen={!!selectedCircular}
          onClose={() => setSelectedCircular(null)}
          title={selectedCircular?.title || 'Official Circular'}
          maxWidth="660px"
        >
          {selectedCircular && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getPriorityMeta(selectedCircular.priority).badge}
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#142D55', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={14} style={{ color: '#2864D9' }} /> Official College Announcement
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Published:{' '}
                  {new Date(selectedCircular.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>

              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '16px',
                  fontSize: '0.96rem',
                  color: '#1E293B',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-line'
                }}
              >
                {selectedCircular.content}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                <span>Target Audience: <strong>{formatTargetAudience(selectedCircular)}</strong></span>
                <span>Issued by: <strong>{selectedCircular.postedBy?.fullName || 'BITM Administration'}</strong></span>
              </div>
            </div>
          )}
        </Modal>
      </main>
    </div>
  );
};

export default AnnouncementsPage;
