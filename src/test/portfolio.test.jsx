import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import PortfolioSection from '../components/sections/PortfolioSection';
import HeroSection from '../components/sections/HeroSection';

// Mock IntersectionObserver for Framer Motion whileInView
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = MockIntersectionObserver;

describe('Public Portfolio UI', () => {
  it('renders PRANAY EDITS branding, tagline, and right-side cinematic visual in HeroSection', () => {
    render(
      <MemoryRouter>
        <HeroSection profile={null} />
      </MemoryRouter>
    );

    expect(screen.getByText(/TURNING MOMENTS INTO/i)).toBeInTheDocument();
    expect(screen.getByText(/CINEMATIC STORIES\./i)).toBeInTheDocument();
    expect(screen.getByText(/Creative Video Editor/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View My Work/i })).toHaveAttribute('href', '#portfolio');
    expect(screen.getByRole('link', { name: /Hire Me/i })).toHaveAttribute('href', '#contact');
    expect(screen.getByText('FRAME 001')).toBeInTheDocument();
    expect(screen.getAllByText('4K CINEMATIC').length).toBeGreaterThan(0);
    expect(screen.getAllByText('COLOR GRADED').length).toBeGreaterThan(0);
    expect(screen.getByAltText(/Cinematic mountain sunset travel film frame/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Play featured showreel/i })).toHaveAttribute('href', '#showreel');
  });

  it('filters projects by category in PortfolioSection', () => {
    const projects = [
      {
        id: '1',
        title: 'Himalayan Drone Cut',
        description: 'A dramatic travel film cut.',
        category: 'Travel Videos',
        video_url: 'https://youtu.be/dQw4w9WgXcQ',
        thumbnail_url: '',
        featured: true,
        published: true,
      },
      {
        id: '2',
        title: 'Luxury Brand Commercial',
        description: 'Promotional product film.',
        category: 'Promotional Videos',
        video_url: 'https://youtu.be/dQw4w9WgXcQ',
        thumbnail_url: '',
        featured: false,
        published: true,
      },
    ];

    const onSelect = vi.fn();
    render(
      <PortfolioSection
        projects={projects}
        loading={false}
        error=""
        onRetry={vi.fn()}
        onSelectProject={onSelect}
      />
    );

    expect(screen.getByText('Himalayan Drone Cut')).toBeInTheDocument();
    expect(screen.getByText('Luxury Brand Commercial')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Travel Videos' }));
    expect(screen.getByText('Himalayan Drone Cut')).toBeInTheDocument();
    expect(screen.queryByText('Luxury Brand Commercial')).not.toBeInTheDocument();
  });
});
