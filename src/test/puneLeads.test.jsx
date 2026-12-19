import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PuneLeadsManager from '../components/admin/PuneLeadsManager';
import { PUNE_LEADS_SEED } from '../data/puneLeadsSeed';
import * as portfolioApi from '../services/portfolioApi';

describe('Pune Leads Outreach CRM', () => {
  it('contains 100 unique verified Pune calling numbers in seed dataset', () => {
    expect(PUNE_LEADS_SEED).toHaveLength(100);
    const normalizedPhones = PUNE_LEADS_SEED.map((item) =>
      item.phone.replace(/[^0-9]/g, '').slice(-10)
    );
    expect(new Set(normalizedPhones).size).toBe(100);
  });

  it('filters leads by search and category and provides one-click tel links', () => {
    const mockLeads = [
      {
        id: 'lead-1',
        company_name: 'Unplug Infinity Media Pvt. Ltd.',
        category: 'Video Production',
        area: 'Baner, Pune',
        phone: '+91 92266 88425',
        alternate_phone: '',
        call_status: 'not_called',
        notes: 'Video editing overflow',
      },
      {
        id: 'lead-2',
        company_name: 'Blucor Techno',
        category: 'Digital & Reels Agency',
        area: 'Kharadi, Pune',
        phone: '+91 86986 06660',
        alternate_phone: '',
        call_status: 'interested',
        notes: 'Ask for creative lead',
      },
    ];

    render(<PuneLeadsManager leads={mockLeads} onRefresh={vi.fn()} />);

    expect(screen.getByText('Unplug Infinity Media Pvt. Ltd.')).toBeInTheDocument();
    expect(screen.getByText('Blucor Techno')).toBeInTheDocument();

    const callLinks = screen.getAllByRole('link', { name: /Call/i });
    expect(callLinks[0]).toHaveAttribute('href', 'tel:+919226688425');

    fireEvent.change(screen.getByPlaceholderText(/Search by company/i), {
      target: { value: 'Kharadi' },
    });
    expect(screen.queryByText('Unplug Infinity Media Pvt. Ltd.')).not.toBeInTheDocument();
    expect(screen.getByText('Blucor Techno')).toBeInTheDocument();
  });

  it('triggers bulk import of all 100 Pune leads when list is empty', async () => {
    const spy = vi
      .spyOn(portfolioApi, 'bulkImportPuneLeads')
      .mockResolvedValueOnce([]);
    const onRefresh = vi.fn().mockResolvedValueOnce(undefined);

    render(<PuneLeadsManager leads={[]} onRefresh={onRefresh} />);
    fireEvent.click(screen.getByRole('button', { name: /Load 100 Pune Contacts/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(PUNE_LEADS_SEED);
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });
});
