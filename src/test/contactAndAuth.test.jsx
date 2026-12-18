import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedAdminRoute from '../components/admin/ProtectedAdminRoute';
import ContactSection from '../components/sections/ContactSection';
import ShowreelSection from '../components/sections/ShowreelSection';
import NotFoundPage from '../pages/NotFoundPage';

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {},
  PORTFOLIO_MEDIA_BUCKET: 'portfolio-media',
}));

vi.mock('../services/portfolioApi', () => ({
  submitInquiry: vi.fn().mockResolvedValue({ ok: true }),
}));

vi.mock('../lib/emailjs', () => ({
  isEmailJSConfigured: true,
  sendInquiryNotification: vi.fn().mockResolvedValue({
    sent: false,
    skipped: false,
    reason: 'Simulated EmailJS failure',
  }),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    user: null,
    isAdmin: false,
    loading: false,
  })),
}));

// Mock IntersectionObserver for Framer Motion
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = MockIntersectionObserver;

describe('Contact form, Showreel, Admin Route Protection, and 404', () => {
  it('saves inquiry in Supabase even if EmailJS fails and blocks immediate duplicate submit', async () => {
    const { submitInquiry } = await import('../services/portfolioApi');

    render(
      <MemoryRouter>
        <ContactSection profile={null} preselectedCategory="Travel Videos" />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Client Name/i), { target: { value: 'Karan Mehta' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'karan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Project Description/i), {
      target: { value: 'Looking for a 60-second travel edit with custom sound design.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Project Inquiry/i }));

    await waitFor(() => {
      expect(submitInquiry).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByText(/Inquiry received!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Instant email alert could not be dispatched, but your inquiry is safely stored/i)
    ).toBeInTheDocument();

    // Resubmitting identical payload immediately is blocked
    fireEvent.change(screen.getByLabelText(/Client Name/i), { target: { value: 'Karan Mehta' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'karan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Project Category/i), {
      target: { value: 'Travel Videos' },
    });
    fireEvent.change(screen.getByLabelText(/Project Description/i), {
      target: { value: 'Looking for a 60-second travel edit with custom sound design.' },
    });

    // Note: initial reset sets project_type back to PROJECT_CATEGORIES[0], so re-select Travel Videos above
    fireEvent.click(screen.getByRole('button', { name: /Send Project Inquiry/i }));
    await waitFor(() => {
      expect(submitInquiry).toHaveBeenCalledTimes(1);
    });
  });

  it('redirects unauthorized visitors away from ProtectedAdminRoute', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <div>Secret Admin Panel</div>
              </ProtectedAdminRoute>
            }
          />
          <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText('Secret Admin Panel')).not.toBeInTheDocument();
    expect(screen.getByText('Admin Login Screen')).toBeInTheDocument();
  });

  it('renders showreel player controls when showreel_url is configured', () => {
    render(
      <MemoryRouter>
        <ShowreelSection
          profile={{
            showreel_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            showreel_thumbnail_url: 'https://example.com/poster.jpg',
          }}
        />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByRole('button', { name: /Play showreel/i });
    expect(playButtons.length).toBeGreaterThan(0);
    fireEvent.click(playButtons[0]);
    expect(screen.getByTitle('PRANAY EDITS Showreel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pause showreel/i })).toBeInTheDocument();
  });

  it('renders custom 404 page with link back to home', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/FRAME NOT FOUND/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to PRANAY EDITS/i })).toHaveAttribute('href', '/');
  });
});
