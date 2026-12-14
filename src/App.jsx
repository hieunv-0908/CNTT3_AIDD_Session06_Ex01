import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const TABS = [
  {id: 'book', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

const getInitialTab = () => {
  const hash = window.location.hash;
  const matched = TABS.find((tab) => tab.hash === hash);
  return matched ? matched.id : 'book';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [bookingPrefill, setBookingPrefill] = useState(null);

  useEffect(() => {
    const onHashChange = () => setActiveTab(getInitialTab());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchTab = (tabId, {keepPrefill = false} = {}) => {
    if (!keepPrefill) {
      setBookingPrefill(null);
    }
    setActiveTab(tabId);
    const target = TABS.find((tab) => tab.id === tabId);
    if (target && window.location.hash !== target.hash) {
      window.history.replaceState(null, '', target.hash);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId, date, timestamp: Date.now()});
    switchTab('book', {keepPrefill: true});
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'nav-item active' : 'nav-item'}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                onClick={() => switchTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
        {activeTab === 'rooms' && <RoomsPage onSelectRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
