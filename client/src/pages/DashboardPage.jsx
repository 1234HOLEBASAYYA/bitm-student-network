import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import UserAvatar from '../components/UserAvatar';
import api, { resolveMediaUrl } from '../services/api';
import {
  Users, Flame, HelpCircle, Briefcase, Calendar,
  ArrowRight, Heart, ThumbsDown, MessageSquare, ExternalLink, PlusCircle,
  Sparkles, CheckCircle2, UserCheck, Clock, MapPin, TrendingUp, FolderGit2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { AnimatedNumber } from '@/components/core/animated-number';
import { Spotlight } from '@/components/core/spotlight';
import { AnimatedGroup } from '@/components/core/animated-group';
import { Magnetic } from '@/components/core/magnetic';
import '../styles/dashboard.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recentPosts, setRecentPosts] = useState([]);
  const [suggestedStudents, setSuggestedStudents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentOpportunities, setRecentOpportunities] = useState([]);
  const [discussions, setDiscussions] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [postsRes, studentsRes, eventsRes, oppsRes, discRes] = await Promise.all([
          api.get('/posts?limit=3'),
          api.get('/users?limit=4'),
          api.get('/events?timeframe=upcoming'),
          api.get('/opportunities?limit=3'),
          api.get('/discussions?limit=3')
        ]);

        if (postsRes.data.success) setRecentPosts(postsRes.data.posts);
        if (studentsRes.data.success) setSuggestedStudents(studentsRes.data.users);
        if (eventsRes.data.success) setUpcomingEvents(eventsRes.data.events);
        if (oppsRes.data.success) setRecentOpportunities(oppsRes.data.opportunities);
        if (discRes.data.success) setDiscussions(discRes.data.discussions);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleConnect = async (studentId) => {
    try {
      await api.post(`/connections/request/${studentId}`);
      setSuggestedStudents((prev) =>
        prev.map((s) => s._id === studentId ? { ...s, connectionStatus: 'sent' } : s)
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    }
  };

  const handleTogglePostReaction = async (e, postId, reactionType) => {
    e?.preventDefault();
    e?.stopPropagation();
    try {
      const endpoint = reactionType === 'dislike' ? 'dislike' : 'like';
      const res = await api.post(`/posts/${postId}/${endpoint}`);
      if (res.data.success) {
        setRecentPosts((prev) =>
          prev.map((p) =>
            p._id === postId
              ? {
                  ...p,
                  isLiked: Boolean(res.data.isLiked),
                  isDisliked: Boolean(res.data.isDisliked),
                  likesCount: res.data.likesCount,
                  dislikesCount: res.data.dislikesCount
                }
              : p
          )
        );
      }
    } catch (err) {
      console.error('Error reacting to post:', err);
    }
  };

  const completion = user?.profileCompletion || 65;

  return (
    <div className="dashboard-layout">
      {/* 12-Item Sidebar */}
      <Sidebar />

      {/* Main Dashboard Content */}
      <main className="dashboard-main">
        {/* Welcome Banner */}
        <motion.section
          className="welcome-banner card relative overflow-hidden"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #142D55 0%, #1C4487 52%, #2864D9 100%)',
            color: '#ffffff'
          }}
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Spotlight size={250} />
          <div className="welcome-text">
            <h2>
              Welcome back to Campus Adda, {user?.fullName}!{' '}
              <span role="img" aria-label="waving hand">👋</span>
            </h2>
            <p>
              {user?.department} • Semester {user?.semester || 1} (Sec {user?.section || 'A'})
            </p>
            <p className="welcome-tagline">
              Your Campus. Your Community. Explore today's campus posts, technical discussions, and internship openings.
            </p>
          </div>

          <div className="banner-quick-actions">
            <Magnetic intensity={0.4} range={65}>
              <Link to="/feed" className="btn btn-sm banner-create-btn magnetic-cta">
                <PlusCircle size={15} /> Create Post
              </Link>
            </Magnetic>
            <Magnetic intensity={0.4} range={65}>
              <Link to="/discussions" className="btn btn-sm banner-ask-btn magnetic-cta">
                <HelpCircle size={15} /> Ask Question
              </Link>
            </Magnetic>
          </div>
        </motion.section>

        {/* Animated KPI Quick Stats Strip */}
        <motion.div
          className="dashboard-quick-stats"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <Link to="/feed" className="kpi-mini-card">
            <div className="kpi-icon-wrap feed-kpi"><Flame size={18} /></div>
            <div className="kpi-meta">
              <span className="kpi-count"><AnimatedNumber value={recentPosts.length} />+</span>
              <span className="kpi-label">Campus Posts</span>
            </div>
          </Link>
          <Link to="/explore" className="kpi-mini-card">
            <div className="kpi-icon-wrap peers-kpi"><Users size={18} /></div>
            <div className="kpi-meta">
              <span className="kpi-count"><AnimatedNumber value={suggestedStudents.length} />+</span>
              <span className="kpi-label">Peer Suggestions</span>
            </div>
          </Link>
          <Link to="/discussions" className="kpi-mini-card">
            <div className="kpi-icon-wrap disc-kpi"><HelpCircle size={18} /></div>
            <div className="kpi-meta">
              <span className="kpi-count"><AnimatedNumber value={discussions.length} />+</span>
              <span className="kpi-label">Discussions</span>
            </div>
          </Link>
          <Link to="/events" className="kpi-mini-card">
            <div className="kpi-icon-wrap events-kpi"><Calendar size={18} /></div>
            <div className="kpi-meta">
              <span className="kpi-count"><AnimatedNumber value={upcomingEvents.length} /></span>
              <span className="kpi-label">Upcoming Events</span>
            </div>
          </Link>
          <Link to="/opportunities" className="kpi-mini-card">
            <div className="kpi-icon-wrap opps-kpi"><Briefcase size={18} /></div>
            <div className="kpi-meta">
              <span className="kpi-count"><AnimatedNumber value={recentOpportunities.length} />+</span>
              <span className="kpi-label">Opportunities</span>
            </div>
          </Link>
        </motion.div>

        {/* Profile Completion Recommendation with Animated Progress Bar */}
        {completion < 100 && (
          <motion.div
            className="completion-callout card relative overflow-hidden"
            style={{ position: 'relative', overflow: 'hidden' }}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.45 }}
          >
            <div className="completion-callout-info" style={{ position: 'relative', zIndex: 2 }}>
              <div className="completion-badge-icon">
                <Sparkles size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <h4 style={{ margin: 0 }}>Your Profile is <AnimatedNumber value={completion} />% Complete</h4>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>{completion}%</span>
                </div>
                <div className="completion-bar-track" style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
                  <motion.div
                    className="completion-bar-fill"
                    style={{ height: '100%', background: 'linear-gradient(90deg, #3b82f6, #10b981)', borderRadius: 4 }}
                    initial={{ width: 0 }}
                    animate={{ width: `${completion}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                  />
                </div>
                <p style={{ margin: 0 }}>
                  Add your GitHub link, bio, and project portfolio to stand out for project collaborations and campus placements.
                </p>
              </div>
            </div>
            <Magnetic intensity={0.3} range={60}>
              <Link to="/profile" className="btn btn-primary btn-sm magnetic-cta" style={{ position: 'relative', zIndex: 2 }}>
                Complete Profile
              </Link>
            </Magnetic>
          </motion.div>
        )}

        {loading ? (
          <LoadingSpinner text="Loading your dashboard..." />
        ) : (
          <div className="dashboard-grid">
            {/* Left Column: Feed & Discussions */}
            <div className="dashboard-col-left">
              {/* Recent Community Feed Posts */}
              <div className="dash-widget card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Flame size={18} className="widget-icon text-accent" />
                    <h3>Recent Campus Posts</h3>
                  </div>
                  <Link to="/feed" className="widget-more-link">
                    View Feed <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="posts-widget-list">
                  {recentPosts.length === 0 ? (
                    <p className="empty-widget-text">No posts yet. Be the first to share an update!</p>
                  ) : (
                    <AnimatedGroup preset="blur-slide">
                      {recentPosts.map((post) => (
                        <div key={post._id} className="dash-post-card">
                          <div className="dash-post-author">
                            <UserAvatar
                              src={post.author?.profilePicture}
                              name={post.author?.fullName}
                              size={38}
                            />
                            <div>
                              <Link to={`/profile/${post.author?._id}`} className="author-name">
                                {post.author?.fullName}
                              </Link>
                              <span className="author-dept">{post.author?.department}</span>
                            </div>
                            <span className="badge badge-primary post-cat-badge">
                              {post.category}
                            </span>
                          </div>

                          <p className="dash-post-content">{post.content}</p>

                          {post.image && resolveMediaUrl(post.image) && (
                            <img
                              src={resolveMediaUrl(post.image)}
                              alt="Post attachment"
                              className="dash-post-img"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          )}

                          <div className="dash-post-footer">
                            <button
                              type="button"
                              className="post-stat"
                              onClick={(e) => handleTogglePostReaction(e, post._id, 'like')}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: 0,
                                color: post.isLiked ? '#ef4444' : undefined,
                                fontWeight: post.isLiked ? 700 : undefined
                              }}
                            >
                              <Heart size={14} fill={post.isLiked ? '#ef4444' : 'none'} /> {post.likesCount || 0} Likes
                            </button>
                            <button
                              type="button"
                              className="post-stat"
                              onClick={(e) => handleTogglePostReaction(e, post._id, 'dislike')}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: 0,
                                color: post.isDisliked ? '#1e3a8a' : undefined,
                                fontWeight: post.isDisliked ? 700 : undefined
                              }}
                            >
                              <ThumbsDown size={14} /> {post.dislikesCount || 0} Dislikes
                            </button>
                            <span className="post-stat">
                              <MessageSquare size={14} /> {post.commentsCount || 0} Comments
                            </span>
                            <Link to={`/posts/${post._id}`} className="read-more-link">
                              View comments
                            </Link>
                          </div>
                        </div>
                      ))}
                    </AnimatedGroup>
                  )}
                </div>
              </div>

              {/* Recommended Technical Discussions */}
              <div className="dash-widget card">
                <div className="widget-header">
                  <div className="widget-title">
                    <HelpCircle size={18} className="widget-icon text-accent" />
                    <h3>Technical Discussions</h3>
                  </div>
                  <Link to="/discussions" className="widget-more-link">
                    All Discussions <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="discussions-widget-list">
                  {discussions.length === 0 ? (
                    <p className="empty-widget-text">No discussions posted yet.</p>
                  ) : (
                    discussions.map((d) => (
                      <div key={d._id} className="dash-discussion-item">
                        <div className="disc-category-tag">{d.category}</div>
                        <Link to={`/discussions/${d._id}`} className="disc-title">
                          {d.title}
                        </Link>
                        <div className="disc-meta">
                          <span>By {d.author?.fullName}</span>
                          <span>•</span>
                          <span>{d.answersCount || 0} answers</span>
                          {d.isSolved && (
                            <span className="solved-badge">
                              <CheckCircle2 size={12} /> Solved
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Suggested Students, Events, Opportunities */}
            <div className="dashboard-col-right">
              {/* Suggested Students To Connect With */}
              <div className="dash-widget card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Users size={18} className="widget-icon text-accent" />
                    <h3>Suggested Students</h3>
                  </div>
                  <Link to="/explore" className="widget-more-link">
                    Explore <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="students-widget-list">
                  {suggestedStudents.length === 0 ? (
                    <p className="empty-widget-text">No suggestions right now.</p>
                  ) : (
                    suggestedStudents.map((st) => (
                      <div key={st._id} className="suggested-student-row">
                        <div className="student-info-left">
                          <UserAvatar
                            src={st.profilePicture}
                            name={st.fullName}
                            size={38}
                          />
                          <div>
                            <Link to={`/profile/${st._id}`} className="student-row-name">
                              {st.fullName}
                            </Link>
                            <span className="student-row-sub">
                              {st.department?.split(' ')[0]} • Sem {st.semester}
                            </span>
                          </div>
                        </div>

                        {st.connectionStatus === 'connected' ? (
                          <span className="connected-chip"><UserCheck size={12} /> Connected</span>
                        ) : st.connectionStatus === 'sent' ? (
                          <span className="pending-chip">Pending</span>
                        ) : (
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => handleConnect(st._id)}
                          >
                            Connect
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Upcoming Events */}
              <div className="dash-widget card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Calendar size={18} className="widget-icon text-accent" />
                    <h3>Upcoming Events</h3>
                  </div>
                  <Link to="/events" className="widget-more-link">
                    All Events <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="events-widget-list">
                  {upcomingEvents.length === 0 ? (
                    <p className="empty-widget-text">No upcoming events scheduled.</p>
                  ) : (
                    upcomingEvents.slice(0, 2).map((evt) => (
                      <div key={evt._id} className="dash-event-card">
                        <span className="event-type-badge">{evt.eventType}</span>
                        <h4 className="event-title">{evt.title}</h4>
                        <div className="event-meta-item">
                          <Clock size={14} />
                          <span>{new Date(evt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="event-meta-item">
                          <MapPin size={14} />
                          <span>{evt.venue}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Latest Opportunities */}
              <div className="dash-widget card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Briefcase size={18} className="widget-icon text-accent" />
                    <h3>Career Opportunities</h3>
                  </div>
                  <Link to="/opportunities" className="widget-more-link">
                    View All <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="opps-widget-list">
                  {recentOpportunities.length === 0 ? (
                    <p className="empty-widget-text">No opportunities listed.</p>
                  ) : (
                    recentOpportunities.map((opp) => (
                      <div key={opp._id} className="dash-opp-item">
                        <span className="opp-category-badge">{opp.category}</span>
                        <h4 className="opp-title">{opp.title}</h4>
                        <span className="opp-org">{opp.organization}</span>
                        <a
                          href={opp.applyLink}
                          target="_blank"
                          rel="noreferrer"
                          className="opp-apply-btn btn btn-outline-primary btn-sm"
                        >
                          Apply <ExternalLink size={12} />
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
